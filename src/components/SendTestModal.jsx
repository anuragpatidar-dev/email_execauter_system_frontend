import React, { useState, useEffect } from 'react';
import { X, Send, Mail, ClipboardList, CheckCircle2, AlertCircle, Loader } from 'lucide-react';
import { getTests, seedTests, sendTestLinks } from '../services/api';

export default function SendTestModal({ isOpen, onClose, selectedEmails = [], onShowToast }) {
  const [tests, setTests] = useState([]);
  const [selectedTestId, setSelectedTestId] = useState('');
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [sending, setSending] = useState(false);
  const [results, setResults] = useState(null);

  useEffect(() => {
    if (isOpen) {
      loadTests();
      setResults(null);
    }
  }, [isOpen]);

  const loadTests = async () => {
    setLoading(true);
    const res = await getTests();
    if (res.success) {
      setTests(res.tests || []);
      if (res.tests?.length > 0) setSelectedTestId(res.tests[0]._id);
    }
    setLoading(false);
  };

  const handleSeed = async () => {
    setSeeding(true);
    const res = await seedTests();
    if (res.success) {
      onShowToast?.('MERN Stack test sets seeded successfully!', 'success');
      await loadTests();
    } else {
      onShowToast?.(res.message || 'Failed to seed tests', 'error');
    }
    setSeeding(false);
  };

  const handleSend = async () => {
    if (!selectedTestId) return onShowToast?.('Please select a test paper first', 'error');
    if (selectedEmails.length === 0) return onShowToast?.('No candidates selected', 'error');

    setSending(true);
    const res = await sendTestLinks(selectedTestId, selectedEmails);
    setSending(false);

    if (res.success) {
      setResults(res.results || []);
      onShowToast?.(`Test links sent to ${res.results?.filter(r => r.status === 'sent').length} candidate(s)!`, 'success');
    } else {
      onShowToast?.(res.message || 'Failed to send test links', 'error');
    }
  };

  if (!isOpen) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.45)', backdropFilter: 'blur(4px)', zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem' }}>
      <div style={{ background: '#FFFFFF', borderRadius: '20px', maxWidth: '520px', width: '100%', boxShadow: '0 25px 50px rgba(0,0,0,0.2)', overflow: 'hidden', animation: 'fadeIn 0.2s ease' }}>
        {/* Header */}
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'linear-gradient(135deg, #4F46E5, #7C3AED)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <ClipboardList size={20} color="#FFFFFF" />
            <span style={{ fontWeight: 800, fontSize: '1.1rem', color: '#FFFFFF' }}>Send Interview Test</span>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '50%', width: '30px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#FFFFFF' }}>
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Selected Candidates Count */}
          <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: '10px', padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Mail size={16} color="#059669" />
            <span style={{ fontSize: '0.88rem', fontWeight: 700, color: '#065F46' }}>
              {selectedEmails.length} candidate(s) selected to receive test link
            </span>
          </div>

          {/* Email List Preview */}
          {selectedEmails.length > 0 && (
            <div style={{ maxHeight: '100px', overflowY: 'auto', display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
              {selectedEmails.map((email, i) => (
                <span key={i} style={{ background: '#EEF2FF', color: '#4F46E5', fontSize: '0.75rem', fontWeight: 600, padding: '0.2rem 0.6rem', borderRadius: '10px' }}>
                  {email}
                </span>
              ))}
            </div>
          )}

          {/* Test Paper Selector */}
          <div>
            <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '0.4rem' }}>
              Select Test Set
            </label>

            {loading ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748B', fontSize: '0.85rem' }}>
                <Loader size={14} />  Loading test sets...
              </div>
            ) : tests.length === 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748B' }}>No test sets found. Click below to initialize the 3 default MERN Stack sets.</p>
                <button
                  onClick={handleSeed}
                  disabled={seeding}
                  style={{ padding: '0.6rem 1.1rem', background: '#4F46E5', color: '#FFFFFF', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                >
                  {seeding ? <Loader size={14} /> : '⚡'} Initialize MERN Test Sets
                </button>
              </div>
            ) : (
              <select
                value={selectedTestId}
                onChange={e => setSelectedTestId(e.target.value)}
                style={{ width: '100%', padding: '0.7rem 1rem', fontSize: '0.9rem', fontWeight: 700, color: '#0F172A', background: '#F8FAFC', border: '1.5px solid #CBD5E1', borderRadius: '10px', cursor: 'pointer', outline: 'none' }}
              >
                {tests.map(t => (
                  <option key={t._id} value={t._id}>
                    Set {t.setNumber}: {t.title} ({t.timeLimit} min · {t.questions?.length || 25} Qs)
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Send Results */}
          {results && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', maxHeight: '120px', overflowY: 'auto' }}>
              {results.map((r, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', fontWeight: 600 }}>
                  {r.status === 'sent' ? <CheckCircle2 size={14} color="#059669" /> : <AlertCircle size={14} color="#F43F5E" />}
                  <span style={{ color: '#334155' }}>{r.email}</span>
                  <span style={{ color: r.status === 'sent' ? '#059669' : '#F43F5E', marginLeft: 'auto' }}>{r.status === 'sent' ? 'Sent ✓' : r.reason || 'Failed'}</span>
                </div>
              ))}
            </div>
          )}

          {/* Actions */}
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <button onClick={onClose} style={{ padding: '0.65rem 1.25rem', background: '#F1F5F9', border: 'none', borderRadius: '10px', fontWeight: 700, fontSize: '0.88rem', color: '#334155', cursor: 'pointer' }}>
              Cancel
            </button>
            <button
              onClick={handleSend}
              disabled={sending || tests.length === 0 || selectedEmails.length === 0}
              style={{
                padding: '0.65rem 1.5rem', background: sending ? '#C7D2FE' : '#4F46E5', border: 'none', borderRadius: '10px',
                fontWeight: 700, fontSize: '0.88rem', color: '#FFFFFF', cursor: sending ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', gap: '0.4rem'
              }}
            >
              {sending ? <><Loader size={14} /> Sending...</> : <><Send size={14} /> Send Test Links</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
