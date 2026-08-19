import React, { useState, useEffect } from 'react';
import { Mail, Paperclip, Calendar, User, FileText, ExternalLink, RefreshCw, Inbox } from 'lucide-react';
import { fetchResumes } from '../services/api';

export const ResumeEmailsList = () => {
  const [candidateEmails, setCandidateEmails] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCandidateEmails();
  }, []);

  const loadCandidateEmails = async () => {
    setLoading(true);
    const res = await fetchResumes(50);
    if (res.success && Array.isArray(res.candidates)) { 
      setCandidateEmails(res.candidates);
    }
    setLoading(false);
  };

  return (
    <div 
      className="glass-card"
      style={{
        background: '#FFFFFF',
        borderRadius: '24px',
        padding: '2rem',
        border: '1px solid #E2E8F0',
        boxShadow: '0 10px 30px -5px rgba(0, 0, 0, 0.04)',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem',
        width: '100%'
      }}
    >
      {/* Header Row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: '#ECFDF5', color: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Inbox size={22} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0F172A' }}>
              Extracted Resume Emails
            </h3>
            <span style={{ fontSize: '0.85rem', color: '#64748B', fontWeight: 600 }}>
              Live emails fetched from your connected Gmail account
            </span>
          </div>
        </div>

        <button
          onClick={loadCandidateEmails}
          disabled={loading}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.55rem 1rem',
            background: '#F8FAFC',
            color: '#334155',
            border: '1px solid #E2E8F0',
            borderRadius: '10px',
            fontWeight: 700,
            fontSize: '0.85rem',
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          <RefreshCw size={15} className={loading ? 'loading-spinner' : ''} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Body List */}
      {loading ? (
        <div style={{ padding: '3rem 0', textAlign: 'center', color: '#64748B' }}>
          <RefreshCw size={24} className="loading-spinner" style={{ marginBottom: '0.5rem' }} />
          <p style={{ margin: 0, fontWeight: 600, fontSize: '0.95rem' }}>Fetching emails from Gmail...</p>
        </div>
      ) : candidateEmails.length === 0 ? (
        <div style={{ padding: '3rem 1rem', textAlign: 'center', background: '#F8FAFC', borderRadius: '16px', border: '1px dashed #CBD5E1' }}>
          <Mail size={36} color="#94A3B8" style={{ marginBottom: '0.5rem' }} />
          <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '1.05rem', fontWeight: 800, color: '#0F172A' }}>
            No Resume Emails Found
          </h4>
          <p style={{ margin: 0, color: '#64748B', fontSize: '0.88rem' }}>
            No incoming candidate application emails with attachments found in your connected Gmail inbox.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {candidateEmails.map((item, idx) => (
            <div
              key={idx}
              style={{
                background: '#F8FAFC',
                borderRadius: '16px',
                padding: '1.25rem 1.5rem',
                border: '1px solid #E2E8F0',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                transition: 'all 0.2s ease'
              }}
            >
              {/* Sender & Date Row */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#EEF2FF', color: '#4F46E5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.85rem' }}>
                    <User size={16} />
                  </div>
                  <span style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0F172A' }}>
                    {item.from}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#64748B', fontSize: '0.8rem', fontWeight: 600 }}>
                  <Calendar size={14} color="#6366F1" />
                  <span>{item.date ? new Date(item.date).toLocaleString('en-US', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Recent'}</span>
                </div>
              </div>

              {/* Subject & Position Badge */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#1E293B' }}>
                  {item.subject}
                </h4>

                {item.inferredPosition && (
                  <span style={{ background: '#ECFDF5', color: '#059669', border: '1px solid #A7F3D0', fontSize: '0.75rem', fontWeight: 700, padding: '0.2rem 0.6rem', borderRadius: '12px' }}>
                    {item.inferredPosition}
                  </span>
                )}
              </div>

              {/* Snippet / Preview Text */}
              {item.snippet && (
                <p style={{ margin: 0, color: '#475569', fontSize: '0.88rem', lineHeight: 1.5, background: '#FFFFFF', padding: '0.65rem 0.85rem', borderRadius: '10px', border: '1px solid #F1F5F9' }}>
                  "{item.snippet}"
                </p>
              )}

              {/* Attachments Section */}
              {Array.isArray(item.attachments) && item.attachments.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
                  <span style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: 700 }}>Attachments ({item.attachments.length}):</span>
                  {item.attachments.map((att, attIdx) => (
                    <div 
                      key={attIdx}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        background: '#EEF2FF',
                        color: '#4F46E5',
                        padding: '0.35rem 0.75rem',
                        borderRadius: '8px',
                        border: '1px solid #C7D2FE',
                        fontSize: '0.8rem',
                        fontWeight: 700
                      }}
                    >
                      <Paperclip size={14} />
                      <span>{att.filename}</span>
                      {att.sizeBytes > 0 && (
                        <span style={{ color: '#818CF8', fontSize: '0.72rem', fontWeight: 600 }}>
                          ({(att.sizeBytes / 1024).toFixed(0)} KB)
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ResumeEmailsList;
