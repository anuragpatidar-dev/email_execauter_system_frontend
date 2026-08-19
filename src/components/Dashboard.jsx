import React, { useState, useEffect } from 'react';
import {
  Mail,
  Paperclip,
  ShieldCheck,
  User,
  Calendar,
  ExternalLink,
  X,
  Eye,
  Inbox,
  FileText,
  Send
} from 'lucide-react';
import { fetchResumes, getTenantId } from '../services/api';
import SendTestModal from './SendTestModal';
import TestResults from './TestResults';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const Dashboard = ({
  gmailProfile,
  resumesCount,
  emailsCount
}) => {
  const [candidateEmails, setCandidateEmails] = useState([]);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [activePdfUrl, setActivePdfUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [checkedEmails, setCheckedEmails] = useState(new Set());
  const [showSendModal, setShowSendModal] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);

  useEffect(() => {
    loadCandidateEmails();
  }, []);

  const loadCandidateEmails = async () => {
    setLoading(true);
    const res = await fetchResumes(50);
    if (res.success && Array.isArray(res.candidates)) {
      setCandidateEmails(res.candidates);
      // Auto-select ALL emails by default
      setCheckedEmails(new Set(res.candidates.map(c => c.messageId)));
    }
    setLoading(false);
  };

  const extractCleanEmail = (fromStr = '') => {
    const match = fromStr.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
    return match ? match[1].toLowerCase() : fromStr;
  };

  const handleOpenCandidateModal = (cand) => {
    setSelectedCandidate(cand);
    // Auto preview first PDF attachment if available
    if (Array.isArray(cand.attachments) && cand.attachments.length > 0) {
      const firstAtt = cand.attachments.find(a => a.isResumeType) || cand.attachments[0];
      if (firstAtt) {
        const tenantId = getTenantId();
        const url = `${BASE_URL}/api/gmail/attachment/${cand.messageId}/${firstAtt.attachmentId}?filename=${encodeURIComponent(firstAtt.filename)}&mimeType=${encodeURIComponent(firstAtt.mimeType)}&tenantId=${encodeURIComponent(tenantId)}`;
        setActivePdfUrl(url);
      } else {
        setActivePdfUrl(null);
      }
    } else {
      setActivePdfUrl(null);
    }
  };

  const handleCloseModal = () => {
    setSelectedCandidate(null);
    setActivePdfUrl(null);
  };

  const toggleCheck = (e, msgId) => {
    e.stopPropagation();
    setCheckedEmails(prev => {
      const next = new Set(prev);
      if (next.has(msgId)) next.delete(msgId);
      else next.add(msgId);
      return next;
    });
  };

  const allChecked = candidateEmails.length > 0 && candidateEmails.every(c => checkedEmails.has(c.messageId));
  const toggleAll = () => {
    if (allChecked) setCheckedEmails(new Set());
    else setCheckedEmails(new Set(candidateEmails.map(c => c.messageId)));
  };

  return (
    <div className="dashboard-view" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Metrics Row - Compact & Systematic */}
      <div className="metrics-grid" style={{ gap: '0.85rem' }}>
        <div className="glass-card metric-card cyan" style={{ padding: '0.75rem 1rem' }}>
          <div className="metric-info">
            <h3 style={{ fontSize: '0.72rem', margin: '0 0 0.15rem 0' }}>Connected Gmail</h3>
            <div className="metric-value" style={{ fontSize: '0.95rem', fontWeight: 800, wordBreak: 'break-all', color: gmailProfile?.email ? '#0F172A' : '#64748B' }}>
              {gmailProfile?.email || 'Not Connected'}
            </div>
            <div className="metric-subtext" style={{ fontSize: '0.72rem', color: gmailProfile?.email ? '#0284C7' : '#94A3B8', fontWeight: 600, marginTop: '0.1rem' }}>
              {gmailProfile?.email ? '✓ OAuth Verified' : 'Click Connect Gmail'}
            </div>
          </div>
          <div className="metric-icon-bg" style={{ width: '36px', height: '36px' }}>
            <ShieldCheck size={20} color="#0284C7" />
          </div>
        </div>

        <div className="glass-card metric-card emerald" style={{ padding: '0.75rem 1rem' }}>
          <div className="metric-info">
            <h3 style={{ fontSize: '0.72rem', margin: '0 0 0.15rem 0' }}>Resumes Found</h3>
            <div className="metric-value" style={{ fontSize: '1.3rem', color: '#0F172A' }}>{resumesCount}</div>
            <div className="metric-subtext" style={{ fontSize: '0.72rem', marginTop: '0.1rem' }}>Emails with attachments</div>
          </div>
          <div className="metric-icon-bg" style={{ width: '36px', height: '36px' }}>
            <Paperclip size={20} color="#10B981" />
          </div>
        </div>

        <div className="glass-card metric-card purple" style={{ padding: '0.75rem 1rem' }}>
          <div className="metric-info">
            <h3 style={{ fontSize: '0.72rem', margin: '0 0 0.15rem 0' }}>Total Messages</h3>
            <div className="metric-value" style={{ fontSize: '1.3rem', color: '#0F172A' }}>{gmailProfile?.messagesTotal || emailsCount || 0}</div>
            <div className="metric-subtext" style={{ fontSize: '0.72rem', marginTop: '0.1rem' }}>Inbox threads scanned</div>
          </div>
          <div className="metric-icon-bg" style={{ width: '36px', height: '36px' }}>
            <Mail size={20} color="#8B5CF6" />
          </div>
        </div>
      </div>

      {/* Candidate Emails - Compact 2-Column Grid */}
      {candidateEmails.length > 0 && (
        <div 
          className="glass-card"
          style={{
            background: '#FFFFFF',
            borderRadius: '14px',
            padding: '1.1rem 1.25rem',
            border: '1px solid #E2E8F0',
            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.03)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.85rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Inbox size={16} color="#10B981" />
            <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0F172A' }}>
              Candidate Emails <span style={{ color: '#94A3B8', fontWeight: 600 }}>({candidateEmails.length})</span>
            </span>
            <label style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer', fontSize: '0.75rem', color: '#64748B', fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={allChecked}
                onChange={toggleAll}
                style={{ accentColor: '#4F46E5', width: '14px', height: '14px', cursor: 'pointer' }}
              />
              {allChecked ? 'Deselect All' : 'Select All'}
            </label>
            <button
              onClick={() => setShowSendModal(true)}
              disabled={checkedEmails.size === 0}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                padding: '0.35rem 0.8rem', borderRadius: '8px',
                background: checkedEmails.size > 0 ? '#4F46E5' : '#E2E8F0',
                color: checkedEmails.size > 0 ? '#FFFFFF' : '#94A3B8',
                border: 'none', cursor: checkedEmails.size > 0 ? 'pointer' : 'not-allowed',
                fontWeight: 700, fontSize: '0.78rem'
              }}
            >
              <Send size={13} />
              Send Test ({checkedEmails.size})
            </button>
          </div>

          {/* 2-Column compact email list */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '0',
          }}>
            {candidateEmails.map((cand, idx) => {
              const cleanEmail = extractCleanEmail(cand.from);
              const isChecked = checkedEmails.has(cand.messageId);
              return (
                <div
                  key={cand.messageId || idx}
                  id={`candidate-email-item-${idx}`}
                  style={{
                    padding: '0.3rem 0.5rem',
                    fontSize: '0.82rem',
                    borderRadius: '6px',
                    transition: 'background 0.15s',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    opacity: isChecked ? 1 : 0.4,
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = '#F1F5F9'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  {/* Checkbox */}
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={(e) => toggleCheck(e, cand.messageId)}
                    style={{ accentColor: '#4F46E5', width: '13px', height: '13px', cursor: 'pointer', flexShrink: 0 }}
                  />
                  {/* Serial number */}
                  <span style={{ color: '#CBD5E1', fontSize: '0.72rem', minWidth: '18px', fontWeight: 600, flexShrink: 0 }}>{idx + 1}.</span>
                  {/* Email text - click opens modal */}
                  <span
                    onClick={() => handleOpenCandidateModal(cand)}
                    style={{ color: '#3B82F6', cursor: 'pointer', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                    title={cleanEmail}
                  >
                    {cleanEmail}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Test Results Section */}
      <TestResults />

      {/* Full Candidate Details & PDF Web Viewer Modal Dialog */}
      {selectedCandidate && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(15, 23, 42, 0.5)',
            backdropFilter: 'blur(5px)',
            zIndex: 2000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
            animation: 'fadeIn 0.2s ease'
          }}
        >
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: '24px',
              maxWidth: '850px',
              width: '100%',
              maxHeight: '90vh',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              animation: 'scaleUp 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
            }}
          >
            {/* Modal Header */}
            <div style={{ padding: '1.25rem 1.75rem', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#F8FAFC' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <User size={22} color="#4F46E5" />
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0F172A' }}>
                    {extractCleanEmail(selectedCandidate.from)}
                  </h3>
                  <span style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: 600 }}>
                    {selectedCandidate.date ? new Date(selectedCandidate.date).toLocaleString() : ''}
                  </span>
                </div>
              </div>

              <button
                onClick={handleCloseModal}
                id="close-candidate-modal-btn"
                style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '1.5rem 1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', overflowY: 'auto' }}>
              {/* Subject & Role */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <h4 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#0F172A' }}>
                  {selectedCandidate.subject}
                </h4>

                {selectedCandidate.inferredPosition && (
                  <span style={{ background: '#ECFDF5', color: '#059669', border: '1px solid #A7F3D0', fontSize: '0.8rem', fontWeight: 700, padding: '0.25rem 0.7rem', borderRadius: '12px' }}>
                    {selectedCandidate.inferredPosition}
                  </span>
                )}
              </div>

              {/* Email Body Snippet */}
              {selectedCandidate.snippet && (
                <div style={{ background: '#F8FAFC', padding: '0.85rem 1.15rem', borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '0.88rem', color: '#334155', lineHeight: 1.6 }}>
                  "{selectedCandidate.snippet}"
                </div>
              )}

              {/* Attachments Selector Buttons */}
              {Array.isArray(selectedCandidate.attachments) && selectedCandidate.attachments.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#64748B' }}>
                    Select Attachment to View in Web App:
                  </span>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {selectedCandidate.attachments.map((att, attIdx) => {
                      const tenantId = getTenantId();
                      const fileUrl = `${BASE_URL}/api/gmail/attachment/${selectedCandidate.messageId}/${att.attachmentId}?filename=${encodeURIComponent(att.filename)}&mimeType=${encodeURIComponent(att.mimeType)}&tenantId=${encodeURIComponent(tenantId)}`;
                      const isSelected = activePdfUrl === fileUrl;

                      return (
                        <button
                          key={attIdx}
                          onClick={() => setActivePdfUrl(fileUrl)}
                          style={{
                            background: isSelected ? '#4F46E5' : '#EEF2FF',
                            color: isSelected ? '#FFFFFF' : '#4F46E5',
                            padding: '0.4rem 0.85rem',
                            borderRadius: '8px',
                            border: isSelected ? '1px solid #4F46E5' : '1px solid #C7D2FE',
                            fontSize: '0.8rem',
                            fontWeight: 700,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            cursor: 'pointer'
                          }}
                        >
                          <Paperclip size={14} />
                          <span>{att.filename}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* In-App Web PDF Preview Frame */}
              {activePdfUrl ? (
                <div style={{ marginTop: '0.5rem', borderRadius: '12px', overflow: 'hidden', border: '1px solid #CBD5E1', height: '420px', background: '#F1F5F9' }}>
                  <iframe
                    src={activePdfUrl}
                    title="PDF Resume Web Viewer"
                    width="100%"
                    height="100%"
                    style={{ border: 'none' }}
                  />
                </div>
              ) : (
                <div style={{ padding: '2rem', textAlign: 'center', background: '#F8FAFC', borderRadius: '12px', border: '1px dashed #CBD5E1', color: '#64748B', fontSize: '0.88rem' }}>
                  No PDF attachment selected for web preview.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Send Test Modal */}
      <SendTestModal
        isOpen={showSendModal}
        onClose={() => setShowSendModal(false)}
        selectedEmails={Array.from(checkedEmails).map(msgId => {
          const cand = candidateEmails.find(c => c.messageId === msgId);
          return cand ? extractCleanEmail(cand.from) : null;
        }).filter(Boolean)}
        onShowToast={(msg, type) => {
          setToastMsg({ msg, type });
          setTimeout(() => setToastMsg(null), 4000);
        }}
      />

      {/* Local Toast */}
      {toastMsg && (
        <div style={{
          position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 4000,
          padding: '0.85rem 1.5rem', borderRadius: '12px', fontWeight: 600, fontSize: '0.9rem',
          background: toastMsg.type === 'error' ? 'rgba(244,63,94,0.92)' : 'rgba(16,185,129,0.92)',
          color: '#FFFFFF', boxShadow: '0 10px 25px rgba(0,0,0,0.2)', backdropFilter: 'blur(6px)'
        }}>
          {toastMsg.msg}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
