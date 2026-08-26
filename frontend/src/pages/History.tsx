// src/pages/History.tsx
import { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import type { ConsultationHistoryItem } from '../types/expertSystem';

interface HistoryPageProps {
  token: string | null;
  onBack: () => void;
  onOpenDetail: (id: number) => void;
}

export default function HistoryPage({
  token,
  onBack,
  onOpenDetail,
}: HistoryPageProps) {
  const [items, setItems] = useState<ConsultationHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await apiFetch<ConsultationHistoryItem[]>(
          '/api/diagnosis/history',
          {},
          token
        );
        setItems(data);
      } catch (err) {
        console.error(err);
        setError(
          err instanceof Error
            ? err.message
            : 'Error cargando historial'
        );
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [token]);

  return (
    <div
      style={{
        minHeight: '100vh',
        padding: '1.5rem',
        background: '#f3f4f6',
      }}
    >
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1rem',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.4rem', marginBottom: 4 }}>
            Historial de diagnósticos
          </h1>
          <p style={{ color: '#4b5563' }}>
            Consultas realizadas por el usuario autenticado.
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          style={{
            padding: '0.4rem 0.9rem',
            borderRadius: 999,
            border: '1px solid #e5e7eb',
            background: 'white',
            cursor: 'pointer',
          }}
        >
          Volver al panel
        </button>
      </header>

      <div
        style={{
          background: 'white',
          borderRadius: 16,
          padding: '1rem',
          boxShadow: '0 10px 25px rgba(15,23,42,0.06)',
        }}
      >
        {loading && <p>Cargando historial...</p>}
        {error && (
          <p style={{ color: '#b91c1c', marginBottom: '0.5rem' }}>
            {error}
          </p>
        )}

        {!loading && !error && items.length === 0 && (
          <p style={{ color: '#6b7280' }}>
            No hay consultas registradas todavía.
          </p>
        )}

        {items.length > 0 && (
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '0.9rem',
            }}
          >
            <thead>
              <tr>
                <th
                  style={{
                    textAlign: 'left',
                    paddingBottom: 6,
                    borderBottom: '1px solid #e5e7eb',
                  }}
                >
                  Fecha
                </th>
                <th
                  style={{
                    textAlign: 'left',
                    paddingBottom: 6,
                    borderBottom: '1px solid #e5e7eb',
                  }}
                >
                  Diagnóstico principal
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    paddingBottom: 6,
                    borderBottom: '1px solid #e5e7eb',
                  }}
                >
                  Probabilidad
                </th>
                <th
                  style={{
                    textAlign: 'center',
                    paddingBottom: 6,
                    borderBottom: '1px solid #e5e7eb',
                  }}
                >
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const date = new Date(item.createdAt);
                return (
                  <tr key={item.consultationId}>
                    <td style={{ padding: '6px 0' }}>
                      {isNaN(date.getTime())
                        ? item.createdAt
                        : date.toLocaleString()}
                    </td>
                    <td style={{ padding: '6px 0' }}>
                      {item.primaryDiseaseName ?? '—'}
                    </td>
                    <td
                      style={{
                        padding: '6px 0',
                        textAlign: 'right',
                      }}
                    >
                      {item.primaryProbability != null
                        ? `${item.primaryProbability.toFixed(1)}%`
                        : '—'}
                    </td>
                    <td
                      style={{
                        padding: '6px 0',
                        textAlign: 'center',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          onOpenDetail(item.consultationId)
                        }
                        style={{
                          padding: '0.25rem 0.7rem',
                          borderRadius: 999,
                          border: 'none',
                          background: '#2563eb',
                          color: 'white',
                          cursor: 'pointer',
                          fontSize: '0.8rem',
                        }}
                      >
                        Ver detalle
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
