import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Briefcase, 
  MapPin, 
  Calendar, 
  Award, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  Plus, 
  RefreshCw, 
  Paperclip,
  ChevronDown,
  ChevronUp,
  X
} from 'lucide-react';
import { getJobs, createJob, findCandidates } from '../services/api';

export const CandidateFinder = ({ onShowToast }) => {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [searching, setSearching] = useState(false);
  const [candidates, setCandidates] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [expandedCandidate, setExpandedCandidate] = useState(null);
  
  // Create Job Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newJobForm, setNewJobForm] = useState({
    jobTitle: '',
    experienceMin: 0,
    experienceMax: 2,
    skills: '',
    location: 'Indore',
    hiringStartDate: '2026-08-11',
  });

  useEffect(() => {
    loadJobsList();
  }, []);

  const loadJobsList = async () => {
    setLoadingJobs(true);
    const res = await getJobs();
    if (res.success && Array.isArray(res.jobs) && res.jobs.length > 0) {
      setJobs(res.jobs);
      setSelectedJob(res.jobs[0]);
    }
    setLoadingJobs(false);
  };

  const handleSelectJob = (e) => {
    const id = e.target.value;
    if (id === 'NEW_JOB') {
      setShowCreateModal(true);
      return;
    }
    const found = jobs.find(j => j._id === id);
    if (found) {
      setSelectedJob(found);
      setCandidates([]);
      setHasSearched(false);
    }
  };

  const handleFindCandidates = async () => {
    if (!selectedJob) return;
    setSearching(true);
    setHasSearched(true);
    setCandidates([]);

    const res = await findCandidates(selectedJob._id, selectedJob);

    if (res.success && Array.isArray(res.candidates)) {
      setCandidates(res.candidates);
      if (onShowToast) {
        onShowToast(`Found ${res.candidates.length} candidate applications for ${selectedJob.jobTitle}`, 'success');
      }
    } else {
      if (onShowToast) {
        onShowToast(res.message || 'Failed to search candidate emails', 'error');
      }
    }
    setSearching(false);
  };

  const handleCreateJobSubmit = async (e) => {
    e.preventDefault();
    if (!newJobForm.jobTitle.trim()) return;

    const payload = {
      ...newJobForm,
      skills: newJobForm.skills ? newJobForm.skills.split(',').map(s => s.trim()) : [],
    };

    const res = await createJob(payload);
    if (res.success && res.job) {
      setJobs([res.job, ...jobs]);
      setSelectedJob(res.job);
      setShowCreateModal(false);
      if (onShowToast) onShowToast(`Created job opening "${res.job.jobTitle}"`, 'success');
      // Reset form
      setNewJobForm({
        jobTitle: '',
        experienceMin: 0,
        experienceMax: 2,
        skills: '',
        location: 'Indore',
        hiringStartDate: '2026-08-11',
      });
    } else {
      if (onShowToast) onShowToast(res.message || 'Failed to create job', 'error');
    }
  };

  const getMatchBadgeStyle = (status, score) => {
    if (score >= 90 || status === 'STRONG_MATCH') {
      return { bg: '#ECFDF5', color: '#059669', border: '#A7F3D0', label: 'Strong Match' };
    }
    if (score >= 75 || status === 'GOOD_MATCH') {
      return { bg: '#EEF2FF', color: '#4F46E5', border: '#C7D2FE', label: 'Good Match' };
    }
    if (score >= 60 || status === 'POSSIBLE_MATCH') {
      return { bg: '#FFFBEB', color: '#D97706', border: '#FDE68A', label: 'Possible Match' };
    }
    return { bg: '#F1F5F9', color: '#64748B', border: '#E2E8F0', label: 'Low Match' };
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', width: '100%' }}>
      {/* 1. Job Opening Selection Card */}
      <div 
        className="glass-card"
        style={{
          background: '#FFFFFF',
          borderRadius: '20px',
          padding: '2rem',
          border: '1px solid #E2E8F0',
          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.5rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800, color: '#0F172A' }}>
              Select Job Opening
            </h2>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            id="create-new-job-btn"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.55rem 1rem',
              background: '#EEF2FF',
              color: '#4F46E5',
              border: '1px solid #C7D2FE',
              borderRadius: '10px',
              fontWeight: 700,
              fontSize: '0.85rem',
              cursor: 'pointer'
            }}
          >
            <Plus size={16} />
            <span>New Job Opening</span>
          </button>
        </div>

        {/* Job Dropdown Selector */}
        <div style={{ width: '100%' }}>
          <select
            value={selectedJob?._id || ''}
            onChange={handleSelectJob}
            id="job-opening-select"
            style={{
              width: '100%',
              padding: '0.85rem 1.25rem',
              fontSize: '1rem',
              fontWeight: 700,
              color: '#0F172A',
              background: '#F8FAFC',
              border: '1.5px solid #CBD5E1',
              borderRadius: '12px',
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            {jobs.map(j => (
              <option key={j._id} value={j._id}>
                {j.jobTitle} ({j.experienceMin}-{j.experienceMax} yrs, {j.location})
              </option>
            ))}
            <option value="NEW_JOB">+ Create Custom Job Opening...</option>
          </select>
        </div>



        {/* Big Action Button */}
        <button
          className="btn-primary"
          onClick={handleFindCandidates}
          disabled={searching}
          id="find-candidates-action-btn"
          style={{
            width: '100%',
            justifyContent: 'center',
            padding: '1rem',
            fontSize: '1.05rem',
            fontWeight: 800,
            borderRadius: '14px',
            boxShadow: '0 8px 25px -5px rgba(79, 70, 229, 0.35)',
            cursor: searching ? 'not-allowed' : 'pointer'
          }}
        >
          {searching ? (
            <>
              <RefreshCw size={20} className="loading-spinner" />
              <span>Searching Gmail for candidates...</span>
            </>
          ) : (
            <>
              <Search size={20} />
              <span>Find Candidates</span>
            </>
          )}
        </button>
      </div>

      {/* 2. Searching Loader Card */}
      {searching && (
        <div 
          className="glass-card"
          style={{
            background: '#FFFFFF',
            borderRadius: '20px',
            padding: '3rem 2rem',
            textAlign: 'center',
            border: '1px solid #E2E8F0',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '1rem'
          }}
        >
          <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: '#EEF2FF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4F46E5' }}>
            <RefreshCw size={30} className="loading-spinner" />
          </div>
          <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0F172A' }}>
            Searching Gmail for candidates...
          </h3>
          <p style={{ color: '#64748B', fontSize: '0.9rem', maxWidth: '480px', margin: 0, lineHeight: 1.5 }}>
            Scanning your connected inbox messages starting from {new Date(selectedJob.hiringStartDate).toLocaleDateString()}, filtering spam/marketing emails, and evaluating candidate skills against "{selectedJob.jobTitle}".
          </p>
        </div>
      )}

      {/* 3. Candidates Results Section */}
      {hasSearched && !searching && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#0F172A', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Users size={22} color="#4F46E5" />
              <span>Interview Candidates ({candidates.length})</span>
            </h3>
            <span style={{ fontSize: '0.85rem', color: '#64748B', fontWeight: 600 }}>
              Matched for: <strong>{selectedJob?.jobTitle}</strong>
            </span>
          </div>

          {candidates.length === 0 ? (
            <div 
              className="glass-card"
              style={{
                background: '#FFFFFF',
                borderRadius: '20px',
                padding: '3rem 2rem',
                textAlign: 'center',
                border: '1px solid #E2E8F0'
              }}
            >
              <AlertTriangle size={36} color="#F59E0B" style={{ marginBottom: '0.75rem' }} />
              <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', fontWeight: 800, color: '#0F172A' }}>
                No Matching Candidate Applications Found
              </h4>
              <p style={{ color: '#64748B', fontSize: '0.9rem', margin: 0 }}>
                No candidate application emails matching "{selectedJob?.jobTitle}" were found in your inbox after {new Date(selectedJob.hiringStartDate).toLocaleDateString()}.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {candidates.map((cand, index) => {
                const badge = getMatchBadgeStyle(cand.status, cand.matchScore);
                const isExpanded = expandedCandidate === index;

                return (
                  <div
                    key={index}
                    className="glass-card candidate-card-item"
                    style={{
                      background: '#FFFFFF',
                      borderRadius: '16px',
                      padding: '1.5rem',
                      border: '1px solid #E2E8F0',
                      boxShadow: '0 4px 15px rgba(0, 0, 0, 0.03)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '1rem'
                    }}
                  >
                    {/* Top Row: Name, Score Badge, Status */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: badge.bg, color: badge.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.1rem' }}>
                          {cand.name ? cand.name.charAt(0).toUpperCase() : 'C'}
                        </div>
                        <div>
                          <h4 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0F172A' }}>
                            {cand.name}
                          </h4>
                          <span style={{ fontSize: '0.82rem', color: '#64748B', fontWeight: 600 }}>
                            {cand.email} {cand.phone !== 'N/A' && `• ${cand.phone}`}
                          </span>
                        </div>
                      </div>

                      {/* Score Badge */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <div 
                          style={{
                            background: badge.bg,
                            color: badge.color,
                            border: `1px solid ${badge.border}`,
                            padding: '0.4rem 0.9rem',
                            borderRadius: '20px',
                            fontWeight: 800,
                            fontSize: '0.9rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.4rem'
                          }}
                        >
                          <Award size={16} />
                          <span>{cand.matchScore}% {badge.label}</span>
                        </div>
                      </div>
                    </div>

                    {/* Middle Info Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', background: '#F8FAFC', padding: '0.85rem 1rem', borderRadius: '12px', border: '1px solid #F1F5F9' }}>
                      <div>
                        <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>Applied Role</span>
                        <p style={{ margin: '0.1rem 0 0 0', fontWeight: 700, fontSize: '0.88rem', color: '#0F172A' }}>{cand.appliedPosition}</p>
                      </div>

                      <div>
                        <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>Experience</span>
                        <p style={{ margin: '0.1rem 0 0 0', fontWeight: 700, fontSize: '0.88rem', color: '#0F172A' }}>{cand.experience} Years</p>
                      </div>

                      <div>
                        <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>Location</span>
                        <p style={{ margin: '0.1rem 0 0 0', fontWeight: 700, fontSize: '0.88rem', color: '#0F172A' }}>{cand.location}</p>
                      </div>
                    </div>

                    {/* Matched Skills Chips */}
                    {Array.isArray(cand.skills) && cand.skills.length > 0 && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: 700 }}>Skills:</span>
                        {cand.skills.map((sk, idx) => (
                          <span key={idx} style={{ background: '#ECFDF5', color: '#059669', border: '1px solid #A7F3D0', fontSize: '0.78rem', fontWeight: 700, padding: '0.2rem 0.65rem', borderRadius: '12px' }}>
                            ✓ {sk}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Bottom Row: Resume Attachment & Score Breakdown Toggle */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.5rem', borderTop: '1px solid #F1F5F9', flexWrap: 'wrap', gap: '0.5rem' }}>
                      {cand.resumeAttachment ? (
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: '#EEF2FF', color: '#4F46E5', padding: '0.4rem 0.85rem', borderRadius: '10px', border: '1px solid #C7D2FE', fontSize: '0.82rem', fontWeight: 700 }}>
                          <Paperclip size={15} />
                          <span>Resume: {cand.resumeAttachment.fileName}</span>
                        </div>
                      ) : (
                        <span style={{ fontSize: '0.8rem', color: '#94A3B8', fontStyle: 'italic' }}>Text application (No PDF attached)</span>
                      )}

                      {Array.isArray(cand.scoreReasons) && cand.scoreReasons.length > 0 && (
                        <button
                          onClick={() => setExpandedCandidate(isExpanded ? null : index)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#4F46E5',
                            fontWeight: 700,
                            fontSize: '0.82rem',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            cursor: 'pointer'
                          }}
                        >
                          <span>Match Score Breakdown</span>
                          {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                        </button>
                      )}
                    </div>

                    {/* Expandable Score Breakdown Details */}
                    {isExpanded && Array.isArray(cand.scoreReasons) && (
                      <div style={{ background: '#F8FAFC', padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid #E2E8F0', fontSize: '0.82rem', color: '#475569', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                        <span style={{ fontWeight: 800, color: '#0F172A', marginBottom: '0.2rem' }}>Score Breakdown Reasons:</span>
                        {cand.scoreReasons.map((reason, rIdx) => (
                          <div key={rIdx} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <CheckCircle2 size={13} color="#10B981" />
                            <span>{reason}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 4. Modal to Create New Custom Job Opening */}
      {showCreateModal && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(15, 23, 42, 0.4)',
            backdropFilter: 'blur(4px)',
            zIndex: 2000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem'
          }}
        >
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: '20px',
              maxWidth: '520px',
              width: '100%',
              padding: '2rem',
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.25rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #E2E8F0', paddingBottom: '0.85rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0F172A' }}>
                Create Job Opening
              </h3>
              <button onClick={() => setShowCreateModal(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateJobSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '0.3rem' }}>Job Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. MERN Stack Developer"
                  value={newJobForm.jobTitle}
                  onChange={e => setNewJobForm({ ...newJobForm, jobTitle: e.target.value })}
                  style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '0.95rem' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '0.3rem' }}>Min Exp (Years)</label>
                  <input
                    type="number"
                    min="0"
                    value={newJobForm.experienceMin}
                    onChange={e => setNewJobForm({ ...newJobForm, experienceMin: parseInt(e.target.value) || 0 })}
                    style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '0.95rem' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '0.3rem' }}>Max Exp (Years)</label>
                  <input
                    type="number"
                    min="0"
                    value={newJobForm.experienceMax}
                    onChange={e => setNewJobForm({ ...newJobForm, experienceMax: parseInt(e.target.value) || 0 })}
                    style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '0.95rem' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '0.3rem' }}>Required Skills (comma separated)</label>
                <input
                  type="text"
                  placeholder="JavaScript, React, Node.js, MongoDB"
                  value={newJobForm.skills}
                  onChange={e => setNewJobForm({ ...newJobForm, skills: e.target.value })}
                  style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '0.95rem' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '0.3rem' }}>Location</label>
                  <input
                    type="text"
                    value={newJobForm.location}
                    onChange={e => setNewJobForm({ ...newJobForm, location: e.target.value })}
                    style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '0.95rem' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '0.3rem' }}>Hiring Start Date</label>
                  <input
                    type="date"
                    value={newJobForm.hiringStartDate}
                    onChange={e => setNewJobForm({ ...newJobForm, hiringStartDate: e.target.value })}
                    style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '0.95rem' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  style={{ flex: 1, padding: '0.75rem', background: '#F1F5F9', color: '#475569', border: 'none', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  style={{ flex: 1, justifyContent: 'center', padding: '0.75rem', borderRadius: '10px', fontWeight: 800 }}
                >
                  Create Job
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CandidateFinder;
