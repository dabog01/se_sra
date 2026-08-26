export interface Facts {
    // Temperatura (en °C). "fiebre" si fiebreAlta >= 38.0
    fiebreAlta: number | null;

    // Laringe (disfonía)
    vozRonca: boolean | null;
    afonia: boolean | null;
    tosSecaLeve: boolean | null;

    // Tos & esputo
    tos: boolean | null;
    tosProductiva: boolean | null;
    tosConEsputoPurulento: boolean | null;

    // Disnea
    disnea: boolean | null;
    disneaMarcada: boolean | null;

    // COVID (anosmia/ageusia/contacto)
    perdidaOlfato: boolean | null;
    perdidaGusto: boolean | null;
    contactoCOVID: boolean | null;

    // Síndrome gripal
    mialgiasIntensas: boolean | null;
    cefalea: boolean | null;

    // Garganta
    dolorGargantaIntenso: boolean | null;
    placasAmigdalas: boolean | null;
    babeo: boolean | null;
    dificultadDeGlutir: boolean | null;

    // Difteria
    membranaGris: boolean | null;
    estridor: boolean | null;
    noVacunadoDTP: boolean | null;

    // Nariz/Senos
    sintomasNasales: boolean | null;
    pruritoNasal: boolean | null;
    pruritoOcular: boolean | null;
    congestionODolorFacial: boolean | null;
    diasSintomasMayor10: boolean | null;

    // Agudos críticos
    dolorPleuritico: boolean | null;
    riesgoTromboembolico: boolean | null;
    dolorToracicoUnilateral: boolean | null;
    silencioAuscultatorio: boolean | null;
    antecedenteIC: boolean | null;
    esputoRosadoEspumoso: boolean | null;

    // Ansiedad
    ansiedadOPanico: boolean | null;
    hiperventilacion: boolean | null;

    // Sibilancias/EPOC/Asma
    sibilancias: boolean | null;
    antecedenteAsma: boolean | null;
    fumadorCronico: boolean | null;
    incrementoEsputo: boolean | null;

    // Pediatría / crup / bronquiolitis
    edadMenor2Anhos: boolean | null;
    sibilanciasDifusas: boolean | null;
    edadMeses6a36: boolean | null;
    tosPerruna: boolean | null;

    // Coqueluche
    tosParoxistica: boolean | null;
    whoop: boolean | null;
    vomitoPostTusigeno: boolean | null;
    vacunacionIncompleta: boolean | null;

    // Aspiración
    inicioBruscoTrasAtragantarse: boolean | null;

    // Tuberculosis
    tosSemanas2a3oMas: boolean | null;
    sudoracionNocturna: boolean | null;
    perdidaDePeso: boolean | null;
    hemoptisisLeve: boolean | null;

    // Emergente (SRAS/MERS/otro)
    progresionRapidaIRA: boolean | null;
    viajeRiesgo: boolean | null;
    contactoEpidemiologico: boolean | null;
}


export function initializeFacts(): Facts {
  return {
    fiebreAlta: null,
      // Laringe (disfonía)
    vozRonca: null,
    afonia: null,
    tosSecaLeve: null,

    tos: null,
    tosProductiva: null,
    tosConEsputoPurulento: null,

    disnea: null,
    disneaMarcada: null,

    perdidaOlfato: null,
    perdidaGusto: null,
    contactoCOVID: null,

    mialgiasIntensas: null,
    cefalea: null,

    dolorGargantaIntenso: null,
    placasAmigdalas: null,
    babeo: null,
    dificultadDeGlutir: null,

    membranaGris: null,
    estridor: null,
    noVacunadoDTP: null,

    sintomasNasales: null,
    pruritoNasal: null,
    pruritoOcular: null,
    congestionODolorFacial: null,
    diasSintomasMayor10: null,

    dolorPleuritico: null,
    riesgoTromboembolico: null,
    dolorToracicoUnilateral: null,
    silencioAuscultatorio: null,
    antecedenteIC: null,
    esputoRosadoEspumoso: null,

    ansiedadOPanico: null,
    hiperventilacion: null,

    sibilancias: null,
    antecedenteAsma: null,
    fumadorCronico: null,
    incrementoEsputo: null,

    edadMenor2Anhos: null,
    sibilanciasDifusas: null,
    edadMeses6a36: null,
    tosPerruna: null,

    tosParoxistica: null,
    whoop: null,
    vomitoPostTusigeno: null,
    vacunacionIncompleta: null,

    inicioBruscoTrasAtragantarse: null,

    tosSemanas2a3oMas: null,
    sudoracionNocturna: null,
    perdidaDePeso: null,
    hemoptisisLeve: null,

    progresionRapidaIRA: null,
    viajeRiesgo: null,
    contactoEpidemiologico: null,
  };
}

export interface DiagnosisOption {
    diseaseCode: string;
    diseaseName: string;
    probability: number;
    ruleCode: string;
    recommendations: string[];
    priority: number;
}

export interface DiagnosisApiResponse {
    consultationId: number;
    options: DiagnosisOption[];
}

export interface ConsultationHistoryItem {
    consultationId: number;
    createdAt: string; // ISO string
    primaryDiseaseCode: string | null;
    primaryDiseaseName: string | null;
    primaryProbability: number | null;
}

export interface ConsultationDetail {
    consultationId: number;
    userId: number;
    createdAt: string;
    options: DiagnosisOption[];
    facts: Facts;
}
