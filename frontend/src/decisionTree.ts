import type { Facts } from './types/expertSystem';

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


export const decisionTree: DecisionNode = {
  question: '¿Cuál es la temperatura del paciente? (°C)',
  factKey: 'fiebreAlta',
  type: 'temperature',
  threshold: 38,

  // FIEBRE SI
  aboveNext: {
    question: '¿Presenta tos?',
    factKey: 'tos',
    type: 'boolean',

    yesNext: {
      question: '¿La tos es productiva (con flema)?',
      factKey: 'tosProductiva',
      type: 'boolean',

      // Productiva -> purulento? (R11) si no -> disnea marcada? (R12) si no -> R13
      yesNext: {
        question: '¿El esputo es purulento (amarillo/verdoso)?',
        factKey: 'tosConEsputoPurulento',
        type: 'boolean',
        yesNext: 'DIAGNOSE', // R11 Neumonía bacteriana
        noNext: {
          question: '¿Disnea marcada?',
          factKey: 'disneaMarcada',
          type: 'boolean',
          yesNext: 'DIAGNOSE', // R12 Neumonía viral
          noNext: 'DIAGNOSE',  // R13 Bronquitis aguda
        },
      },

      // No productiva -> COVID? -> Disnea marcada? -> Influenza/Resfriado
      noNext: {
        question: '¿Presenta anosmia?',
        factKey: 'perdidaOlfato',
        type: 'boolean',
        yesNext: 'DIAGNOSE', // R03 COVID-19
        noNext: {
          question: '¿Presenta ageusia?',
          factKey: 'perdidaGusto',
          type: 'boolean',
          yesNext: 'DIAGNOSE', // R03 COVID-19
          noNext: {
            question: '¿Tuvo contacto estrecho con COVID-19?',
            factKey: 'contactoCOVID',
            type: 'boolean',
            yesNext: 'DIAGNOSE', // R03 COVID-19
            noNext: {
              question: '¿Disnea marcada?',
              factKey: 'disneaMarcada',
              type: 'boolean',

              yesNext: {
                question: '¿Progresión rápida a insuficiencia respiratoria?',
                factKey: 'progresionRapidaIRA',
                type: 'boolean',
                yesNext: {
                  question: '¿Viaje de riesgo?',
                  factKey: 'viajeRiesgo',
                  type: 'boolean',
                  yesNext: 'DIAGNOSE', // R25
                  noNext: {
                    question: '¿Contacto epidemiológico relevante?',
                    factKey: 'contactoEpidemiologico',
                    type: 'boolean',
                    yesNext: 'DIAGNOSE', // R25
                    noNext: 'DIAGNOSE',  // R12
                  },
                },
                noNext: {
                  question: '¿Mialgias intensas?',
                  factKey: 'mialgiasIntensas',
                  type: 'boolean',
                  yesNext: {
                    question: '¿Cefalea marcada?',
                    factKey: 'cefalea',
                    type: 'boolean',
                    yesNext: 'DIAGNOSE', // R02 Influenza
                    noNext: 'DIAGNOSE',  // R01 Resfriado
                  },
                  noNext: 'DIAGNOSE', // R01 Resfriado
                },
              },

              noNext: {
                question: '¿Mialgias intensas?',
                factKey: 'mialgiasIntensas',
                type: 'boolean',
                yesNext: {
                  question: '¿Cefalea marcada?',
                  factKey: 'cefalea',
                  type: 'boolean',
                  yesNext: 'DIAGNOSE', // R02 Influenza
                  noNext: 'DIAGNOSE',  // R01 Resfriado
                },
                noNext: 'DIAGNOSE', // R01 Resfriado
              },
            },
          },
        },
      },
    },

    noNext: {
      question: '¿Dolor de garganta intenso?',
      factKey: 'dolorGargantaIntenso',
      type: 'boolean',

      yesNext: {
        question: '¿Placas en amígdalas?',
        factKey: 'placasAmigdalas',
        type: 'boolean',

        yesNext: {
          question: '¿Hay tos presente?',
          factKey: 'tos',
          type: 'boolean',
          yesNext: {
            question: '¿Babeo y dificultad para tragar?',
            factKey: 'babeo',
            type: 'boolean',
            yesNext: {
              question: 'Confirma dificultad para tragar',
              factKey: 'dificultadDeGlutir',
              type: 'boolean',
              yesNext: 'DIAGNOSE', // R21 Epiglotitis
              noNext: {
                question: '¿Membrana grisácea?',
                factKey: 'membranaGris',
                type: 'boolean',
                yesNext: {
                  question: '¿Estridor laríngeo?',
                  factKey: 'estridor',
                  type: 'boolean',
                  yesNext: {
                    question: '¿No vacunado DTP?',
                    factKey: 'noVacunadoDTP',
                    type: 'boolean',
                    yesNext: 'DIAGNOSE', // R20 Difteria
                    noNext: 'DIAGNOSE',  // R04 Faringitis viral
                  },
                  noNext: 'DIAGNOSE', // R04 Faringitis viral
                },
                noNext: 'DIAGNOSE', // R04 Faringitis viral
              },
            },
            noNext: {
              question: '¿Membrana grisácea?',
              factKey: 'membranaGris',
              type: 'boolean',
              yesNext: {
                question: '¿Estridor laríngeo?',
                factKey: 'estridor',
                type: 'boolean',
                yesNext: {
                  question: '¿No vacunado DTP?',
                  factKey: 'noVacunadoDTP',
                  type: 'boolean',
                  yesNext: 'DIAGNOSE', // R20 Difteria
                  noNext: 'DIAGNOSE',  // R04 Faringitis viral
                },
                noNext: 'DIAGNOSE', // R04 Faringitis viral
              },
              noNext: 'DIAGNOSE', // R04 Faringitis viral
            },
          },
          noNext: 'DIAGNOSE', // R05 Faringitis bacteriana
        },

        noNext: 'DIAGNOSE', // R04 Faringitis viral
      },

      noNext: {
        question: '¿Congestión nasal o dolor facial?',
        factKey: 'congestionODolorFacial',
        type: 'boolean',
        yesNext: {
          question: '¿Síntomas por más de 10 días?',
          factKey: 'diasSintomasMayor10',
          type: 'boolean',
          yesNext: 'DIAGNOSE', // R07 Sinusitis bacteriana
          noNext: 'DIAGNOSE',   // R01 Resfriado común
        },
        noNext: 'DIAGNOSE', // R01 Resfriado común
      },
    },
  },

  // FIEBRE NO
  belowNext: {
    question: '¿Presenta síntomas nasales (rinorrea/congestión)?',
    factKey: 'sintomasNasales',
    type: 'boolean',

    yesNext: {
      question: '¿Prurito nasal?',
      factKey: 'pruritoNasal',
      type: 'boolean',
      yesNext: 'DIAGNOSE', // R08 Rinitis alérgica
      noNext: {
        question: '¿Prurito ocular?',
        factKey: 'pruritoOcular',
        type: 'boolean',
        yesNext: 'DIAGNOSE', // R08
        noNext: 'DIAGNOSE',  // R01 Resfriado
      },
    },

    noNext: {
      question: '¿Disnea aguda?',
      factKey: 'disnea',
      type: 'boolean',

      // Disnea aguda (TEP/Neumotórax/Edema/Hiperventilación) → fallback R13
      yesNext: {
        question: '¿Dolor pleurítico?',
        factKey: 'dolorPleuritico',
        type: 'boolean',
        yesNext: 'DIAGNOSE', // R17 TEP
        noNext: {
          question: '¿Riesgo tromboembólico?',
          factKey: 'riesgoTromboembolico',
          type: 'boolean',
          yesNext: 'DIAGNOSE', // R17 TEP
          noNext: {
            question: '¿Dolor torácico unilateral?',
            factKey: 'dolorToracicoUnilateral',
            type: 'boolean',
            yesNext: {
              question: '¿Silencio auscultatorio en un hemitórax?',
              factKey: 'silencioAuscultatorio',
              type: 'boolean',
              yesNext: 'DIAGNOSE', // R18
              noNext: {
                question: '¿Antecedente de insuficiencia cardiaca?',
                factKey: 'antecedenteIC',
                type: 'boolean',
                yesNext: {
                  question: '¿Esputo rosado espumoso?',
                  factKey: 'esputoRosadoEspumoso',
                  type: 'boolean',
                  yesNext: 'DIAGNOSE', // R19
                  noNext: {
                    question: '¿Ansiedad/pánico con hiperventilación?',
                    factKey: 'ansiedadOPanico',
                    type: 'boolean',
                    yesNext: {
                      question: '¿Hiperventilación?',
                      factKey: 'hiperventilacion',
                      type: 'boolean',
                      yesNext: 'DIAGNOSE', // R24
                      noNext: 'DIAGNOSE',  // R13
                    },
                    noNext: 'DIAGNOSE', // R13
                  },
                },
                noNext: 'DIAGNOSE', // R13
              },
            },
            noNext: 'DIAGNOSE', // R13
          },
        },
      },

      // No disnea aguda → Sibilancias?
      noNext: {
        question: '¿Sibilancias?',
        factKey: 'sibilancias',
        type: 'boolean',

        yesNext: {
          question: '¿Antecedente de asma?',
          factKey: 'antecedenteAsma',
          type: 'boolean',
          yesNext: 'DIAGNOSE', // R09
          noNext: {
            question: '¿Fumador crónico?',
            factKey: 'fumadorCronico',
            type: 'boolean',
            yesNext: {
              question: '¿Incremento del esputo habitual?',
              factKey: 'incrementoEsputo',
              type: 'boolean',
              yesNext: 'DIAGNOSE', // R10
              noNext: {
                question: '¿Edad < 2 años?',
                factKey: 'edadMenor2Anhos',
                type: 'boolean',
                yesNext: {
                  question: '¿Sibilancias difusas?',
                  factKey: 'sibilanciasDifusas',
                  type: 'boolean',
                  yesNext: 'DIAGNOSE', // R14
                  noNext: 'DIAGNOSE',   // R13
                },
                noNext: {
                  question: '¿Edad 6–36 meses?',
                  factKey: 'edadMeses6a36',
                  type: 'boolean',
                  yesNext: {
                    question: '¿Tos perruna?',
                    factKey: 'tosPerruna',
                    type: 'boolean',
                    yesNext: 'DIAGNOSE', // R22
                    noNext: 'DIAGNOSE',   // R13
                  },
                  noNext: 'DIAGNOSE', // R13
                },
              },
            },
            noNext: 'DIAGNOSE', // R13
          },
        },

        // Sin sibilancias → Laringitis → Coqueluche → Aspiración/TB → R13
        noNext: {
          question: '¿Voz ronca o afonía?',
          factKey: 'vozRonca',
          type: 'boolean',
          yesNext: {
            question: '¿Tos seca leve?',
            factKey: 'tosSecaLeve',
            type: 'boolean',
            yesNext: {
              question: '¿Estridor presente?',
              factKey: 'estridor',
              type: 'boolean',
              yesNext: 'DIAGNOSE', // (alerta, pero R06 excluye estridor -> gestión clínica)
              noNext: 'DIAGNOSE',  // R06 Laringitis
            },
            noNext: {
              question: '¿Tos en accesos (paroxística)?',
              factKey: 'tosParoxistica',
              type: 'boolean',
              yesNext: {
                question: '¿“Whoop” inspiratorio?',
                factKey: 'whoop',
                type: 'boolean',
                yesNext: 'DIAGNOSE', // R15
                noNext: {
                  question: '¿Vómito post-tusígeno?',
                  factKey: 'vomitoPostTusigeno',
                  type: 'boolean',
                  yesNext: 'DIAGNOSE', // R15
                  noNext: {
                    question: '¿Vacunación incompleta?',
                    factKey: 'vacunacionIncompleta',
                    type: 'boolean',
                    yesNext: 'DIAGNOSE', // R15
                    noNext: {
                      question: '¿Inicio brusco tras atragantarse?',
                      factKey: 'inicioBruscoTrasAtragantarse',
                      type: 'boolean',
                      yesNext: 'DIAGNOSE', // R23
                      noNext: {
                        question: '¿Tos 2–3 semanas o más?',
                        factKey: 'tosSemanas2a3oMas',
                        type: 'boolean',
                        yesNext: {
                          question: '¿Síntomas B (sudor noct., pérdida de peso o hemoptisis leve)?',
                          factKey: 'sudoracionNocturna',
                          type: 'boolean',
                          yesNext: 'DIAGNOSE', // R16 (TB)
                          noNext: 'DIAGNOSE',   // R13
                        },
                        noNext: 'DIAGNOSE', // R13
                      },
                    },
                  },
                },
              },
              noNext: {
                question: '¿Inicio brusco tras atragantarse?',
                factKey: 'inicioBruscoTrasAtragantarse',
                type: 'boolean',
                yesNext: 'DIAGNOSE', // R23
                noNext: {
                  question: '¿Tos 2–3 semanas o más?',
                  factKey: 'tosSemanas2a3oMas',
                  type: 'boolean',
                  yesNext: {
                    question: '¿Síntomas B (sudor noct., pérdida de peso o hemoptisis leve)?',
                    factKey: 'sudoracionNocturna',
                    type: 'boolean',
                    yesNext: 'DIAGNOSE', // R16
                    noNext: 'DIAGNOSE',   // R13
                  },
                  noNext: 'DIAGNOSE', // R13
                },
              },
            },
          },
          noNext: {
            question: '¿Tos en accesos (paroxística)?',
            factKey: 'tosParoxistica',
            type: 'boolean',
            yesNext: {
              question: '¿“Whoop” inspiratorio?',
              factKey: 'whoop',
              type: 'boolean',
              yesNext: 'DIAGNOSE', // R15
              noNext: {
                question: '¿Vómito post-tusígeno?',
                factKey: 'vomitoPostTusigeno',
                type: 'boolean',
                yesNext: 'DIAGNOSE', // R15
                noNext: {
                  question: '¿Vacunación incompleta?',
                  factKey: 'vacunacionIncompleta',
                  type: 'boolean',
                  yesNext: 'DIAGNOSE', // R15
                  noNext: {
                    question: '¿Inicio brusco tras atragantarse?',
                    factKey: 'inicioBruscoTrasAtragantarse',
                    type: 'boolean',
                    yesNext: 'DIAGNOSE', // R23
                    noNext: {
                      question: '¿Tos 2–3 semanas o más?',
                      factKey: 'tosSemanas2a3oMas',
                      type: 'boolean',
                      yesNext: {
                        question: '¿Síntomas B (sudor noct., pérdida de peso o hemoptisis leve)?',
                        factKey: 'sudoracionNocturna',
                        type: 'boolean',
                        yesNext: 'DIAGNOSE', // R16
                        noNext: 'DIAGNOSE',   // R13
                      },
                      noNext: 'DIAGNOSE', // R13
                    },
                  },
                },
              },
            },
            noNext: {
              question: '¿Inicio brusco tras atragantarse?',
              factKey: 'inicioBruscoTrasAtragantarse',
              type: 'boolean',
              yesNext: 'DIAGNOSE', // R23
              noNext: {
                question: '¿Tos 2–3 semanas o más?',
                factKey: 'tosSemanas2a3oMas',
                type: 'boolean',
                yesNext: {
                  question: '¿Síntomas B (sudor noct., pérdida de peso o hemoptisis leve)?',
                  factKey: 'sudoracionNocturna',
                  type: 'boolean',
                  yesNext: 'DIAGNOSE', // R16
                  noNext: 'DIAGNOSE',   // R13
                },
                noNext: 'DIAGNOSE', // R13
              },
            },
          },
        },
      },
    },
  },
};

export function getNextNode(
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
