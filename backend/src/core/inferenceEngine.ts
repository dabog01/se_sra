import type { Facts, Rule } from '../domain/expertSystem';

export interface EvaluatedDiagnosis {
  rule: Rule;
  probability: number; // 0–100
}

let cachedRules: Rule[] | null = null;

export async function getRulesFromDb(): Promise<Rule[]> {
  if (cachedRules) return cachedRules;

  const { getPool } = await import('../config/db');
  const pool = await getPool();
  const result = await pool.request().query('SELECT * FROM InferenceRule');

  const loadedRules = result.recordset.map((row: any) => {
    // Evaluar el string de la función
    // El string es "(f) => ..."
    const matchFn = eval(row.MatchesFunction);

    return {
      id: row.RuleCode,
      name: row.Name,
      priority: row.Priority,
      conclusion: row.Conclusion,
      recommendations: JSON.parse(row.RecommendationsJson),
      matches: matchFn,
    } as Rule;
  });

  // Para fiebre(), necesitamos proveer la función auxiliar que se usa en rules.ts original,
  // pero espera, `matches` usa `fiebre(f)`. En `rules.ts` estaba: 
  // const fiebre = (f: Facts) => f.fiebreAlta !== undefined && f.fiebreAlta !== null && typeof f.fiebreAlta === 'number' && f.fiebreAlta >= 38;
  // Si las funciones guardadas en DB dicen `fiebre(f)`, al hacer `eval` aquí fallará porque `fiebre` no está en scope.
  // ¡CORRECCIÓN!: definimos `fiebre` aquí y modificamos eval para que la vea:
  const fiebre = (f: any) => f.fiebreAlta !== undefined && f.fiebreAlta !== null && typeof f.fiebreAlta === 'number' && f.fiebreAlta >= 38;

  cachedRules = result.recordset.map((row: any) => {
    // Para que `fiebre` esté disponible, la envolvemos.
    const fnText = row.MatchesFunction;
    const builder = new Function('fiebre', `return ${fnText}`);
    const matchFn = builder(fiebre);

    return {
      id: row.RuleCode,
      name: row.Name,
      priority: row.Priority,
      conclusion: row.Conclusion,
      recommendations: JSON.parse(row.RecommendationsJson),
      matches: matchFn,
    } as Rule;
  });

  return cachedRules!;
}


function safeMatches(rule: Rule, facts: Facts): boolean {
  try {
    return rule.matches(facts);
  } catch (error) {
    console.error(`Error evaluando regla ${rule.id}`, error);
    return false;
  }
}

function bool(v: boolean | number | null | undefined): boolean {
  return v === true;
}

function num(v: boolean | number | null | undefined): number | null {
  return typeof v === 'number' ? v : null;
}

/**
 * Evaluador heurístico alineado al árbol de decisión clínico.
 *
 * No es un modelo estadístico real, pero:
 * - respeta las ramas principales del árbol (tos, síntomas nasales, dolor torácico, disnea, cronicidad, etc.),
 * - favorece el diagnóstico asociado al patrón de síntomas de esa rama,
 * - y penaliza diagnósticos incompatibles con la ruta recorrida.
 */
export async function evaluateFacts(facts: Facts): Promise<EvaluatedDiagnosis[]> {
  const rulesList = await getRulesFromDb();
  const matched: Rule[] = rulesList.filter((r) => safeMatches(r, facts));

  if (matched.length === 0) {
    return [];
  }

  const fever = num(facts.fiebreAlta);
  const hasFever = fever !== null && fever >= 38;
  const hasTos = bool(facts.tos);
  const tosProductiva = bool(facts.tosProductiva);
  const esputoPurulento = bool(facts.tosConEsputoPurulento);
  const anosmia = bool(facts.perdidaOlfato);
  const ageusia = bool(facts.perdidaGusto);
  const contactoCovid = bool(facts.contactoCOVID);
  const sintomasNasales = bool(facts.sintomasNasales);
  const pruritoNasal = bool(facts.pruritoNasal);
  const pruritoOcular = bool(facts.pruritoOcular);
  const congestionFacial = bool(facts.congestionODolorFacial);
  const masDe10Dias = bool(facts.diasSintomasMayor10);
  const dolorGargantaIntenso = bool(facts.dolorGargantaIntenso);
  const placasAmigdalas = bool(facts.placasAmigdalares);
  const disnea = bool(facts.disnea);
  const disneaMarcada = bool(facts.disneaMarcada);
  const dolorPleuritico = bool(facts.dolorPleuritico);
  const dolorToracicoUnilateral = bool(facts.dolorToracicoUnilateral);
  const riesgoTromboembolico = bool(facts.riesgoTromboembolico);
  const silencioAuscultatorio = bool(facts.silencioAuscultatorio);
  const antecedenteIC = bool(facts.antecedenteIC);
  const esputoRosadoEspumoso = bool(facts.esputoRosadoEspumoso);
  const antecedenteAsma = bool(facts.antecedenteAsma);
  const sibilanciasDifusas =
    bool(facts.sibilanciasDifusas) || bool((facts as any).sibilancias);
  const fumadorCronico = bool((facts as any).fumadorCronico);
  const incrementoEsputo = bool((facts as any).incrementoEsputo);
  const tosSemanas = bool(facts.tosSemanas2a3oMas);
  const sudoracionNocturna = bool(facts.sudoracionNocturna);
  const perdidaPeso = bool((facts as any).perdidaDePeso);
  const hemoptisisLeve = bool((facts as any).hemoptisisLeve);
  const ansiedadOPanico = bool(facts.ansiedadOPanico);
  const hiperventilacion = bool((facts as any).hiperventilacion);
  const tosPerruna = bool(facts.tosPerruna);
  const vozRonca = bool(facts.vozRonca);
  const vacunacionIncompleta = bool(facts.vacunacionIncompleta);
  const edadMenor2 = bool(facts.edadMenor2Anhos);
  const vomitoPostTusigeno = bool(facts.vomitoPostTusigeno);
  const quienWhoop = bool(facts.whoop);
  const mialgiasIntensas = bool((facts as any).mialgiasIntensas);
  const cefalea = bool(facts.cefalea);
  const compromisoEG = bool((facts as any).compromisoEstadoGeneral);

  const logScores = matched.map((rule) => {
    const name = (rule.name || '').toLowerCase();

    // priority: 1 (más importante) -> prior más alto
    const base = 5 - rule.priority;
    const prior = Math.max(0.25, base / 4); // 1.0, 0.75, 0.5, 0.25

    let evidence = 1;

    // === NÚCLEO DEL ÁRBOL: infección vs no infección ===
    if (hasFever) {
      if (
        /covid|influenza|neumon[íi]a|sinusitis|faringitis|bronquitis|tuberculosis|bronquiolitis/i.test(
          name
        )
      ) {
        evidence += 0.9;
      } else if (/ansiedad|asma|epoc/i.test(name)) {
        evidence -= 0.3;
      }
    } else {
      // Sin fiebre: favorece cuadros leves / crónicos / funcionales
      if (/ansiedad|asma|epoc|resfriado|rinofaringitis|rinitis/i.test(name)) {
        evidence += 0.3;
      }
    }

    // === RAMA NASAL: rinitis alérgica vs resfriado vs sinusitis ===
    if (sintomasNasales) {
      const alergico = pruritoNasal || pruritoOcular;
      if (alergico && !hasFever) {
        if (/rinitis.*al[eé]rgica/i.test(name)) {
          evidence += 2.0; // Rinitis alérgica simple
        } else {
          evidence -= 0.8;
        }
      } else if (congestionFacial && masDe10Dias && hasFever) {
        if (/sinusitis/i.test(name)) {
          evidence += 1.8; // Sinusitis bacteriana
        } else {
          evidence -= 0.7;
        }
      } else {
        // Rinofaringitis / resfriado viral común
        if (/resfriado|rinofaringitis|faringitis viral/i.test(name)) {
          evidence += 1.0;
        }
      }
    }

    // === RAMA FARINGE: viral vs bacteriana vs epiglotitis ===
    if (dolorGargantaIntenso) {
      if (placasAmigdalas) {
        const signosViaAereaAlta =
          disnea || disneaMarcada || bool((facts as any).babeo) || bool((facts as any).dificultadDeGlutir);
        if (signosViaAereaAlta) {
          if (/epiglotitis/i.test(name)) {
            evidence += 2.5; // Epiglotitis (emergencia)
          } else {
            evidence -= 1.2;
          }
        } else if (/faringitis.*bacteriana|amigdalitis/i.test(name)) {
          evidence += 2.0;
        } else if (/faringitis viral|resfriado|rinofaringitis/i.test(name)) {
          evidence -= 0.5;
        }
      } else {
        if (/faringitis viral|rinofaringitis|resfriado/i.test(name)) {
          evidence += 1.3;
        }
        if (/faringitis.*bacteriana|amigdalitis/i.test(name)) {
          evidence -= 0.4;
        }
      }
    }

    // === RAMA COVID vs influenza vs resfriado ===
    const covidClues = anosmia || ageusia || contactoCovid;
    if (covidClues && hasTos) {
      if (/covid/i.test(name)) {
        evidence += 2.5;
      } else {
        evidence -= 1.0;
      }
    }

    const influenzaClues = mialgiasIntensas || cefalea || compromisoEG;
    if (influenzaClues && hasFever && hasTos && !covidClues) {
      if (/influenza/i.test(name)) {
        evidence += 2.0;
      } else if (/resfriado|rinofaringitis/i.test(name)) {
        evidence -= 0.7;
      }
    }

    // === RAMA TOS + DISNEA: neumonía, bronquitis, asma, EPOC ===
    if (hasTos) {
      if (tosProductiva && esputoPurulento) {
        if (/neumon[íi]a/i.test(name)) {
          evidence += 2.3;
        } else if (/bronquitis/i.test(name)) {
          evidence += 0.3;
        } else {
          evidence -= 0.8;
        }
      } else if (tosProductiva && !esputoPurulento) {
        if (/bronquitis/i.test(name)) {
          evidence += 1.3;
        }
      } else {
        // Tos seca
        if (!covidClues && !influenzaClues && sintomasNasales) {
          if (/resfriado|rinofaringitis|faringitis viral/i.test(name)) {
            evidence += 0.8;
          }
        }
      }
    }

    // Asma vs EPOC
    if (sibilanciasDifusas) {
      if (antecedenteAsma) {
        if (/asma/i.test(name)) {
          evidence += 2.0;
        } else if (/epoc/i.test(name)) {
          evidence -= 0.8;
        }
      } else if (fumadorCronico) {
        if (/epoc/i.test(name)) {
          evidence += 2.0;
        } else if (/asma/i.test(name)) {
          evidence -= 0.8;
        }
      }
    }

    if (fumadorCronico && incrementoEsputo && hasTos) {
      if (/epoc/i.test(name)) {
        evidence += 1.5;
      }
    }

    // === RAMA CRÓNICA: tuberculosis ===
    const cronico = tosSemanas || sudoracionNocturna || perdidaPeso || hemoptisisLeve;
    if (cronico) {
      if (/tuberculosis/i.test(name)) {
        evidence += 2.5;
      } else {
        evidence -= 1.2;
      }
    }

    // === RAMA DOLOR TORÁCICO AGUDO + DISNEA: TEP, neumotórax, edema agudo ===
    if (disnea || disneaMarcada || dolorPleuritico || dolorToracicoUnilateral) {
      if (dolorPleuritico && riesgoTromboembolico) {
        if (/embolia pulmonar|tep/i.test(name)) {
          evidence += 2.5;
        } else {
          evidence -= 1.2;
        }
      }

      if (dolorToracicoUnilateral && silencioAuscultatorio) {
        if (/neumot[oó]rax/i.test(name)) {
          evidence += 2.5;
        } else {
          evidence -= 1.2;
        }
      }

      if (antecedenteIC && esputoRosadoEspumoso) {
        if (/edema agudo.*pulm/i.test(name)) {
          evidence += 2.3;
        } else {
          evidence -= 1.0;
        }
      }
    }

    // === RAMA PEDIÁTRICA: crup / tos ferina / bronquiolitis ===
    if (edadMenor2) {
      if (tosPerruna || vozRonca) {
        if (/laringotraqueobronquitis|crup/i.test(name)) {
          evidence += 2.0;
        }
      }
      if (sibilanciasDifusas && hasFever && !antecedenteAsma) {
        if (/bronquiolitis/i.test(name)) {
          evidence += 2.0;
        }
      }
    }

    const tosFerinaPatron = bool(facts.tosParoxistica) || vomitoPostTusigeno || quienWhoop;
    if (tosFerinaPatron && vacunacionIncompleta) {
      if (/tos ferina|pertussis/i.test(name)) {
        evidence += 2.3;
      } else {
        evidence -= 1.0;
      }
    }

    // === RAMA ANSIEDAD / HIPERVENTILACIÓN ===
    if (ansiedadOPanico || hiperventilacion) {
      if (/ansiedad|hiperventilaci[oó]n/i.test(name)) {
        evidence += 2.0;
      } else if (!disneaMarcada && !hasFever) {
        evidence -= 0.5;
      }
    }

    // Clamps de seguridad
    const evidenceClamped = Math.max(0.05, evidence);
    const priorClamped = Math.max(0.05, prior);

    const logScore = Math.log(priorClamped) + Math.log(evidenceClamped);
    return logScore;
  });

  const maxLog = Math.max(...logScores);
  const expScores = logScores.map((s) => Math.exp(s - maxLog));
  const total = expScores.reduce((acc, s) => acc + s, 0);

  return matched.map((rule, idx) => {
    const prob = (expScores[idx] / total) * 100;
    return {
      rule,
      probability: Number(prob.toFixed(2)),
    };
  });
}
