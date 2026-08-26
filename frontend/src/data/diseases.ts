// frontend/src/data/diseases.ts
export type Severity = 'Crítico' | 'Grave' | 'Moderado' | 'Leve';

export interface DiseaseSummary {
  code: string;
  name: string;
  severity: Severity;
  shortDescription: string;
}

export const DISEASE_SUMMARY: DiseaseSummary[] = [
  {
    code: 'R01',
    name: 'Resfriado común (Rinofaringitis viral)',
    severity: 'Leve',
    shortDescription:
      'Infección viral autolimitada de vías respiratorias altas. Predominan congestión nasal y malestar leve.',
  },
  {
    code: 'R02',
    name: 'Influenza (gripa)',
    severity: 'Moderado',
    shortDescription:
      'Cuadro viral agudo con fiebre, mialgias, cefalea y compromiso del estado general.',
  },
  {
    code: 'R03',
    name: 'COVID-19 infección respiratoria aguda',
    severity: 'Moderado',
    shortDescription:
      'Infección por SARS-CoV-2. Fiebre, tos, disnea y síntomas generales; puede progresar a formas graves.',
  },
  {
    code: 'R04',
    name: 'Faringitis viral',
    severity: 'Leve',
    shortDescription:
      'Dolor de garganta con fiebre baja y síntomas respiratorios altos, habitualmente de origen viral.',
  },
  {
    code: 'R05',
    name: 'Faringitis bacteriana (amigdalitis)',
    severity: 'Moderado',
    shortDescription:
      'Dolor de garganta intenso con fiebre y placas amigdalares. Sospecha de infección por estreptococo.',
  },
  {
    code: 'R06',
    name: 'Epiglotitis',
    severity: 'Crítico',
    shortDescription:
      'Inflamación aguda de la epiglotis. Riesgo de obstrucción de vía aérea superior. EMERGENCIA.',
  },
  {
    code: 'R07',
    name: 'Sinusitis bacteriana aguda',
    severity: 'Moderado',
    shortDescription:
      'Congestión nasal y dolor facial con síntomas >10 días o empeoramiento tras mejoría inicial.',
  },
  {
    code: 'R08',
    name: 'Neumonía adquirida en la comunidad',
    severity: 'Grave',
    shortDescription:
      'Infección del parénquima pulmonar con fiebre, tos productiva y compromiso respiratorio.',
  },
  {
    code: 'R09',
    name: 'Exacerbación aguda de EPOC',
    severity: 'Grave',
    shortDescription:
      'Empeoramiento súbito de disnea, tos y esputo en paciente con enfermedad pulmonar obstructiva crónica.',
  },
  {
    code: 'R10',
    name: 'Crisis asmática',
    severity: 'Grave',
    shortDescription:
      'Episodio de broncoespasmo con disnea, sibilancias y sensación de opresión torácica.',
  },
  {
    code: 'R11',
    name: 'Embolia pulmonar (TEP)',
    severity: 'Crítico',
    shortDescription:
      'Obstrucción aguda de la circulación pulmonar. Disnea brusca, dolor pleurítico y riesgo vital.',
  },
  {
    code: 'R12',
    name: 'Neumotórax espontáneo',
    severity: 'Crítico',
    shortDescription:
      'Entrada de aire en espacio pleural con colapso pulmonar. Dolor torácico unilateral y disnea súbita.',
  },
  {
    code: 'R13',
    name: 'Tuberculosis pulmonar',
    severity: 'Grave',
    shortDescription:
      'Infección crónica con tos prolongada, sudoración nocturna, pérdida de peso y posible hemoptisis.',
  },
  {
    code: 'R14',
    name: 'Bronquitis aguda',
    severity: 'Leve',
    shortDescription:
      'Inflamación aguda de bronquios, generalmente viral, con tos persistente y escasa afectación general.',
  },
  {
    code: 'R15',
    name: 'Crisis de ansiedad / hiperventilación',
    severity: 'Moderado',
    shortDescription:
      'Disnea subjetiva, taquipnea y sensación de ahogo sin causa orgánica respiratoria clara.',
  },
];
