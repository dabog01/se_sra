// frontend/src/pages/DiagnosisGuided.tsx
import { useMemo, useState, useEffect } from 'react';
import { apiFetch } from '../api/client';
import './Diagnosis.css';
import type {
  Facts,
  DiagnosisApiResponse,
  DiagnosisOption,
} from '../types/expertSystem';

export interface DecisionNode {
  question: string;
  factKey: keyof Facts;
  type: 'boolean' | 'temperature';
  yesNext?: DecisionNode | 'DIAGNOSE';
  noNext?: DecisionNode | 'DIAGNOSE';
  threshold?: number;
  aboveNext?: DecisionNode | 'DIAGNOSE';
  belowNext?: DecisionNode | 'DIAGNOSE';
}

function getNextNode(
  currentNode: DecisionNode,
  answer: boolean | number
): DecisionNode | 'DIAGNOSE' | null {
  if (currentNode.type === 'temperature' && typeof answer === 'number') {
    const threshold = currentNode.threshold ?? 38;
    return answer >= threshold ? currentNode.aboveNext || null : currentNode.belowNext || null;
  }
  if (currentNode.type === 'boolean' && typeof answer === 'boolean') {
    return answer ? currentNode.yesNext || null : currentNode.noNext || null;
  }
  return null;
}

type FactsKey = keyof Facts;
type LocalFacts = Partial<Record<FactsKey, boolean | number | null>>;

interface StepHistory {
  node: DecisionNode;
  answer: boolean | number;
}

interface DiagnosisGuidedProps {
  token: string | null;
  onNavigate: () => void;
}

// Profundidad máxima desde un nodo (para barra de progreso)
function maxDepthFromNode(node: DecisionNode | null): number {
  if (!node) return 0;

  const children: Array<DecisionNode | 'DIAGNOSE' | undefined> = [];

  if (node.type === 'boolean') {
    children.push(node.yesNext, node.noNext);
  } else if (node.type === 'temperature') {
    children.push(node.aboveNext, node.belowNext);
  }

  const depths = children
    .filter((c): c is DecisionNode => !!c && c !== 'DIAGNOSE')
    .map((c) => maxDepthFromNode(c));

  const childMax = depths.length ? Math.max(...depths) : 0;
  return 1 + childMax;
}

const DiagnosisGuided = ({ token, onNavigate }: DiagnosisGuidedProps) => {
  const [treeLoaded, setTreeLoaded] = useState(false);
  const [initialTree, setInitialTree] = useState<DecisionNode | null>(null);

  const [facts, setFacts] = useState<LocalFacts>({});
  const [trail, setTrail] = useState<StepHistory[]>([]);
  const [currentNode, setCurrentNode] = useState<DecisionNode | null>(null);

  useEffect(() => {
    if (!token) return;
    apiFetch<DecisionNode>('/api/knowledge/tree', undefined, token)
      .then(data => {
        setInitialTree(data);
        setCurrentNode(data);
        setTreeLoaded(true);
      })
      .catch(err => {
        console.error("Failed to fetch tree", err);
        setError("Error al cargar el árbol de decisiones desde la base de datos.");
      });
  }, [token]);
  const [temperatureInput, setTemperatureInput] = useState<number | ''>('');
  const [result, setResult] = useState<DiagnosisOption[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasAnyAnswer = trail.length > 0;

  const primary = result?.[0];
  const secondary = result?.slice(1);

  const remainingDepth = useMemo(
    () => maxDepthFromNode(currentNode),
    [currentNode]
  );

  const progress = useMemo(() => {
    if (!currentNode) return 100;
    const answered = trail.length;
    const total = answered + remainingDepth;
    if (total === 0) return 0;
    return Math.round((answered / total) * 100);
  }, [trail.length, remainingDepth, currentNode]);

  async function runDiagnosis(options?: { silent?: boolean }) {
    const silent = options?.silent ?? false;

    if (!token) {
      if (!silent) setError('No hay token de sesión. Inicia sesión de nuevo.');
      return;
    }

    if (!hasAnyAnswer) return;
    if (loading && silent) return;

    setLoading(true);
    if (!silent) setError(null);

    try {
      const response = await apiFetch<DiagnosisApiResponse>(
        '/api/diagnosis',
        {
          method: 'POST',
          body: JSON.stringify({ facts }),
        },
        token
      );
      setResult(response.options);
    } catch (err) {
      if (!silent) {
        setError(
          err instanceof Error ? err.message : 'Error desconocido al calcular'
        );
      }
    } finally {
      setLoading(false);
    }
  }

  // Avanzar en el árbol según respuesta
  function advance(answer: boolean | number) {
    if (!currentNode) return;

    const newTrail: StepHistory[] = [...trail, { node: currentNode, answer }];
    const newFacts: LocalFacts = { ...facts };

    if (currentNode.type === 'temperature' && typeof answer === 'number') {
      newFacts[currentNode  .factKey] = answer;
    } else if (currentNode.type === 'boolean' && typeof answer === 'boolean') {
      newFacts[currentNode.factKey] = answer;
    }

    const next = getNextNode(currentNode, answer);

    setTrail(newTrail);
    setFacts(newFacts);
    setResult(null);
    setError(null);
    setTemperatureInput('');

    if (next === 'DIAGNOSE') {
      // Llegamos a hoja del árbol: se dispara diagnóstico “en voz alta”
      setCurrentNode(null);
      runDiagnosis({ silent: false }).catch(() => {});
    } else {
      setCurrentNode(next);
      runDiagnosis({ silent: true }).catch(() => {});
    }
  }

  // Volver un paso atrás en el árbol
  function handleBack() {
    if (trail.length === 0) return;

    const newTrail = [...trail];
    const last = newTrail.pop()!;
    const newFacts: LocalFacts = { ...facts };

    newFacts[last.node.factKey] = null;

    setTrail(newTrail);
    setFacts(newFacts);
    setResult(null);
    setError(null);

    setCurrentNode(last.node);
  }

  function handleReset() {
    setTrail([]);
    setFacts({});
    setResult(null);
    setError(null);
    setCurrentNode(initialTree);
    setTemperatureInput('');
  }

  function handleRunDiagnosisManual() {
    runDiagnosis({ silent: false });
  }

  function humanizeAnswer(step: StepHistory): string {
    if (step.node.type === 'temperature' && typeof step.answer === 'number') {
      return `${step.answer.toFixed(1)} °C`;
    }
    if (typeof step.answer === 'boolean') {
      return step.answer ? 'Sí' : 'No';
    }
    return '-';
  }

  return (
    <div className="diagnosis-container">
      <header className="diagnosis-header">
        <div className="diagnosis-title">
          <h1>SE-SRA · Diagnóstico guiado</h1>
          <p>
            Las preguntas siguen el árbol de decisión clínico. El sistema
            propone los 3 diagnósticos más probables según tus respuestas.
          </p>
        </div>
        <button className="reset-btn" onClick={onNavigate}>
          ← Volver al panel
        </button>
      </header>

      <main className="diagnosis-main">
        {!treeLoaded ? (
          <div className="diagnosis-card">
            <h2 className="question-text">Cargando base de conocimientos...</h2>
            {error && <p className="error-text">{error}</p>}
          </div>
        ) : (
          <>
            {/* Tarjeta de pregunta (carrusel) */}
            <section className="diagnosis-card">
          <div className="question-header">
            <span className="badge">
              {currentNode
                ? `Pregunta ${trail.length + 1}`
                : 'Recorrido completado'}
            </span>
            <div className="progress-bar">
              <div
                className="progress-bar-fill"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="question-body">
            {currentNode ? (
              <>
                <h2 className="question-text">{currentNode.question}</h2>

                {currentNode.type === 'temperature' && (
                  <div className="temperature-input">
                    <label className="temperature-label">
                      Ingresa la temperatura corporal en °C
                    </label>
                    <div className="temperature-field">
                      <input
                        type="number"
                        step="0.1"
                        min={34}
                        max={42}
                        value={temperatureInput}
                        onChange={(e) => {
                          const v = e.target.value;
                          setTemperatureInput(
                            v === '' ? '' : Number.parseFloat(v)
                          );
                        }}
                      />
                      <span className="temperature-unit">°C</span>
                    </div>
                    <button
                      className="option-btn large"
                      onClick={() => {
                        if (
                          temperatureInput === '' ||
                          Number.isNaN(temperatureInput)
                        ) {
                          return;
                        }
                        advance(temperatureInput as number);
                      }}
                    >
                      Confirmar temperatura
                    </button>
                  </div>
                )}

                {currentNode.type === 'boolean' && (
                  <div className="question-options">
                    <button
                      className="option-btn large"
                      onClick={() => advance(true)}
                    >
                      Sí
                    </button>
                    <button
                      className="option-btn large"
                      onClick={() => advance(false)}
                    >
                      No
                    </button>
                  </div>
                )}
              </>
            ) : (
              <>
                <h2 className="question-text">
                  Árbol de decisión completado
                </h2>
                <p className="question-description">
                  Ya se ha recorrido una ruta clínica completa. Puedes revisar
                  el diagnóstico calculado o modificar respuestas con el botón
                  <strong> Anterior</strong> o <strong>Reiniciar</strong>.
                </p>
              </>
            )}
          </div>

          <div className="navigation-buttons">
            <button
              className="reset-btn"
              type="button"
              onClick={handleBack}
              disabled={trail.length === 0}
            >
              ← Anterior
            </button>
            <button
              className="reset-btn"
              type="button"
              onClick={handleReset}
              disabled={trail.length === 0 && !currentNode}
            >
              Reiniciar
            </button>
          </div>
        </section>

        {/* Panel lateral: resumen + resultado */}
        <section className="diagnosis-card">
          <h2>Resumen de respuestas</h2>

          {trail.length === 0 && <p>Todavía no hay respuestas.</p>}

          {trail.length > 0 && (
            <ul className="summary-list">
              {trail.map((step, index) => (
                <li key={index}>
                  <span className="summary-question">
                    {step.node.question}
                  </span>
                  <span className="summary-answer">
                    {humanizeAnswer(step)}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <div className="diagnosis-actions">
            <button
              className="diagnose-btn"
              onClick={handleRunDiagnosisManual}
              disabled={!hasAnyAnswer || loading}
            >
              {loading ? 'Calculando…' : 'Calcular diagnóstico'}
            </button>
          </div>

          {error && <p className="error-text">{error}</p>}

          {primary && (
            <div className="diagnosis-result">
              <h3>Diagnóstico principal</h3>
              <p>
                <strong>{primary.diseaseName}</strong> ({primary.diseaseCode}) —{' '}
                {primary.probability.toFixed(2)}%
              </p>
              {primary.recommendations?.length > 0 && (
                <ul>
                  {primary.recommendations.map((rec) => (
                    <li key={rec}>{rec}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {secondary && secondary.length > 0 && (
            <div className="diagnosis-result">
              <h3>Otras posibilidades</h3>
              <ul>
                {secondary.map((opt) => (
                  <li key={opt.diseaseCode}>
                    <strong>{opt.diseaseName}</strong> ({opt.diseaseCode}) —{' '}
                    {opt.probability.toFixed(2)}%
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
        </>
        )}
      </main>
    </div>
  );
};

export default DiagnosisGuided;
