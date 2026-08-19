import React, { useState, useEffect, useCallback } from 'react';
import { CheckCircle, Clock, ChevronRight, ChevronLeft, Send, AlertCircle, Loader } from 'lucide-react';
import { getAttemptByToken, submitAttempt } from '../services/api';

export default function TestPage({ token }) {
  const [state, setState] = useState('loading'); // loading | error | active | submitted
  const [error, setError] = useState('');
  const [paper, setPaper] = useState(null);
  const [attempt, setAttempt] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [timeLeft, setTimeLeft] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadTest();
  }, [token]);

  // Countdown timer
  useEffect(() => {
    if (state !== 'active' || timeLeft === null) return;
    if (timeLeft <= 0) {
      handleSubmit(true);
      return;
    }
    const interval = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [state, timeLeft]);

  const loadTest = async () => {
    setState('loading');
    const res = await getAttemptByToken(token);
    if (!res.success) {
      setError(res.message || 'Invalid or expired test link.');
      setState('error');
      return;
    }
    setPaper(res.paper);
    setAttempt(res.attempt);
    setAnswers(new Array(res.paper.questions.length).fill(-1));
    setTimeLeft(res.paper.timeLimit * 60); // seconds
    setState('active');
  };

  const handleSelect = (optionIdx) => {
    setAnswers(prev => {
      const next = [...prev];
      next[currentQ] = optionIdx;
      return next;
    });
  };

  const handleSubmit = async (autoSubmit = false) => {
    if (submitting) return;
    if (!autoSubmit) {
      const unanswered = answers.filter(a => a === -1).length;
      if (unanswered > 0) {
        const ok = window.confirm(`You have ${unanswered} unanswered question(s). Submit anyway?`);
        if (!ok) return;
      }
    }
    setSubmitting(true);
    const res = await submitAttempt(token, answers);
    if (res.success) {
      setState('submitted');
    } else {
      setError(res.message || 'Failed to submit. Please try again.');
      setSubmitting(false);
    }
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const answeredCount = answers.filter(a => a !== -1).length;
  const totalQ = paper?.questions?.length || 0;
  const progress = totalQ > 0 ? (answeredCount / totalQ) * 100 : 0;

  // ── Loading State ──
  if (state === 'loading') return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F8FAFC' }}>
      <div style={{ textAlign: 'center' }}>
        <Loader size={36} color="#4F46E5" style={{ animation: 'spin 1s linear infinite', marginBottom: '1rem' }} />
        <p style={{ color: '#64748B', fontWeight: 600 }}>Loading your test...</p>
      </div>
    </div>
  );

  // ── Error State ──
  if (state === 'error') return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F8FAFC', padding: '2rem' }}>
      <div style={{ background: '#FFF1F2', border: '1px solid #FECDD3', borderRadius: '16px', padding: '2rem', maxWidth: '480px', textAlign: 'center' }}>
        <AlertCircle size={36} color="#F43F5E" style={{ marginBottom: '1rem' }} />
        <h2 style={{ margin: '0 0 0.5rem', color: '#0F172A', fontWeight: 800 }}>Test Unavailable</h2>
        <p style={{ color: '#64748B', margin: 0 }}>{error}</p>
      </div>
    </div>
  );

  // ── Submitted State ──
  if (state === 'submitted') return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)', padding: '2rem' }}>
      <div style={{ background: '#FFFFFF', borderRadius: '24px', padding: '3rem 2.5rem', maxWidth: '480px', width: '100%', textAlign: 'center', boxShadow: '0 25px 50px rgba(0,0,0,0.2)' }}>
        <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: '#ECFDF5', margin: '0 auto 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <CheckCircle size={38} color="#10B981" />
        </div>
        <h1 style={{ margin: '0 0 0.75rem', fontSize: '1.75rem', fontWeight: 800, color: '#0F172A' }}>Test Submitted!</h1>
        <p style={{ color: '#475569', fontSize: '1rem', lineHeight: 1.6, margin: '0 0 1.5rem' }}>
          Thank you! Your responses have been recorded successfully. The HR team will review your results and contact you shortly.
        </p>
        <div style={{ background: '#F8FAFC', borderRadius: '12px', padding: '1rem 1.5rem', border: '1px solid #E2E8F0' }}>
          <p style={{ margin: 0, fontSize: '0.88rem', color: '#64748B', fontWeight: 600 }}>
            📧 Results will be communicated by the HR team via email.
          </p>
        </div>
      </div>
    </div>
  );

  const q = paper.questions[currentQ];

  // ── Active Test ──
  return (
    <div style={{ minHeight: '100vh', background: '#F1F5F9', display: 'flex', flexDirection: 'column' }}>
      {/* Top Bar */}
      <div style={{ background: '#FFFFFF', borderBottom: '1px solid #E2E8F0', padding: '0.85rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 100 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#0F172A' }}>{paper.title}</h2>
          <span style={{ fontSize: '0.78rem', color: '#64748B' }}>{attempt.candidateEmail}</span>
        </div>

        {/* Timer */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.5rem',
          background: timeLeft < 300 ? '#FFF1F2' : '#ECFDF5',
          border: `1px solid ${timeLeft < 300 ? '#FECDD3' : '#BBF7D0'}`,
          borderRadius: '10px', padding: '0.4rem 0.85rem'
        }}>
          <Clock size={16} color={timeLeft < 300 ? '#F43F5E' : '#10B981'} />
          <span style={{ fontWeight: 800, fontSize: '1rem', color: timeLeft < 300 ? '#F43F5E' : '#059669', fontFamily: 'monospace' }}>
            {formatTime(timeLeft)}
          </span>
        </div>

        {/* Progress */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', color: '#64748B', fontWeight: 600 }}>
          <span>{answeredCount}/{totalQ} answered</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div style={{ height: '4px', background: '#E2E8F0' }}>
        <div style={{ height: '100%', width: `${progress}%`, background: 'linear-gradient(90deg, #4F46E5, #7C3AED)', transition: 'width 0.3s ease' }} />
      </div>

      {/* Main Test Area */}
      <div style={{ flex: 1, maxWidth: '720px', width: '100%', margin: '0 auto', padding: '2rem 1.5rem' }}>
        {/* Question Number Dots */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '1.5rem' }}>
          {paper.questions.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentQ(idx)}
              style={{
                width: '30px', height: '30px', borderRadius: '50%', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', border: 'none',
                background: idx === currentQ ? '#4F46E5' : answers[idx] !== -1 ? '#10B981' : '#E2E8F0',
                color: idx === currentQ || answers[idx] !== -1 ? '#FFFFFF' : '#64748B',
              }}
            >
              {idx + 1}
            </button>
          ))}
        </div>

        {/* Question Card */}
        <div style={{ background: '#FFFFFF', borderRadius: '20px', padding: '2rem', border: '1px solid #E2E8F0', boxShadow: '0 4px 20px rgba(0,0,0,0.04)', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '0.8rem', color: '#4F46E5', fontWeight: 700, marginBottom: '0.75rem', textTransform: 'uppercase' }}>
            Question {currentQ + 1} of {totalQ}
          </div>
          <h3 style={{ margin: '0 0 1.5rem', fontSize: '1.1rem', fontWeight: 800, color: '#0F172A', lineHeight: 1.5 }}>
            {q.questionText}
          </h3>

          {/* Options */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {q.options.map((opt, optIdx) => {
              const selected = answers[currentQ] === optIdx;
              return (
                <button
                  key={optIdx}
                  onClick={() => handleSelect(optIdx)}
                  style={{
                    background: selected ? '#EEF2FF' : '#F8FAFC',
                    border: `2px solid ${selected ? '#4F46E5' : '#E2E8F0'}`,
                    borderRadius: '12px',
                    padding: '0.9rem 1.25rem',
                    textAlign: 'left',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    transition: 'all 0.15s ease',
                    fontWeight: selected ? 700 : 500,
                    fontSize: '0.95rem',
                    color: selected ? '#4F46E5' : '#334155',
                  }}
                >
                  <span style={{
                    width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0,
                    background: selected ? '#4F46E5' : '#E2E8F0',
                    color: selected ? '#FFFFFF' : '#64748B',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 800, fontSize: '0.8rem'
                  }}>
                    {['A', 'B', 'C', 'D'][optIdx]}
                  </span>
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        {/* Navigation */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button
            onClick={() => setCurrentQ(prev => Math.max(0, prev - 1))}
            disabled={currentQ === 0}
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.7rem 1.25rem', background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', cursor: currentQ === 0 ? 'not-allowed' : 'pointer', opacity: currentQ === 0 ? 0.4 : 1, fontWeight: 700, color: '#334155', fontSize: '0.9rem' }}
          >
            <ChevronLeft size={18} /> Previous
          </button>

          {currentQ < totalQ - 1 ? (
            <button
              onClick={() => setCurrentQ(prev => prev + 1)}
              style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.7rem 1.5rem', background: '#4F46E5', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: 700, color: '#FFFFFF', fontSize: '0.9rem' }}
            >
              Next <ChevronRight size={18} />
            </button>
          ) : (
            <button
              onClick={() => handleSubmit(false)}
              disabled={submitting}
              style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.7rem 1.5rem', background: '#059669', border: 'none', borderRadius: '10px', cursor: submitting ? 'not-allowed' : 'pointer', fontWeight: 700, color: '#FFFFFF', fontSize: '0.9rem' }}
            >
              {submitting ? 'Submitting...' : 'Submit Test'} <Send size={16} />
            </button>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
