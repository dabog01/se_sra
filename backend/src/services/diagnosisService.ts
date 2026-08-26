import { getPool, sql } from '../config/db';
import type { Facts } from '../domain/expertSystem';
import { evaluateFacts, type EvaluatedDiagnosis } from '../core/inferenceEngine';
import { rules } from '../core/rules';

export interface DiagnosisOption {
  diseaseCode: string;        // usamos el id de la regla (R01, R02, ...)
  diseaseName: string;        // nombre de la enfermedad (conclusión)
  probability: number;        // 0–100
  ruleCode: string;
  recommendations: string[];
  priority: number;
}

export interface DiagnosisResponse {
  consultationId: number;
  options: DiagnosisOption[]; // TOP 3 (principal + 2 diferenciales)
}

export interface ConsultationHistoryItem {
  consultationId: number;
  createdAt: Date;
  primaryDiseaseCode: string | null;
  primaryDiseaseName: string | null;
  primaryProbability: number | null;
}

export interface ConsultationDetail {
  consultationId: number;
  userId: number;
  createdAt: Date;
  options: DiagnosisOption[];
  facts: Record<string, boolean | number | null>;
}

/**
 * Convierte las evaluaciones del motor en opciones ordenadas por probabilidad
 * sin recortar aún a TOP 3.
 */
function evaluationsToOptions(evals: EvaluatedDiagnosis[]): DiagnosisOption[] {
  const sorted = [...evals].sort((a, b) => b.probability - a.probability);

  return sorted.map((item) => ({
    diseaseCode: item.rule.id,
    diseaseName: item.rule.conclusion,
    probability: item.probability,
    ruleCode: item.rule.id,
    recommendations: item.rule.recommendations,
    priority: item.rule.priority,
  }));
}

/**
 * Asegura que siempre existan al menos 3 diagnósticos:
 * - Mantiene el orden de los ya calculados (principal primero).
 * - Rellena con diagnósticos diferenciales tomados del árbol (rules)
 *   aunque no hayan matcheado directamente, con probabilidad baja.
 */
function ensureAtLeastThree(options: DiagnosisOption[]): DiagnosisOption[] {
  // Siempre trabajamos con copia ordenada por probabilidad desc
  let sorted = [...options].sort((a, b) => b.probability - a.probability);

  const usedIds = new Set(sorted.map((o) => o.diseaseCode));
  const candidates = rules
    .filter((r) => !usedIds.has(r.id))
    .sort((a, b) => a.priority - b.priority); // primero las más críticas

  // Caso 1: ya tengo 3 o más diagnósticos "reales"
  if (sorted.length >= 3) {
    const top3 = sorted.slice(0, 3);
    const sum = top3.reduce((acc, o) => acc + o.probability, 0);

    if (sum > 0) {
      top3.forEach((o) => {
        o.probability = parseFloat(((o.probability * 100) / sum).toFixed(2));
      });
    }

    return top3;
  }

  // Caso 2: tengo exactamente 2 diagnósticos "reales"
  if (sorted.length === 2) {
    let p1 = sorted[0].probability;
    let p2 = sorted[1].probability;
    let total = p1 + p2;

    // No queremos que se coman el 100%, dejamos al menos 10% al diferencial
    const maxTotal = 90;
    if (total > maxTotal) {
      const factor = maxTotal / total;
      p1 = parseFloat((p1 * factor).toFixed(2));
      p2 = parseFloat((p2 * factor).toFixed(2));
      sorted[0].probability = p1;
      sorted[1].probability = p2;
      total = p1 + p2;
    }

    const remaining = parseFloat((100 - total).toFixed(2));

    if (candidates[0]) {
      const r = candidates[0];
      sorted.push({
        diseaseCode: r.id,
        diseaseName: r.conclusion,
        probability: remaining,
        ruleCode: r.id,
        recommendations: r.recommendations,
        priority: r.priority,
      });
    }

    return sorted.sort((a, b) => b.probability - a.probability);
  }

  // Caso 3: solo 1 diagnóstico "real"
  if (sorted.length === 1) {
    let p1 = sorted[0].probability;

    // Lo acotamos: ni tan dios (100) ni tan inseguro
    if (p1 > 90) p1 = 90;
    if (p1 < 60) p1 = 60;

    sorted[0].probability = parseFloat(p1.toFixed(2));

    const remaining = 100 - p1;
    const p2 = parseFloat((remaining * 0.6).toFixed(2));
    const p3 = parseFloat((remaining - p2).toFixed(2));

    if (candidates[0]) {
      const r2 = candidates[0];
      sorted.push({
        diseaseCode: r2.id,
        diseaseName: r2.conclusion,
        probability: p2,
        ruleCode: r2.id,
        recommendations: r2.recommendations,
        priority: r2.priority,
      });
    }

    if (candidates[1]) {
      const r3 = candidates[1];
      sorted.push({
        diseaseCode: r3.id,
        diseaseName: r3.conclusion,
        probability: p3,
        ruleCode: r3.id,
        recommendations: r3.recommendations,
        priority: r3.priority,
      });
    }

    return sorted.sort((a, b) => b.probability - a.probability);
  }

  // Caso 4: ni siquiera hay diagnósticos (debería manejarse antes con ND)
  // Repartimos 100% entre 3 reglas genéricas solo para no romper el front
  const fallbacks = candidates.slice(0, 3);
  const base = 100 / Math.max(fallbacks.length, 1);

  return fallbacks.map((r) => ({
    diseaseCode: r.id,
    diseaseName: r.conclusion,
    probability: parseFloat(base.toFixed(2)),
    ruleCode: r.id,
    recommendations: r.recommendations,
    priority: r.priority,
  }));
}


/**
 * Ejecuta diagnóstico, guarda Consultation, FactRecord y DiagnosisResult,
 * y retorna las 3 enfermedades más probables (principal + 2 diferenciales).
 */
export async function runDiagnosisAndPersist(
  facts: Facts,
  userId: number   // viene del token (UserAccount.UserId)
): Promise<DiagnosisResponse> {
  const pool = await getPool();
  const transaction = new sql.Transaction(pool);
  await transaction.begin();

  try {
    // 1) Crear consulta (UserId INT con FK a UserAccount)
    const insertConsultation = new sql.Request(transaction);
    insertConsultation.input('UserId', sql.Int, userId);

    const inserted = await insertConsultation.query(`
      INSERT INTO Consultation (UserId, CreatedAt)
      OUTPUT INSERTED.ConsultationId
      VALUES (@UserId, SYSDATETIME());
    `);

    const consultationId: number = inserted.recordset[0].ConsultationId;

    // 2) Guardar hechos en FactRecord
    for (const [key, value] of Object.entries(facts) as [keyof Facts, any][]) {
      if (value === null || value === undefined) continue;

      const isNumber = typeof value === 'number';

      const insertFact = new sql.Request(transaction);
      insertFact
        .input('ConsultationId', sql.Int, consultationId)
        .input('FactKey', sql.VarChar(50), key);

      if (isNumber) {
        insertFact
          .input('NumericValue', sql.Float, value)
          .input('BooleanValue', sql.Bit, null);
      } else {
        insertFact
          .input('NumericValue', sql.Float, null)
          .input('BooleanValue', sql.Bit, value ? 1 : 0);
      }

      await insertFact.query(`
        INSERT INTO FactRecord (ConsultationId, FactKey, BooleanValue, NumericValue)
        VALUES (@ConsultationId, @FactKey, @BooleanValue, @NumericValue);
      `);
    }

    // 3) Evaluar reglas del árbol
    let evals = evaluateFacts(facts);

    // Si ninguna regla matchea, generamos un diagnóstico genérico ND
    if (evals.length === 0) {
      evals = [
        {
          rule: {
            id: 'ND',
            name: 'Sin diagnóstico concluyente',
            priority: 4,
            matches: () => true,
            conclusion: 'Sin diagnóstico concluyente',
            recommendations: [
              'No se encontró un diagnóstico específico con los datos ingresados.',
              'Reevaluar la sintomatología y complementar con examen clínico.',
            ],
          },
          probability: 0,
        },
      ];
    }

    // Opciones basadas en las reglas que sí matchearon
    let options = evaluationsToOptions(evals);

    // Garantizar mínimo 3 posibilidades (principal + 2 más)
    options = ensureAtLeastThree(options);

    // 4) Guardar DiagnosisResult (TOP 3)
    let rankOrder = 1;
    for (const opt of options) {
      const insertDiag = new sql.Request(transaction);
      insertDiag
        .input('ConsultationId', sql.Int, consultationId)
        .input('DiseaseCode', sql.VarChar(20), opt.diseaseCode)
        .input('DiseaseName', sql.NVarChar(200), opt.diseaseName)
        .input('Probability', sql.Float, opt.probability)
        .input('RuleCode', sql.VarChar(20), opt.ruleCode)
        .input('RankOrder', sql.TinyInt, rankOrder);

      await insertDiag.query(`
        INSERT INTO DiagnosisResult (
          ConsultationId,
          DiseaseCode,
          DiseaseName,
          Probability,
          RuleCode,
          RankOrder
        )
        VALUES (
          @ConsultationId,
          @DiseaseCode,
          @DiseaseName,
          @Probability,
          @RuleCode,
          @RankOrder
        );
      `);

      rankOrder++;
    }

    await transaction.commit();

    return {
      consultationId,
      options,
    };
  } catch (error) {
    await transaction.rollback();
    console.error('runDiagnosisAndPersist error:', error);
    throw error;
  }
}

/**
 * Historial de consultas por usuario (lista).
 */
export async function getHistoryByUser(
  userId: number
): Promise<ConsultationHistoryItem[]> {
  const pool = await getPool();

  const result = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .query(`
      SELECT
        c.ConsultationId,
        c.CreatedAt,
        dr.DiseaseCode AS PrimaryDiseaseCode,
        dr.DiseaseName AS PrimaryDiseaseName,
        dr.Probability AS PrimaryProbability
      FROM Consultation c
      LEFT JOIN DiagnosisResult dr
        ON dr.ConsultationId = c.ConsultationId
        AND dr.RankOrder = 1
      WHERE c.UserId = @UserId
      ORDER BY c.CreatedAt DESC;
    `);

  return result.recordset.map((row: any) => ({
    consultationId: row.ConsultationId,
    createdAt: row.CreatedAt,
    primaryDiseaseCode: row.PrimaryDiseaseCode ?? null,
    primaryDiseaseName: row.PrimaryDiseaseName ?? null,
    primaryProbability:
      row.PrimaryProbability !== null &&
        row.PrimaryProbability !== undefined
        ? Number(row.PrimaryProbability)
        : null,
  }));
}

/**
 * Detalle de una consulta: metadata + TOP 3 diagnósticos + facts.
 * Se garantiza que la consulta pertenezca al usuario autenticado.
 */
export async function getHistoryDetail(
  consultationId: number,
  userId: number
): Promise<ConsultationDetail | null> {
  const pool = await getPool();

  // 1) Consulta
  const consultationResult = await pool
    .request()
    .input('ConsultationId', sql.Int, consultationId)
    .query(`
      SELECT ConsultationId, UserId, CreatedAt
      FROM Consultation
      WHERE ConsultationId = @ConsultationId;
    `);

  if (consultationResult.recordset.length === 0) {
    return null;
  }

  const consultation = consultationResult.recordset[0];

  // Verificamos que la consulta pertenezca al usuario autenticado
  if (Number(consultation.UserId) !== userId) {
    // Devolvemos null para que la capa de rutas responda 404
    return null;
  }

  // 2) Resultados de diagnóstico
  const diagResult = await pool
    .request()
    .input('ConsultationId', sql.Int, consultationId)
    .query(`
      SELECT
        DiseaseCode,
        DiseaseName,
        Probability,
        RuleCode,
        RankOrder
      FROM DiagnosisResult
      WHERE ConsultationId = @ConsultationId
      ORDER BY RankOrder;
    `);

  const ruleMap = new Map(rules.map((r) => [r.id, r]));

  const options: DiagnosisOption[] = diagResult.recordset.map((row: any) => {
    const rule = ruleMap.get(row.RuleCode);
    return {
      diseaseCode: row.DiseaseCode,
      diseaseName: row.DiseaseName,
      probability: Number(row.Probability),
      ruleCode: row.RuleCode,
      recommendations: rule?.recommendations ?? [],
      priority: rule?.priority ?? 3,
    };
  });

  // 3) Hechos (facts)
  const factsResult = await pool
    .request()
    .input('ConsultationId', sql.Int, consultationId)
    .query(`
      SELECT FactKey, BooleanValue, NumericValue
      FROM FactRecord
      WHERE ConsultationId = @ConsultationId;
    `);

  const facts: Record<string, boolean | number | null> = {};

  for (const row of factsResult.recordset) {
    let value: boolean | number | null = null;

    if (row.NumericValue !== null && row.NumericValue !== undefined) {
      value = Number(row.NumericValue);
    } else if (row.BooleanValue !== null && row.BooleanValue !== undefined) {
      value = Boolean(row.BooleanValue);
    }

    facts[row.FactKey] = value;
  }

  return {
    consultationId: consultation.ConsultationId,
    userId: Number(consultation.UserId),
    createdAt: consultation.CreatedAt,
    options,
    facts,
  };
}
