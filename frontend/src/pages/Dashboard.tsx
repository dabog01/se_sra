import './Dashboard.css';
import type { User } from '../types/user';
import { DISEASE_SUMMARY, type Severity } from '../data/diseases';

interface DashboardProps {
  currentUser: User | null;
  onLogout: () => void;
  onNavigate: (dest: 'diagnosis' | 'history') => void;
}

export default function Dashboard({
  currentUser,
  onLogout,
  onNavigate,
}: DashboardProps) {
  const name = currentUser?.fullName || currentUser?.username || 'Usuario';

  const totalDiseases = DISEASE_SUMMARY.length;

  const severityOrder: Severity[] = ['Crítico', 'Grave', 'Moderado', 'Leve'];

  const severityCount = DISEASE_SUMMARY.reduce(
    (acc, d) => {
      acc[d.severity] = (acc[d.severity] ?? 0) + 1;
      return acc;
    },
    {} as Record<Severity, number>
  );

  const topBySeverity = severityOrder.flatMap((s) =>
    DISEASE_SUMMARY.filter((d) => d.severity === s).slice(0, 2)
  );

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="dashboard-title">
          <h1>SE-SRA · Panel principal</h1>
          <p>
            Bienvenido, <span className="highlight-name">{name}</span>. Gestiona tus diagnósticos
            y revisa de un vistazo la información general de las enfermedades del sistema.
          </p>
        </div>
        <button className="logout-btn" onClick={onLogout}>
          Cerrar sesión
        </button>
      </header>

      <main className="dashboard-main">
        {/* Columna izquierda: flujo de trabajo */}
        <section className="dashboard-card">
          <h2>Flujo de diagnóstico</h2>
          <p className="card-description">
            Inicia un nuevo proceso guiado de valoración respiratoria o revisa el historial de
            consultas previas.
          </p>

          <div className="actions-grid">
            <button
              className="primary-action-btn"
              onClick={() => onNavigate('diagnosis')}
            >
              Iniciar diagnóstico guiado
            </button>
            <button
              className="secondary-action-btn"
              onClick={() => onNavigate('history')}
            >
              Ver historial de diagnósticos
            </button>
          </div>

          <div className="helper-box">
            <h3>¿Cómo funciona?</h3>
            <p>
              El sistema realiza preguntas paso a paso siguiendo un árbol de decisión clínico y
              propone los tres diagnósticos más probables en función de las respuestas
              registradas.
            </p>
          </div>
        </section>

        {/* Columna derecha: información general de enfermedades */}
        <section className="dashboard-card">
          <h2>Información general de enfermedades</h2>
          <p className="card-description">
            Resumen de las entidades diagnósticas contempladas en el sistema experto SE-SRA.
          </p>

          <div className="disease-stats">
            <div className="stat-item">
              <span className="stat-label">Total registradas</span>
              <span className="stat-value">{totalDiseases}</span>
            </div>
            {severityOrder.map((sev) => (
              <div className="stat-item" key={sev}>
                <span className="stat-label">{sev}</span>
                <span className="stat-badge stat-badge--severity">
                  {severityCount[sev] ?? 0}
                </span>
              </div>
            ))}
          </div>

          <div className="disease-list-header">
            <span>Diagnósticos relevantes</span>
            <span className="disease-list-subtitle">
              Principales entidades por nivel de severidad
            </span>
          </div>

          <ul className="disease-summary-list">
            {topBySeverity.map((d) => (
              <li key={d.code} className="disease-summary-item">
                <div className="disease-summary-main">
                  <span className="disease-code">{d.code}</span>
                  <span className="disease-name">{d.name}</span>
                </div>
                <div className="disease-summary-meta">
                  <span className={`severity-pill severity-pill--${d.severity}`}>
                    {d.severity}
                  </span>
                  <p className="disease-description">{d.shortDescription}</p>
                </div>
              </li>
            ))}
          </ul>

          <p className="small-note">
            Nota: Esta sección ofrece una vista general. El diagnóstico definitivo debe ser
            confirmado y contextualizado por personal de salud.
          </p>
        </section>
      </main>
    </div>
  );
}
