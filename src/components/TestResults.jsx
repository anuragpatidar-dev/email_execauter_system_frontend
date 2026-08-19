import React, { useState, useEffect } from 'react';
import { Trophy, Clock, CheckCircle2, XCircle, Mail, BarChart2, RefreshCw, ChevronDown, ChevronUp, Loader } from 'lucide-react';
import { getTests, getTestResults } from '../services/api';

export default function TestResults() {
  const [tests, setTests] = useState([]);
  const [selectedTestId, setSelectedTestId] = useState('');
  const [results, setResults] = useState(null);
  const [summary, setSummary] = useState(null);
  const [paper, setPaper] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingTests, setLoadingTests] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    loadTests();
  }, []);

  useEffect(() => {
    if (selectedTestId) loadResults(selectedTestId);
  }, [selectedTestId]);

  const loadTests = async () => {
    setLoadingTests(true);
    const res = await getTests();
    if (res.success && res.tests?.length > 0) {
      setTests(res.tests);
      setSelectedTestId(res.tests[0]._id);
    }
    setLoadingTests(false);
  };

  const loadResults = async (id) => {
    setLoading(true);
    const res = await getTestResults(id);
    if (res.success) {
      setResults(res.results || []);
      setSummary(res.summary || {});
      setPaper(res.paper || {});
    }
    setLoading(false);
  };

  const getStatusColor = (status) => ({
    PENDING: { bg: '#FFF7ED', color: '#C2410C', label: 'Pending' },
    STARTED: { bg: '#EFF6FF', color: '#1D4ED8', label: 'In Progress' },
    SUBMITTED: { bg: '#F0FDF4', color: '#15803D', label: 'Submitted' },
    EXPIRED: { bg: '#FFF1F2', color: '#BE123C', label: 'Expired' },
  }[status] || { bg: '#F8FAFC', color: '#64748B', label: status });

  if (loadingTests) return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748B', padding: '2rem', fontSize: '0.88rem' }}>
      <Loader size={16} style={{ animation: 'spin 1s linear infinite' }} /> Loading test sets...
    </div>
  );

  if (tests.length === 0) return (
    <div style={{ background: '#FFFFFF', borderRadius: '14px', padding: '1.5rem', border: '1px solid #E2E8F0', textAlign: 'center', color: '#64748B', fontSize: '0.88rem' }}>
      No test sets found. Initialize test sets first using the Send Test button.
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Header */}
      <div style={{ background: '#FFFFFF', borderRadius: '14px', padding: '1rem 1.25rem', border: '1px solid #E2E8F0', boxShadow: '0 2px 8px rgba(0,0,0,0.03)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <BarChart2 size={18} color="#4F46E5" />
        <span style={{ fontWeight: 800, fontSize: '0.9rem', color: '#0F172A' }}>Test Results</span>

        {/* Set Selector */}
        <select
          value={selectedTestId}
          onChange={e => setSelectedTestId(e.target.value)}
          style={{ marginLeft: 'auto', padding: '0.35rem 0.75rem', fontSize: '0.82rem', fontWeight: 700, color: '#334155', background: '#F8FAFC', border: '1.5px solid #CBD5E1', borderRadius: '8px', cursor: 'pointer', outline: 'none' }}
        >
          {tests.map(t => (
            <option key={t._id} value={t._id}>Set {t.setNumber}: {t.title}</option>
          ))}
        </select>

        <button
          onClick={() => loadResults(selectedTestId)}
          style={{ padding: '0.35rem 0.7rem', background: '#F1F5F9', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', fontWeight: 700, fontSize: '0.78rem', color: '#4F46E5' }}
        >
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748B', padding: '1.5rem', fontSize: '0.88rem' }}>
          <Loader size={16} style={{ animation: 'spin 1s linear infinite' }} /> Loading results...
        </div>
      ) : results === null ? null : results.length === 0 ? (
        <div style={{ background: '#FFFFFF', borderRadius: '14px', padding: '2rem', border: '1px solid #E2E8F0', textAlign: 'center', color: '#94A3B8', fontSize: '0.88rem' }}>
          No attempts yet for this test set. Send test links to candidates first.
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          {summary && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.6rem' }}>
              {[
                { label: 'Total Sent', value: summary.total, icon: Mail, color: '#4F46E5', bg: '#EEF2FF' },
                { label: 'Submitted', value: summary.submitted, icon: CheckCircle2, color: '#059669', bg: '#ECFDF5' },
                { label: 'Pending', value: summary.pending, icon: Clock, color: '#D97706', bg: '#FFF7ED' },
                { label: 'Passed (≥60%)', value: summary.passed, icon: Trophy, color: '#7C3AED', bg: '#F5F3FF' },
              ].map((s, i) => (
                <div key={i} style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <div style={{ background: s.bg, width: '32px', height: '32px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <s.icon size={16} color={s.color} />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0F172A', lineHeight: 1 }}>{s.value ?? 0}</div>
                    <div style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 600 }}>{s.label}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Results Table */}
          <div style={{ background: '#FFFFFF', borderRadius: '14px', border: '1px solid #E2E8F0', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
            {/* Table Header */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', gap: '0', background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', padding: '0.6rem 1.1rem' }}>
              {['Candidate Email', 'Status', 'Score', 'Time Taken', 'Result'].map((h, i) => (
                <span key={i} style={{ fontSize: '0.72rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</span>
              ))}
            </div>

            {/* Table Rows */}
            {results.map((r, idx) => {
              const statusStyle = getStatusColor(r.status);
              const isExpanded = expanded === idx;
              return (
                <div key={idx} style={{ borderBottom: idx < results.length - 1 ? '1px solid #F1F5F9' : 'none' }}>
                  <div
                    style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', gap: '0', padding: '0.75rem 1.1rem', alignItems: 'center', cursor: 'pointer', transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#F8FAFC'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    onClick={() => setExpanded(isExpanded ? null : idx)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Mail size={13} color="#94A3B8" />
                      <span style={{ fontSize: '0.83rem', fontWeight: 600, color: '#334155' }}>{r.candidateEmail}</span>
                    </div>

                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', background: statusStyle.bg, color: statusStyle.color, fontSize: '0.72rem', fontWeight: 700, padding: '0.2rem 0.55rem', borderRadius: '10px', width: 'fit-content' }}>
                      {statusStyle.label}
                    </span>

                    <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#0F172A' }}>
                      {r.score !== null ? `${r.score}/${r.totalQuestions}` : '—'}
                      {r.percentage !== null && <span style={{ fontSize: '0.72rem', color: '#64748B', marginLeft: '0.3rem' }}>({r.percentage}%)</span>}
                    </span>

                    <span style={{ fontSize: '0.82rem', color: '#64748B', fontWeight: 600 }}>
                      {r.timeTakenMinutes !== null ? `${r.timeTakenMinutes} min` : '—'}
                    </span>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      {r.passed === true && <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem', background: '#ECFDF5', color: '#059669', fontSize: '0.75rem', fontWeight: 800, padding: '0.2rem 0.6rem', borderRadius: '10px' }}><CheckCircle2 size={12} /> Pass</span>}
                      {r.passed === false && <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem', background: '#FFF1F2', color: '#BE123C', fontSize: '0.75rem', fontWeight: 800, padding: '0.2rem 0.6rem', borderRadius: '10px' }}><XCircle size={12} /> Fail</span>}
                      {r.passed === null && <span style={{ color: '#94A3B8', fontSize: '0.75rem', fontWeight: 600 }}>—</span>}
                      {isExpanded ? <ChevronUp size={14} color="#94A3B8" /> : <ChevronDown size={14} color="#94A3B8" />}
                    </div>
                  </div>

                  {/* Expanded Row — dates */}
                  {isExpanded && (
                    <div style={{ padding: '0.5rem 1.1rem 0.85rem', background: '#F8FAFC', display: 'flex', gap: '2rem' }}>
                      <span style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: 600 }}>
                        📤 Sent: {r.startedAt ? new Date(r.startedAt).toLocaleString() : 'Not started'}
                      </span>
                      <span style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: 600 }}>
                        ✅ Submitted: {r.submittedAt ? new Date(r.submittedAt).toLocaleString() : '—'}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
