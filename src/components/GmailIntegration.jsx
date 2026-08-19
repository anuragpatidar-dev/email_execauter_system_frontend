import React from 'react';
import { Mail, CheckCircle2, XCircle, LogOut, ExternalLink, RefreshCw, X, User } from 'lucide-react';

export const GmailIntegration = ({
  status,
  loading,
  isOpen,
  onClose,
  onConnect,
  onDisconnect
}) => {
  if (!isOpen) return null;

  return (
    <>
      {/* Invisible Backdrop Click Away Listener */}
      <div 
        onClick={onClose}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'transparent',
          zIndex: 999
        }}
      />

      {/* Compact Header Popover Card */}
      <div
        id="gmail-integration-popover"
        style={{
          position: 'fixed',
          top: '65px',
          right: '1.5rem',
          width: '320px',
          background: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 15px 35px -5px rgba(15, 23, 42, 0.15)',
          zIndex: 1000,
          padding: '1.25rem',
          animation: 'fadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem'
        }}
      >
        {/* Compact Header Row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '0.65rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <User size={16} color="#4F46E5" />
            <span style={{ fontSize: '0.9rem', fontWeight: 800, color: '#0F172A' }}>Account & Gmail</span>
          </div>

          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: '#94A3B8',
              padding: '2px',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Popover Content */}
        {loading ? (
          <div style={{ padding: '1rem 0', textAlign: 'center', color: '#64748B', fontSize: '0.85rem' }}>
            <RefreshCw size={18} className="loading-spinner" style={{ marginBottom: '0.35rem' }} />
            <p style={{ margin: 0, fontWeight: 500 }}>Checking status...</p>
          </div>
        ) : !status?.connected ? (
          /* NOT CONNECTED - Compact Single Action */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.82rem', color: '#64748B', fontWeight: 600 }}>Status:</span>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#EF4444', background: '#FEF2F2', padding: '0.25rem 0.6rem', borderRadius: '12px', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                <XCircle size={13} /> Not Connected
              </span>
            </div>

            <p style={{ fontSize: '0.82rem', color: '#475569', margin: 0, lineHeight: 1.4 }}>
              Connect your Gmail account to extract candidate resumes automatically.
            </p>

            <button
              className="btn-primary"
              onClick={onConnect}
              id="connect-gmail-saas-btn"
              style={{ 
                width: '100%',
                justifyContent: 'center',
                padding: '0.65rem 1rem', 
                fontSize: '0.88rem', 
                fontWeight: 700, 
                borderRadius: '10px',
                cursor: 'pointer'
              }}
            >
              <ExternalLink size={15} />
              <span>Connect Gmail</span>
            </button>
          </div>
        ) : (
          /* CONNECTED - Compact Single Action */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.82rem', color: '#64748B', fontWeight: 600 }}>Status:</span>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#10B981', background: '#ECFDF5', padding: '0.25rem 0.6rem', borderRadius: '12px', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                <CheckCircle2 size={13} /> Connected
              </span>
            </div>

            {/* Email Box */}
            <div 
              style={{ 
                fontSize: '0.88rem', 
                fontWeight: 700, 
                color: '#0F172A',
                background: '#F8FAFC',
                padding: '0.6rem 0.75rem',
                borderRadius: '8px',
                border: '1px solid #E2E8F0',
                wordBreak: 'break-all'
              }}
              id="connected-account-email"
            >
              {status.email}
            </div>

            {/* Disconnect Button */}
            <button
              className="btn-secondary"
              onClick={onDisconnect}
              id="disconnect-gmail-saas-btn"
              style={{ 
                width: '100%', 
                justifyContent: 'center', 
                color: '#EF4444', 
                borderColor: '#FCA5A5', 
                padding: '0.55rem', 
                borderRadius: '8px',
                fontSize: '0.85rem'
              }}
            >
              <LogOut size={14} />
              <span>Disconnect Gmail</span>
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default GmailIntegration;
