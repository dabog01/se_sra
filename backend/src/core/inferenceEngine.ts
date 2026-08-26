import type { Facts, Rule } from '../domain/expertSystem';
import { rules } from './rules';

export interface EvaluatedDiagnosis {
  rule: Rule;
  probability: number; // 0–100
}

/**
 * Aplica todas las reglas al conjunto de hechos.
 * Calcula una "probabilidad" heurística basada en la prioridad.
 * priority 1 -> más peso, 4 -> menos peso.
 */
export function evaluateFacts(facts: Facts): EvaluatedDiagnosis[] {
  const matched: Rule[] = rules.filter((r) => {
    try {
      return r.matches(facts);
    } catch (err) {
      console.error(`Error evaluando regla ${r.id}`, err);
      return false;
    }
  });

  if (matched.length === 0) return [];

  // Peso simple: (5 - priority) => 1:4, 2:3, 3:2, 4:1
  const scores = matched.map((r) => 5 - r.priority);
  const total = scores.reduce((acc, s) => acc + s, 0);

  return matched.map((rule, idx) => {
    const prob = (scores[idx] / total) * 100;
    return {
      rule,
      probability: parseFloat(prob.toFixed(2)),
    };
  });
}
