import { useState } from 'react';
import './Diseases.css';

interface Disease {
  id: number;
  name: string;
  symptoms: string[];
  description: string;
  treatment: string;
}

interface DiseasesProps {
  onNavigate: (page: 'dashboard') => void;
}

function Diseases({ onNavigate }: DiseasesProps) {
  const [diseases] = useState<Disease[]>([
    {
      id: 1,
      name: 'Neumonía Bacteriana',
      symptoms: ['Fiebre alta (≥38°C)', 'Tos productiva', 'Esputo purulento', 'Dificultad respiratoria'],
      description: 'Infección bacteriana de los pulmones que causa inflamación de los alvéolos pulmonares.',
      treatment: 'Consulta médica urgente requerida. Antibioticoterapia empírica (cefalosporinas o macrólidos), radiografía de tórax, hidratación adecuada, reposo absoluto. Hospitalización si hay signos de gravedad.'
    },
    {
      id: 2,
      name: 'COVID-19',
      symptoms: ['Fiebre alta', 'Tos seca', 'Dificultad respiratoria severa', 'Pérdida de olfato', 'Pérdida de gusto'],
      description: 'Enfermedad infecciosa causada por el coronavirus SARS-CoV-2 que afecta principalmente el sistema respiratorio.',
      treatment: 'Aislamiento inmediato por 10-14 días, prueba PCR o antígeno para confirmación, monitoreo de saturación de oxígeno, antipiréticos y analgésicos, hidratación abundante. Contactar a autoridades sanitarias.'
    },
    {
      id: 3,
      name: 'Neumonía Viral',
      symptoms: ['Fiebre alta', 'Tos no productiva', 'Dificultad respiratoria'],
      description: 'Infección viral de los pulmones que causa inflamación del tejido pulmonar.',
      treatment: 'Consulta médica para evaluación, radiografía de tórax si es necesario, tratamiento sintomático (antipiréticos, analgésicos), reposo e hidratación, monitoreo de síntomas. Antibióticos solo si hay sobreinfección bacteriana.'
    },
    {
      id: 4,
      name: 'Influenza',
      symptoms: ['Fiebre alta', 'Tos seca', 'Dolor de cabeza', 'Dolores musculares intensos', 'Fatiga'],
      description: 'Infección viral aguda del sistema respiratorio causada por el virus de la influenza.',
      treatment: 'Antivirales dentro de las primeras 48 horas (oseltamivir), aislamiento por 7 días desde inicio de síntomas, antipiréticos y analgésicos, hidratación abundante, reposo. Vacunación anual preventiva.'
    },
    {
      id: 5,
      name: 'Faringitis Viral',
      symptoms: ['Fiebre alta', 'Dolor de garganta', 'Sin placas en amígdalas'],
      description: 'Inflamación de la faringe causada por virus, generalmente autolimitada.',
      treatment: 'Tratamiento sintomático, analgésicos y antipiréticos, gárgaras con agua tibia y sal, hidratación abundante, reposo. Mejora esperada en 5-7 días.'
    },
    {
      id: 6,
      name: 'Faringitis Bacteriana',
      symptoms: ['Fiebre alta', 'Dolor de garganta', 'Placas en amígdalas'],
      description: 'Inflamación de la faringe causada por bacterias, típicamente estreptococo del grupo A.',
      treatment: 'Antibioticoterapia (penicilina o amoxicilina), analgésicos y antipiréticos, completar el ciclo de antibióticos, hidratación y reposo, gárgaras con solución salina. Evaluación médica si no hay mejoría en 48 horas.'
    },
    {
      id: 7,
      name: 'Epiglotitis',
      symptoms: ['Fiebre alta', 'Dolor de garganta intenso', 'Placas en amígdalas', 'Faringitis grave'],
      description: 'EMERGENCIA MÉDICA. Inflamación severa de la epiglotis que puede obstruir la vía aérea.',
      treatment: 'EMERGENCIA MÉDICA - Hospitalización inmediata. NO examinar la garganta (riesgo de obstrucción), mantener al paciente sentado y tranquilo, asegurar vía aérea, antibióticos intravenosos, corticosteroides.'
    },
    {
      id: 8,
      name: 'Sinusitis Bacteriana',
      symptoms: ['Fiebre alta', 'Congestión nasal', 'Síntomas por más de 10 días'],
      description: 'Inflamación e infección bacteriana de los senos paranasales.',
      treatment: 'Antibióticos si síntomas >10 días, descongestionantes nasales (uso limitado), lavados nasales con solución salina, analgésicos para el dolor, hidratación. Consulta si hay complicaciones (fiebre alta, dolor facial intenso).'
    },
    {
      id: 9,
      name: 'Resfriado Común',
      symptoms: ['Congestión nasal', 'Tos leve', 'Dolor de garganta', 'Fiebre baja o ausente'],
      description: 'Infección viral leve del tracto respiratorio superior, autolimitada.',
      treatment: 'Tratamiento sintomático, antipiréticos si hay fiebre, hidratación abundante, reposo, lavados nasales. No se requieren antibióticos. Mejora esperada en 7-10 días.'
    },
    {
      id: 10,
      name: 'Rinitis Alérgica',
      symptoms: ['Síntomas nasales', 'Picor nasal', 'Picor ocular', 'Estornudos', 'Sin fiebre'],
      description: 'Inflamación de la mucosa nasal causada por reacción alérgica a diversos alérgenos.',
      treatment: 'Antihistamínicos, corticosteroides nasales, evitar alérgenos identificados, lavados nasales con solución salina. Considerar inmunoterapia si es severa. Consulta con alergólogo.'
    },
    {
      id: 11,
      name: 'Crisis Asmática',
      symptoms: ['Sibilancias', 'Dificultad respiratoria', 'Tos', 'Antecedentes de asma'],
      description: 'Exacerbación aguda del asma con broncoespasmo y dificultad respiratoria.',
      treatment: 'Broncodilatadores de acción rápida (salbutamol), corticosteroides sistémicos si es severa, oxígeno suplementario si es necesario. Evaluación médica urgente si no responde al tratamiento. Plan de acción para asma. Seguimiento con neumólogo.'
    },
    {
      id: 12,
      name: 'Tuberculosis',
      symptoms: ['Tos prolongada (2-3 semanas)', 'Pérdida de peso', 'Sudores nocturnos', 'Hemoptisis leve', 'Sin fiebre alta'],
      description: 'Infección bacteriana crónica causada por Mycobacterium tuberculosis que afecta principalmente los pulmones.',
      treatment: 'Consulta médica urgente, pruebas diagnósticas (PPD, radiografía, cultivo de esputo), tratamiento prolongado con múltiples antibióticos, aislamiento hasta descartar contagiosidad, notificación a salud pública, estudio de contactos.'
    },
    {
      id: 13,
      name: 'EPOC Exacerbado',
      symptoms: ['Sibilancias', 'Disnea', 'Tos', 'Antecedente de tabaquismo'],
      description: 'Exacerbación aguda de Enfermedad Pulmonar Obstructiva Crónica.',
      treatment: 'Broncodilatadores de acción corta, corticosteroides sistémicos, antibióticos si hay signos de infección bacteriana, oxígeno suplementario si es necesario, evaluación médica urgente, cesación de tabaquismo.'
    },
    {
      id: 14,
      name: 'Bronquiolitis',
      symptoms: ['Sibilancias', 'Dificultad respiratoria', 'Lactante menor de 2 años'],
      description: 'Infección viral de las vías respiratorias pequeñas (bronquiolos), común en lactantes.',
      treatment: 'Medidas de soporte (hidratación, oxígeno si es necesario), aspiración nasal frecuente, posición semisentada, monitoreo de saturación de oxígeno. Hospitalización si hay dificultad respiratoria severa. Broncodilatadores solo en casos seleccionados.'
    },
    {
      id: 15,
      name: 'Bronquitis Aguda',
      symptoms: ['Tos persistente', 'Dificultad respiratoria leve', 'Sin fiebre alta'],
      description: 'Inflamación de los bronquios, generalmente de origen viral.',
      treatment: 'Tratamiento sintomático, antitusígenos si tos muy molesta, broncodilatadores si hay sibilancias, hidratación abundante, reposo. Antibióticos solo si hay sospecha de infección bacteriana. Mejora esperada en 2-3 semanas.'
    },
    {
      id: 16,
      name: 'Embolia Pulmonar',
      symptoms: ['Disnea súbita', 'Dolor pleurítico', 'Riesgo tromboembólico'],
      description: 'EMERGENCIA MÉDICA. Obstrucción de una arteria pulmonar por un trombo.',
      treatment: 'EMERGENCIA MÉDICA - Hospitalización inmediata. Anticoagulación urgente, oxígeno suplementario, angio-TC pulmonar para confirmar diagnóstico, monitoreo cardiovascular. Trombólisis si hay inestabilidad hemodinámica.'
    },
    {
      id: 17,
      name: 'Neumotórax',
      symptoms: ['Disnea súbita', 'Dolor torácico unilateral', 'Silencio auscultatorio'],
      description: 'EMERGENCIA MÉDICA. Presencia de aire en la cavidad pleural que causa colapso pulmonar.',
      treatment: 'EMERGENCIA MÉDICA - Evaluación inmediata. Radiografía de tórax, drenaje pleural si es grande o sintomático, oxígeno suplementario. Observación si es pequeño y asintomático. Evitar vuelos y buceo hasta resolución completa.'
    },
    {
      id: 18,
      name: 'Edema Agudo de Pulmón',
      symptoms: ['Disnea severa', 'Esputo rosado', 'Antecedentes de insuficiencia cardíaca'],
      description: 'EMERGENCIA MÉDICA. Acumulación de líquido en los alvéolos pulmonares por insuficiencia cardíaca.',
      treatment: 'EMERGENCIA MÉDICA - Atención inmediata. Oxígeno suplementario o ventilación no invasiva, diuréticos intravenosos (furosemida), nitroglicerina si presión arterial lo permite, posición semisentada, tratamiento de causa subyacente.'
    },
    {
      id: 19,
      name: 'Hiperventilación por Ansiedad',
      symptoms: ['Disnea', 'Crisis de ansiedad', 'Hiperventilación', 'Sin causa orgánica'],
      description: 'Respiración rápida y profunda asociada a trastornos de ansiedad.',
      treatment: 'Tranquilizar al paciente, técnicas de respiración lenta y controlada, tratamiento de trastorno de ansiedad subyacente, psicoterapia (terapia cognitivo-conductual), ansiolíticos si es necesario. Descartar causas orgánicas.'
    },
  ]);

  const [selectedDisease, setSelectedDisease] = useState<Disease | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredDiseases = diseases.filter(disease =>
    disease.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    disease.symptoms.some(symptom =>
      symptom.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  return (
    <div className="diseases-container">
      <header className="diseases-header">
        <h1>Base de Conocimientos - Enfermedades</h1>
        <button onClick={() => onNavigate('dashboard')} className="back-btn">
          ← Volver
        </button>
      </header>

      <main className="diseases-main">
        <div className="search-section">
          <input
            type="text"
            placeholder="Buscar por enfermedad o síntoma..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="diseases-content">
          <div className="diseases-list">
            <h2>Enfermedades ({filteredDiseases.length})</h2>
            {filteredDiseases.map(disease => (
              <div
                key={disease.id}
                className={`disease-item ${selectedDisease?.id === disease.id ? 'active' : ''}`}
                onClick={() => setSelectedDisease(disease)}
              >
                <h3>{disease.name}</h3>
                <p className="symptom-count">
                  {disease.symptoms.length} síntomas asociados
                </p>
              </div>
            ))}
          </div>

          <div className="disease-details">
            {selectedDisease ? (
              <>
                <h2>{selectedDisease.name}</h2>

                <div className="detail-section">
                  <h3>Descripción</h3>
                  <p>{selectedDisease.description}</p>
                </div>

                <div className="detail-section">
                  <h3>Síntomas</h3>
                  <div className="symptoms-list">
                    {selectedDisease.symptoms.map((symptom, index) => (
                      <span key={index} className="symptom-tag">
                        {symptom}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="detail-section">
                  <h3>Tratamiento</h3>
                  <p>{selectedDisease.treatment}</p>
                </div>

                <div className="detail-warning">
                  <strong>⚠️ Advertencia:</strong> Esta información es solo de referencia.
                  Siempre consulte a un profesional médico para un diagnóstico y tratamiento adecuado.
                </div>
              </>
            ) : (
              <div className="no-selection">
                <p>Seleccione una enfermedad para ver los detalles</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default Diseases;
