import React from 'react';
import { Inbox, User, CheckCircle2, XCircle } from 'lucide-react';

export const Navbar = ({ gmailStatus, onToggleDrawer, isDrawerOpen }) => {
  return (
    <header className="navbar">
      <div className="brand-logo">
        <div className="brand-icon">
          <Inbox size={20} />
        </div>
        <span className="brand-title">HR Gmail Extractor</span>
      </div>

      {/* Right Side User Icon Trigger */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button
          onClick={onToggleDrawer}
          id="user-profile-drawer-btn"
          style={{
            background: isDrawerOpen ? '#EEF2FF' : '#F8FAFC',
            border: isDrawerOpen ? '1px solid #C7D2FE' : '1px solid #E2E8F0',
            borderRadius: '50px',
            padding: '0.4rem 0.85rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            boxShadow: '0 2px 5px rgba(0, 0, 0, 0.04)'
          }}
          title="Account & Gmail Integration"
        >
          {/* Avatar Icon Circle with Status Dot */}
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: gmailStatus?.connected ? '#ECFDF5' : '#EEF2FF',
                color: gmailStatus?.connected ? '#10B981' : '#4F46E5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.85rem'
              }}
            >
              <User size={18} />
            </div>

            {/* Status Dot */}
            <span
              style={{
                position: 'absolute',
                bottom: '-2px',
                right: '-2px',
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                background: gmailStatus?.connected ? '#10B981' : '#EF4444',
                border: '2px solid #FFFFFF'
              }}
            />
          </div>

          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0F172A' }}>
            {gmailStatus?.connected ? (gmailStatus.email?.split('@')[0] || 'Connected') : 'Account'}
          </span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
