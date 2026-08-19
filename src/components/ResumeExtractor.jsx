import React, { useState } from 'react';
import { 
  FileText, 
  Search, 
  RefreshCw, 
  Download, 
  User, 
  Briefcase, 
  Paperclip, 
  LayoutGrid, 
  List,
  Filter
} from 'lucide-react';

export const ResumeExtractor = ({ 
  resumes, 
  loading, 
  onRefresh, 
  limit, 
  setLimit 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'

  // Filter resumes by search term
  const filteredResumes = resumes.filter((item) => {
    const name = item.name?.toLowerCase() || '';
    const role = item.role?.toLowerCase() || '';
    const email = item.email?.toLowerCase() || '';
    const term = searchTerm.toLowerCase();
    return name.includes(term) || role.includes(term) || email.includes(term);
  });

  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return 'N/A';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const getInitials = (name) => {
    if (!name || name === 'N/A') return '?';
    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  return (
    <div className="resume-extractor-view">
      {/* Title & Controls */}
      <div className="controls-bar">
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Candidate Resumes Hub</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            Showing {filteredResumes.length} candidates extracted from Gmail attachments
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Search box */}
          <div className="search-box">
            <Search size={18} color="var(--text-muted)" />
            <input
              type="text"
              className="search-input"
              placeholder="Filter by name, role, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              id="resume-search-input"
            />
          </div>

          {/* Limit selector */}
          <select 
            className="select-box"
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
            id="resume-limit-select"
          >
            <option value={10}>Fetch 10</option>
            <option value={20}>Fetch 20</option>
            <option value={50}>Fetch 50</option>
          </select>

          {/* View switcher */}
          <div style={{ display: 'flex', background: 'rgba(15, 23, 42, 0.8)', padding: '0.25rem', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
            <button
              onClick={() => setViewMode('grid')}
              style={{
                background: viewMode === 'grid' ? 'var(--primary)' : 'transparent',
                color: viewMode === 'grid' ? 'white' : 'var(--text-muted)',
                border: 'none',
                padding: '0.4rem 0.6rem',
                borderRadius: '6px',
                cursor: 'pointer',
              }}
              title="Grid View"
            >
              <LayoutGrid size={18} />
            </button>
            <button
              onClick={() => setViewMode('table')}
              style={{
                background: viewMode === 'table' ? 'var(--primary)' : 'transparent',
                color: viewMode === 'table' ? 'white' : 'var(--text-muted)',
                border: 'none',
                padding: '0.4rem 0.6rem',
                borderRadius: '6px',
                cursor: 'pointer',
              }}
              title="Table View"
            >
              <List size={18} />
            </button>
          </div>

          {/* Refresh Button */}
          <button
            className="btn-primary"
            onClick={onRefresh}
            disabled={loading}
            id="refresh-resumes-btn"
          >
            <RefreshCw size={16} className={loading ? 'loading-spinner' : ''} />
            <span>Fetch</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div className="glass-card empty-state">
          <RefreshCw size={48} className="loading-spinner empty-icon" color="var(--primary)" />
          <h3>Scanning Gmail for Candidate Resumes...</h3>
          <p>Analyzing emails with attachments and parsing candidate headers</p>
        </div>
      ) : filteredResumes.length === 0 ? (
        <div className="glass-card empty-state">
          <FileText size={48} className="empty-icon" />
          <h3>No Resume Candidates Found</h3>
          <p>Try refreshing or checking if your connected Gmail has emails with attachments.</p>
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid View */
        <div className="candidate-grid">
          {filteredResumes.map((candidate, idx) => (
            <div key={idx} className="glass-card candidate-card">
              <div>
                <div className="candidate-header">
                  <div className="avatar-circle">
                    {getInitials(candidate.name)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="candidate-name" title={candidate.name}>
                      {candidate.name}
                    </div>
                    <div className="candidate-email" title={candidate.email}>
                      {candidate.email}
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                    <Briefcase size={14} />
                    <span>Inferred Position:</span>
                  </div>
                  <span className="badge-role">
                    {candidate.role !== 'N/A' ? candidate.role : 'General Application'}
                  </span>
                </div>
              </div>

              {/* Attachments list */}
              <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '0.9rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-dim)', fontSize: '0.8rem', marginBottom: '0.5rem' }}>
                  <Paperclip size={14} />
                  <span>Attachments ({candidate.attachments?.length || 0}):</span>
                </div>
                <div>
                  {candidate.attachments && candidate.attachments.length > 0 ? (
                    candidate.attachments.map((att, aIdx) => (
                      <div key={aIdx} className="badge-attachment" title={att.filename}>
                        <FileText size={14} />
                        <span style={{ maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {att.filename}
                        </span>
                        <span style={{ opacity: 0.7, fontSize: '0.75rem' }}>
                          ({formatFileSize(att.size)})
                        </span>
                      </div>
                    ))
                  ) : (
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>No file details parsed</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Table View */
        <div className="glass-card table-wrapper">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Applicant Name</th>
                <th>Sender Email</th>
                <th>Role / Position</th>
                <th>Attachments</th>
              </tr>
            </thead>
            <tbody>
              {filteredResumes.map((candidate, idx) => (
                <tr key={idx}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div className="avatar-circle" style={{ width: '36px', height: '36px', fontSize: '0.9rem' }}>
                        {getInitials(candidate.name)}
                      </div>
                      <span style={{ fontWeight: 600 }}>{candidate.name}</span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{candidate.email}</td>
                  <td>
                    <span className="badge-role">
                      {candidate.role !== 'N/A' ? candidate.role : 'General Application'}
                    </span>
                  </td>
                  <td>
                    {candidate.attachments && candidate.attachments.length > 0 ? (
                      candidate.attachments.map((att, aIdx) => (
                        <div key={aIdx} className="badge-attachment">
                          <FileText size={12} />
                          <span>{att.filename}</span>
                          <span style={{ opacity: 0.7 }}>({formatFileSize(att.size)})</span>
                        </div>
                      ))
                    ) : (
                      <span style={{ color: 'var(--text-dim)' }}>None</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ResumeExtractor;
