import React, { useState } from 'react';
import { Mail, Search, RefreshCw, Eye } from 'lucide-react';

export const EmailExplorer = ({ 
  emails, 
  loading, 
  onFetch, 
  query, 
  setQuery, 
  limit, 
  setLimit 
}) => {
  const [selectedEmail, setSelectedEmail] = useState(null);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    onFetch();
  };

  return (
    <div className="email-explorer-view">
      {/* Search Header */}
      <div className="controls-bar">
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0F172A' }}>Gmail Inbox Explorer</h2>
          <p style={{ color: '#64748B', fontSize: '0.85rem' }}>
            Query Gmail API directly with Gmail search syntax
          </p>
        </div>

        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap', flex: 1, justifyContent: 'flex-end' }}>
          <div className="search-box" style={{ maxWidth: '400px' }}>
            <Search size={18} color="#64748B" />
            <input
              type="text"
              className="search-input"
              placeholder="Query (e.g., resume, position, job)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              id="email-query-input"
            />
          </div>

          <select
            className="select-box"
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
            id="email-limit-select"
          >
            <option value={5}>Limit: 5</option>
            <option value={10}>Limit: 10</option>
            <option value={20}>Limit: 20</option>
            <option value={50}>Limit: 50</option>
          </select>

          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
            id="email-search-btn"
          >
            <RefreshCw size={16} className={loading ? 'loading-spinner' : ''} />
            <span>Search</span>
          </button>
        </form>
      </div>

      {/* Main Grid View: List + Details */}
      <div style={{ display: 'grid', gridTemplateColumns: selectedEmail ? '1fr 1fr' : '1fr', gap: '1.5rem' }}>
        {/* Email Table/List */}
        <div className="glass-card table-wrapper">
          {loading ? (
            <div className="empty-state">
              <RefreshCw size={40} className="loading-spinner empty-icon" color="var(--primary)" />
              <h3>Fetching Gmail Messages...</h3>
            </div>
          ) : emails.length === 0 ? (
            <div className="empty-state">
              <Mail size={48} className="empty-icon" />
              <h3>No Emails Found</h3>
              <p>Try clearing your search query or adjusting filters.</p>
            </div>
          ) : (
            <table className="custom-table">
              <thead>
                <tr>
                  <th>From</th>
                  <th>Subject</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {emails.map((msg) => (
                  <tr 
                    key={msg.id}
                    style={{
                      background: selectedEmail?.id === msg.id ? '#EEF2FF' : 'transparent',
                      cursor: 'pointer'
                    }}
                    onClick={() => setSelectedEmail(msg)}
                  >
                    <td>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0F172A', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={msg.from}>
                        {msg.from}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: '#1E293B', maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={msg.subject}>
                        {msg.subject || '(No Subject)'}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#64748B', maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {msg.snippet}
                      </div>
                    </td>
                    <td style={{ color: '#64748B', fontSize: '0.8rem', whiteSpace: 'nowrap', fontWeight: 500 }}>
                      {msg.date ? new Date(msg.date).toLocaleDateString() : 'N/A'}
                    </td>
                    <td>
                      <button 
                        className="btn-secondary"
                        style={{ padding: '0.35rem 0.65rem', fontSize: '0.8rem' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedEmail(msg);
                        }}
                      >
                        <Eye size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Selected Email Details Panel */}
        {selectedEmail && (
          <div className="glass-card" style={{ padding: '1.75rem', position: 'sticky', top: '5.5rem', background: '#FFFFFF', border: '1px solid #E2E8F0' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', borderBottom: '1px solid #E2E8F0', paddingBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0284C7', textTransform: 'uppercase' }}>
                Email Details
              </span>
              <button 
                onClick={() => setSelectedEmail(null)}
                style={{ background: 'transparent', border: 'none', color: '#64748B', cursor: 'pointer', fontSize: '1.1rem', fontWeight: 700 }}
              >
                ✕
              </button>
            </div>

            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem', color: '#0F172A' }}>
              {selectedEmail.subject || '(No Subject)'}
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.85rem', color: '#475569', marginBottom: '1.5rem', background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '1rem', borderRadius: '10px' }}>
              <div><strong style={{ color: '#0F172A' }}>From:</strong> {selectedEmail.from}</div>
              <div><strong style={{ color: '#0F172A' }}>To:</strong> {selectedEmail.to}</div>
              <div><strong style={{ color: '#0F172A' }}>Date:</strong> {selectedEmail.date}</div>
              <div><strong style={{ color: '#0F172A' }}>Message ID:</strong> {selectedEmail.id}</div>
            </div>

            <div style={{ background: '#F8FAFC', padding: '1.25rem', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <div style={{ fontSize: '0.75rem', color: '#64748B', textTransform: 'uppercase', marginBottom: '0.5rem', fontWeight: 700 }}>
                Snippet Preview:
              </div>
              <p style={{ fontSize: '0.9rem', color: '#1E293B', lineHeight: '1.6', whiteSpace: 'pre-wrap', fontWeight: 500 }}>
                {selectedEmail.snippet}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmailExplorer;
