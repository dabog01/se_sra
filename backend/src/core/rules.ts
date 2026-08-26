import type { Facts, Rule } from '../domain/expertSystem';

// Helper: fiebre (>= 38 °C)
const fiebre = (f: Facts) => (f.fiebreAlta ?? -Infinity) >= 38;

export const rules: Rule[] = [
  // R01 — Resfriado común (Rinofaringitis viral)
  {
    id: 'R01',
    name: 'Resfriado común (Rinofaringitis viral)',
    priority: 3,
    matches: (f) =>
      // Fiebre + NO tos + NO dolor garganta intenso + (congestión <=10d O sin congestión)
      (fiebre(f) && f.tos === false && f.dolorGargantaIntenso === false &&
        (
          (f.congestionODolorFacial === true && f.diasSintomasMayor10 === false) ||
          (f.congestionODolorFacial === false)
        )
      ) ||
      // Fiebre + tos NO productiva + sin disnea marcada + (no mialgias intensas O mialgias sin cefalea)
      (fiebre(f) && f.tos === true && f.tosProductiva === false && f.disneaMarcada === false &&
        (
          f.mialgiasIntensas === false ||
          (f.mialgiasIntensas === true && f.cefalea === false)
        )
      ) ||
      // Afebril + síntomas nasales + sin prurito (descarta alergia)
      (!fiebre(f) && f.sintomasNasales === true && f.pruritoNasal === false && f.pruritoOcular === false),
    conclusion: 'Resfriado común (Rinofaringitis viral)',
    recommendations: ['Hidratación', 'Analgésicos/antitérmicos', 'Reposo', 'Evitar antibióticos'],
  },

  // R02 — Influenza (Gripe estacional)
  {
    id: 'R02',
    name: 'Influenza (Gripe estacional)',
    priority: 2,
    matches: (f) =>
      fiebre(f) && f.tos === true && f.tosProductiva === false &&
      f.disneaMarcada === false && f.mialgiasIntensas === true && f.cefalea === true,
    conclusion: 'Influenza (Gripe estacional)',
    recommendations: ['Aislamiento respiratorio', 'Valorar antiviral si criterios', 'Manejo sintomático'],
  },

  // R03 — COVID-19 (SARS-CoV-2)
  {
    id: 'R03',
    name: 'COVID-19 (SARS-CoV-2)',
    priority: 2,
    matches: (f) =>
      fiebre(f) && f.tos === true && f.tosProductiva === false &&
      (f.perdidaOlfato === true || f.perdidaGusto === true || f.contactoCOVID === true),
    conclusion: 'COVID-19 (SARS-CoV-2)',
    recommendations: ['Prueba diagnóstica', 'Aislamiento', 'Soporte clínico'],
  },

  // R04 — Faringitis viral
  // (Corregido: se elimina la contradicción de pedir Tos=false y luego Tos=true en la misma conjunción)
  {
    id: 'R04',
    name: 'Faringitis viral',
    priority: 3,
    matches: (f) =>
      fiebre(f) &&
      f.tos === false &&
      f.dolorGargantaIntenso === true &&
      (
        // Sin placas
        f.placasAmigdalares === false ||
        // Con placas, pero NO cumple combo difteria (membrana + estridor + noVacunado)
        (f.placasAmigdalares === true && !(f.membranaGris === true && f.estridor === true && f.noVacunadoDTP === true))
      ),
    conclusion: 'Faringitis viral',
    recommendations: ['AINEs/analgésicos', 'Líquidos tibios', 'Gárgaras', 'Evitar antibióticos'],
  },

  // R05 — Faringitis bacteriana (Amigdalitis estreptocócica)
  {
    id: 'R05',
    name: 'Faringitis bacteriana (Amigdalitis estreptocócica)',
    priority: 2,
    matches: (f) =>
      fiebre(f) && f.tos === false && f.dolorGargantaIntenso === true &&
      f.placasAmigdalares === true,
    conclusion: 'Faringitis bacteriana (Amigdalitis estreptocócica)',
    recommendations: ['Prueba rápida/Centor', 'Antibiótico si confirma', 'Analgésicos'],
  },

  // R06 — Laringitis viral
  {
    id: 'R06',
    name: 'Laringitis viral',
    priority: 3,
    matches: (f) =>
      f.disnea !== true && f.sibilancias !== true &&
      (f.vozRonca === true || f.afonia === true) &&
      f.tosSecaLeve === true &&
      f.estridor !== true,
    conclusion: 'Laringitis viral',
    recommendations: ['Reposo vocal', 'Humidificación', 'Analgésicos suaves'],
  },

  // R07 — Sinusitis bacteriana aguda
  {
    id: 'R07',
    name: 'Sinusitis bacteriana aguda',
    priority: 2,
    matches: (f) =>
      fiebre(f) && f.tos === false && f.dolorGargantaIntenso === false &&
      f.congestionODolorFacial === true && f.diasSintomasMayor10 === true,
    conclusion: 'Sinusitis bacteriana aguda',
    recommendations: ['Lavado nasal', 'Antibiótico si criterios', 'Analgesia'],
  },

  // R08 — Rinitis alérgica
  {
    id: 'R08',
    name: 'Rinitis alérgica',
    priority: 4,
    matches: (f) =>
      !fiebre(f) && f.sintomasNasales === true &&
      (f.pruritoNasal === true || f.pruritoOcular === true),
    conclusion: 'Rinitis alérgica',
    recommendations: ['Antihistamínico', 'Esteroide nasal', 'Evitación de alérgenos'],
  },

  // R09 — Crisis asmática
  {
    id: 'R09',
    name: 'Crisis asmática (Exacerbación)',
    priority: 2,
    matches: (f) =>
      !fiebre(f) && f.disnea !== true && f.sibilancias === true && f.antecedenteAsma === true,
    conclusion: 'Crisis asmática (Exacerbación)',
    recommendations: ['SABA', 'Corticoide sistémico según gravedad', 'Evaluar respuesta'],
  },

  // R10 — Exacerbación de EPOC
  {
    id: 'R10',
    name: 'Exacerbación de EPOC',
    priority: 2,
    matches: (f) =>
      !fiebre(f) && f.disnea !== true && f.sibilancias === true &&
      f.antecedenteAsma === false && f.fumadorCronico === true && f.incrementoEsputo === true,
    conclusion: 'Exacerbación de EPOC',
    recommendations: ['Broncodilatadores', 'Corticoide sistémico', 'Abx si purulencia/aumento esputo'],
  },

  // R11 — Neumonía bacteriana (típica)
  {
    id: 'R11',
    name: 'Neumonía bacteriana (típica)',
    priority: 1,
    matches: (f) =>
      fiebre(f) && f.tos === true && f.tosProductiva === true && f.tosConEsputoPurulento === true,
    conclusion: 'Neumonía bacteriana (típica)',
    recommendations: ['Antibiótico empírico', 'Rx tórax', 'Estratificar severidad (CURB-65)'],
  },

  // R12 — Neumonía viral (atípica)
  {
    id: 'R12',
    name: 'Neumonía viral (atípica)',
    priority: 2,
    matches: (f) =>
      fiebre(f) && f.tos === true && (
        // productiva, no purulenta, con disnea marcada
        (f.tosProductiva === true && f.tosConEsputoPurulento === false && f.disneaMarcada === true) ||
        // no productiva, sin marcadores COVID, y (disnea marcada sin criterios R25) o (sin disnea marcada y sin combo gripal completo)
        (f.tosProductiva === false &&
          !(f.perdidaOlfato === true || f.perdidaGusto === true || f.contactoCOVID === true) &&
          (
            (f.disneaMarcada === true && !(f.progresionRapidaIRA === true && (f.viajeRiesgo === true || f.contactoEpidemiologico === true))) ||
            (f.disneaMarcada === false && !(f.mialgiasIntensas === true && f.cefalea === true))
          )
        )
      ),
    conclusion: 'Neumonía viral (atípica)',
    recommendations: ['Soporte clínico', 'Monitorizar SatO₂', 'Reevaluación clínica'],
  },

  // R13 — Bronquitis aguda
  {
    id: 'R13',
    name: 'Bronquitis aguda',
    priority: 3,
    matches: (f) =>
      // fiebre + tos productiva sin purulencia y sin disnea marcada
      (fiebre(f) && f.tos === true && f.tosProductiva === true && f.tosConEsputoPurulento === false && f.disneaMarcada === false) ||
      // afebril disnea aguda pero sin TEP/Neumotórax/Edema/Hiperventilación
      (!fiebre(f) && f.disnea === true &&
        !(f.dolorPleuritico === true || f.riesgoTromboembolico === true) &&
        !(f.dolorToracicoUnilateral === true && f.silencioAuscultatorio === true) &&
        !(f.antecedenteIC === true && f.esputoRosadoEspumoso === true) &&
        !(f.ansiedadOPanico === true && f.hiperventilacion === true)
      ) ||
      // afebril sin disnea aguda: sin sibilancias ni laringitis ni coqueluche ni aspiración ni TB
      (!fiebre(f) && f.disnea !== true && f.sibilancias !== true &&
        !((f.vozRonca === true || f.afonia === true) && f.tosSecaLeve === true) &&
        !(f.tosParoxistica === true && (f.whoop === true || f.vomitoPostTusigeno === true || f.vacunacionIncompleta === true)) &&
        !(f.inicioBruscoTrasAtragantarse === true) &&
        !(f.tosSemanas2a3oMas === true && (f.sudoracionNocturna === true || f.perdidaDePeso === true || f.hemoptisisLeve === true))
      ) ||
      // afebril con sibilancias pero no asma ni EPOC
      (!fiebre(f) && f.disnea !== true && f.sibilancias === true &&
        !(f.antecedenteAsma === true) &&
        !(f.fumadorCronico === true && f.incrementoEsputo === true)
      ),
    conclusion: 'Bronquitis aguda',
    recommendations: ['Tratamiento sintomático', 'Evitar antibióticos', 'Educación de signos de alarma'],
  },

  // R14 — Bronquiolitis (lactante)
  {
    id: 'R14',
    name: 'Bronquiolitis (lactante)',
    priority: 2,
    matches: (f) =>
      !fiebre(f) && f.disnea !== true && f.sibilancias === true && f.antecedenteAsma === false &&
      f.fumadorCronico === true && f.incrementoEsputo === false &&
      f.edadMenor2Anhos === true && f.sibilanciasDifusas === true,
    conclusion: 'Bronquiolitis (lactante)',
    recommendations: ['Soporte', 'Vigilancia', 'Monitorizar oxigenación'],
  },

  // R15 — Tos ferina (Coqueluche) — score binario ≥3
  {
    id: 'R15',
    name: 'Tos ferina (Coqueluche)',
    priority: 2,
    matches: (f) =>
      f.tosParoxistica === true && (f.whoop === true || f.vomitoPostTusigeno === true || f.vacunacionIncompleta === true),
    conclusion: 'Tos ferina (Coqueluche)',
    recommendations: ['Macrólido', 'Aislamiento', 'Profilaxis de contactos'],
  },

  // R16 — Tuberculosis pulmonar activa
  {
    id: 'R16',
    name: 'Tuberculosis pulmonar activa',
    priority: 2,
    matches: (f) =>
      f.tosSemanas2a3oMas === true && (f.sudoracionNocturna === true || f.perdidaDePeso === true || f.hemoptisisLeve === true),
    conclusion: 'Tuberculosis pulmonar activa',
    recommendations: ['Baciloscopía/PCR', 'Imagen', 'Notificación y seguimiento'],
  },

  // R17 — Embolia pulmonar (TEP)
  {
    id: 'R17',
    name: 'Embolia pulmonar (TEP)',
    priority: 1,
    matches: (f) =>
      !fiebre(f) && f.disnea === true && (f.dolorPleuritico === true || f.riesgoTromboembolico === true),
    conclusion: 'Embolia pulmonar (TEP)',
    recommendations: ['Scores (Wells/Ginebra)', 'Angio-TC', 'Anticoagulación si procede'],
  },

  // R18 — Neumotórax
  {
    id: 'R18',
    name: 'Neumotórax',
    priority: 1,
    matches: (f) =>
      !fiebre(f) && f.disnea === true && f.dolorToracicoUnilateral === true && f.silencioAuscultatorio === true,
    conclusion: 'Neumotórax',
    recommendations: ['Rx/eco', 'Descompresión si tensión', 'Drenaje'],
  },

  // R19 — Edema agudo de pulmón cardiogénico
  {
    id: 'R19',
    name: 'Edema agudo de pulmón cardiogénico',
    priority: 1,
    matches: (f) =>
      !fiebre(f) && f.disnea === true && f.antecedenteIC === true && f.esputoRosadoEspumoso === true,
    conclusion: 'Edema agudo de pulmón cardiogénico',
    recommendations: ['Oxígeno', 'Diurético', 'Vasodilatador', 'Valorar UCI'],
  },

  // R20 — Difteria respiratoria
  // (Corregido: ya no heredamos la condición "Tos=false" que chocaba con exigir membrana/estridor/noVacunado)
  {
    id: 'R20',
    name: 'Difteria respiratoria',
    priority: 1,
    matches: (f) =>
      fiebre(f) &&
      f.dolorGargantaIntenso === true &&
      f.placasAmigdalares === true &&
      f.membranaGris === true &&
      f.estridor === true &&
      f.noVacunadoDTP === true,
    conclusion: 'Difteria respiratoria',
    recommendations: ['Antitoxina', 'Antibiótico', 'Aislamiento y notificación'],
  },

  // R21 — Epiglotitis aguda
  // (Corregido: no heredamos "Tos=false")
  {
    id: 'R21',
    name: 'Epiglotitis aguda',
    priority: 1,
    matches: (f) =>
      fiebre(f) &&
      f.dolorGargantaIntenso === true &&
      f.placasAmigdalares === true &&
      f.babeo === true &&
      f.dificultadDeGlutir === true,
    conclusion: 'Epiglotitis aguda',
    recommendations: ['Asegurar vía aérea', 'Antibiótico IV', 'Evitar instrumentación faríngea'],
  },

  // R22 — Laringotraqueítis (Crup)
  {
    id: 'R22',
    name: 'Laringotraqueítis (Crup)',
    priority: 2,
    matches: (f) =>
      !fiebre(f) && f.disnea !== true && f.sibilancias === true && f.antecedenteAsma === false &&
      f.fumadorCronico === true && f.incrementoEsputo === false &&
      f.edadMeses6a36 === true && f.tosPerruna === true,
    conclusion: 'Laringotraqueítis (Crup)',
    recommendations: ['Corticoide (dexa)', 'Adrenalina nebulizada si estridor', 'Observación'],
  },

  // R23 — Aspiración de cuerpo extraño
  {
    id: 'R23',
    name: 'Aspiración de cuerpo extraño',
    priority: 1,
    matches: (f) => f.inicioBruscoTrasAtragantarse === true,
    conclusion: 'Aspiración de cuerpo extraño',
    recommendations: ['Desobstrucción urgente', 'Broncoscopía diagnóstica/terapéutica'],
  },

  // R24 — Síndrome de hiperventilación por ansiedad
  {
    id: 'R24',
    name: 'Síndrome de hiperventilación por ansiedad',
    priority: 3,
    matches: (f) =>
      !fiebre(f) && f.disnea === true &&
      !(f.dolorPleuritico === true || f.riesgoTromboembolico === true) &&
      !(f.dolorToracicoUnilateral === true && f.silencioAuscultatorio === true) &&
      !(f.antecedenteIC === true && f.esputoRosadoEspumoso === true) &&
      (f.ansiedadOPanico === true && f.hiperventilacion === true),
    conclusion: 'Síndrome de hiperventilación por ansiedad',
    recommendations: ['Contención/psicoeducación', 'Respiración guiada', 'Descartar causas orgánicas'],
  },

  // R25 — Síndrome Respiratorio Agudo Severo (emergente)
  {
    id: 'R25',
    name: 'Síndrome Respiratorio Agudo Severo (emergente)',
    priority: 1,
    matches: (f) =>
      fiebre(f) && f.tos === true && f.tosProductiva === false &&
      !(f.perdidaOlfato === true || f.perdidaGusto === true || f.contactoCOVID === true) &&
      f.disneaMarcada === true && f.progresionRapidaIRA === true &&
      (f.viajeRiesgo === true || f.contactoEpidemiologico === true),
    conclusion: 'Síndrome Respiratorio Agudo Severo (emergente)',
    recommendations: ['Aislamiento', 'Soporte intensivo', 'Aviso epidemiológico'],
  },
];