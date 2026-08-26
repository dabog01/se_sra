// src/pages/HistoryDetail.tsx
import { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import type {
    ConsultationDetail,
    DiagnosisOption,
    Facts,
} from '../types/expertSystem';

interface HistoryDetailPageProps {
    token: string | null;
    consultationId: number | null;
    onBack: () => void;
}

function prettyLabel(key: string): string {
    return key
        .replace(/Anhos/g, 'Años')
        .replace(/IRA/g, 'IRA')
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, (c) => c.toUpperCase());
}

export default function HistoryDetailPage({
    token,
    consultationId,
    onBack,
}: HistoryDetailPageProps) {
    const [detail, setDetail] = useState<ConsultationDetail | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!token || !consultationId) return;

        const load = async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await apiFetch<ConsultationDetail>(
                    `/api/diagnosis/history/${consultationId}`,
                    {},
                    token
                );
                setDetail(data);
            } catch (err) {
                console.error(err);
                setError(
                    err instanceof Error
                        ? err.message
                        : 'Error cargando detalle'
                );
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [token, consultationId]);

    const options: DiagnosisOption[] = detail?.options ?? [];
    const facts: Facts | undefined = detail?.facts;

    const nonNullFacts: [string, boolean | number | null][] = facts
        ? (Object.entries(facts) as [string, boolean | number | null][])
            .filter(([, v]) => v !== null)
            .sort(([a], [b]) => a.localeCompare(b))
        : [];

    const createdAt = detail ? new Date(detail.createdAt) : null;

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
                        Detalle de consulta
                    </h1>
                    {detail && (
                        <p style={{ color: '#4b5563', fontSize: '0.9rem' }}>
                            Consulta #{detail.consultationId} ·{' '}
                            {isNaN(createdAt!.getTime())
                                ? detail.createdAt
                                : createdAt!.toLocaleString()}
                        </p>
                    )}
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
                    Volver al historial
                </button>
            </header>

            <div
                style={{
                    display: 'grid',
                    gap: '1rem',
                    gridTemplateColumns: 'minmax(0, 1.3fr) minmax(0, 1.7fr)',
                    alignItems: 'flex-start',
                }}
            >
                <div
                    style={{
                        background: 'white',
                        borderRadius: 16,
                        padding: '1rem',
                        boxShadow: '0 10px 25px rgba(15,23,42,0.06)',
                    }}
                >
                    {loading && <p>Cargando detalle...</p>}
                    {error && (
                        <p style={{ color: '#b91c1c', marginBottom: '0.5rem' }}>
                            {error}
                        </p>
                    )}

                    {!loading && !error && !detail && (
                        <p style={{ color: '#6b7280' }}>
                            No se encontró la consulta.
                        </p>
                    )}

                    {detail && options.length > 0 && (
                        <>
                            <h2 style={{ marginBottom: '0.5rem' }}>Diagnósticos</h2>
                            <ul
                                style={{
                                    listStyle: 'none',
                                    padding: 0,
                                    margin: 0,
                                    display: 'grid',
                                    gap: '0.5rem',
                                }}
                            >
                                {options.map((opt, index) => (
                                    <li
                                        key={opt.ruleCode + index}
                                        style={{
                                            padding: '0.7rem 0.8rem',
                                            borderRadius: 12,
                                            background:
                                                index === 0 ? '#eff6ff' : '#f9fafb',
                                            border:
                                                index === 0
                                                    ? '1px solid #bfdbfe'
                                                    : '1px solid #e5e7eb',
                                        }}
                                    >
                                        <div
                                            style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                marginBottom: 2,
                                            }}
                                        >
                                            <strong>{opt.diseaseName}</strong>
                                            <span
                                                style={{
                                                    fontSize: '0.85rem',
                                                    color: '#374151',
                                                }}
                                            >
                                                {opt.probability.toFixed(1)}%
                                            </span>
                                        </div>
                                        {opt.recommendations?.length > 0 && (
                                            <ul
                                                style={{
                                                    margin: 0,
                                                    paddingLeft: '1.1rem',
                                                    fontSize: '0.85rem',
                                                    color: '#374151',
                                                }}
                                            >
                                                {opt.recommendations.map((rec) => (
                                                    <li key={rec}>{rec}</li>
                                                ))}
                                            </ul>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                </div>

                <div
                    style={{
                        background: 'white',
                        borderRadius: 16,
                        padding: '1rem',
                        boxShadow: '0 10px 25px rgba(15,23,42,0.06)',
                    }}
                >
                    <h2 style={{ marginBottom: '0.5rem' }}>Hechos registrados</h2>
                    {nonNullFacts.length === 0 && (
                        <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>
                            No hay síntomas registrados para esta consulta.
                        </p>
                    )}

                    {nonNullFacts.length > 0 && (
                        <table
                            style={{
                                width: '100%',
                                borderCollapse: 'collapse',
                                fontSize: '0.85rem',
                            }}
                        >
                            <tbody>
                                {nonNullFacts.map(([key, value]) => (
                                    <tr key={key}>
                                        <td
                                            style={{
                                                padding: '4px 4px',
                                                borderBottom: '1px solid #f3f4f6',
                                                color: '#374151',
                                            }}
                                        >
                                            {prettyLabel(key)}
                                        </td>
                                        <td
                                            style={{
                                                padding: '4px 4px',
                                                borderBottom: '1px solid #f3f4f6',
                                                textAlign: 'right',
                                                color: '#111827',
                                            }}
                                        >
                                            {typeof value === 'boolean'
                                                ? value
                                                    ? 'Sí'
                                                    : 'No'
                                                : value}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}
