import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import GmailIntegration from './components/GmailIntegration';
import TestPage from './pages/TestPage';
import { 
  checkHealth, 
  getGmailSaaSStatus,
  disconnectGmailSaaS,
  testGmailSaaSConnection,
  getConnectGmailRedirectUrl,
  fetchEmails, 
  fetchResumes 
} from './services/api';

// Check if candidate test page route
const testMatch = window.location.pathname.match(/^\/test\/([a-f0-9]{64})$/);
if (testMatch) {
  // Render public test page directly - no auth needed
  const token = testMatch[1];
  const root = document.getElementById('root');
  import('react-dom/client').then(({ createRoot }) => {
    createRoot(root).render(<TestPage token={token} />);
  });
}

export function App() {
  const [backendOnline, setBackendOnline] = useState(false);
  const [gmailStatus, setGmailStatus] = useState({ connected: false, email: '' });
  const [resumesCount, setResumesCount] = useState(0);
  const [emailsCount, setEmailsCount] = useState(0);
  const [loadingHealth, setLoadingHealth] = useState(false);
  const [loadingGmail, setLoadingGmail] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [notification, setNotification] = useState(null);

  // Show Toast Notification
  const showToast = (message, type = 'info') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Initial Health Check, URL params check, & Gmail OAuth status fetch
  useEffect(() => {
    initApp();
  }, []);

  const initApp = async () => {
    setLoadingHealth(true);
    const health = await checkHealth();
    setBackendOnline(health.success);
    
    // Check if returning from Google OAuth Callback redirect
    const searchParams = new URLSearchParams(window.location.search);
    const connectedParam = searchParams.get('connected');
    const emailParam = searchParams.get('email');
    const errorParam = searchParams.get('error');

    if (connectedParam === 'true' && emailParam) {
      showToast(`✓ Gmail connected: ${decodeURIComponent(emailParam)}`, 'success');
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (errorParam) {
      showToast(`❌ OAuth Error: ${decodeURIComponent(errorParam)}`, 'error');
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    if (health.success) {
      loadGmailStatus();
    } else {
      showToast('Backend offline! Make sure backend server is running on port 5000.', 'error');
    }
    setLoadingHealth(false);
  };

  // Load SaaS Gmail Connection Status (Uses authenticated req.user context)
  const loadGmailStatus = async () => {
    setLoadingGmail(true);
    const status = await getGmailSaaSStatus();
    setGmailStatus(status);

    if (status.connected) {
      loadCounts();
    } else {
      setResumesCount(0);
      setEmailsCount(0);
    }
    setLoadingGmail(false);
  };

  const loadCounts = async () => {
    const resResumes = await fetchResumes(50);
    if (resResumes.success) {
      setResumesCount(resResumes.count || 0);
    }
    const testRes = await testGmailSaaSConnection();
    if (testRes.connected && (testRes.messageCount || testRes.messagesTotal)) {
      setEmailsCount(testRes.messageCount || testRes.messagesTotal || 0);
    }
  };

  // Listen for OAuth Popup PostMessage completion
  useEffect(() => {
    const handleOAuthMessage = (event) => {
      if (event.data?.type === 'GMAIL_CONNECTED') {
        showToast(`✓ Gmail connected: ${event.data.email}`, 'success');
        loadGmailStatus();
        setIsDrawerOpen(false); // Auto close drawer after successful login
      } else if (event.data?.type === 'GMAIL_ERROR') {
        showToast(`❌ Connection Failed: ${event.data.error}`, 'error');
      }
    };
    window.addEventListener('message', handleOAuthMessage);
    return () => window.removeEventListener('message', handleOAuthMessage);
  }, []);

  // Trigger Google OAuth Web Server Flow via Popup Window
  const handleConnectGmail = () => {
    const url = getConnectGmailRedirectUrl();
    const width = 550;
    const height = 650;
    const left = window.screen.width / 2 - width / 2;
    const top = window.screen.height / 2 - height / 2;
    window.open(url, 'Connect Gmail', `width=${width},height=${height},top=${top},left=${left}`);
  };

  // Disconnect & Revoke Gmail OAuth Connection
  const handleDisconnectGmail = async () => {
    setLoadingGmail(true);
    const result = await disconnectGmailSaaS();
    if (result.success) {
      setGmailStatus({ connected: false, email: '' });
      showToast('Gmail account disconnected and token revoked successfully.', 'info');
      setIsDrawerOpen(false);
    } else {
      showToast(result.message || 'Failed to disconnect Gmail', 'error');
    }
    setLoadingGmail(false);
  };

  // Test Gmail API Connection
  const handleTestGmailConnection = async () => {
    setLoadingGmail(true);
    const result = await testGmailSaaSConnection();
    if (result.connected) {
      showToast(`✓ Gmail API Verified: ${result.email} (${result.messagesTotal} messages)`, 'success');
    } else {
      showToast(result.error || 'Gmail Connection Test Failed', 'error');
    }
    setLoadingGmail(false);
  };

  return (
    <div className="app-shell">
      {/* Toast Notification Banner */}
      {notification && (
        <div
          style={{
            position: 'fixed',
            bottom: '2rem',
            right: '2rem',
            zIndex: 2000,
            padding: '0.9rem 1.5rem',
            borderRadius: '12px',
            background: notification.type === 'error' ? 'rgba(244, 63, 94, 0.9)' : 'rgba(16, 185, 129, 0.9)',
            color: 'white',
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.4)',
            backdropFilter: 'blur(10px)',
            fontWeight: 600,
            fontSize: '0.9rem',
            animation: 'fadeIn 0.3s ease',
          }}
        >
          {notification.message}
        </div>
      )}

      {/* Top Full Width Header with Right Side User Icon */}
      <Navbar
        gmailStatus={gmailStatus}
        onToggleDrawer={() => setIsDrawerOpen(!isDrawerOpen)}
        isDrawerOpen={isDrawerOpen}
      />

      {/* Slide-Over Right Drawer Component */}
      <GmailIntegration
        status={gmailStatus}
        loading={loadingGmail}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onConnect={handleConnectGmail}
        onDisconnect={handleDisconnectGmail}
        onTest={handleTestGmailConnection}
      />

      <div className="app-container">
        <main style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Main Metrics Overview - Rendered after Gmail connection */}
          {gmailStatus.connected ? (
            <Dashboard
              gmailProfile={{ email: gmailStatus.email }}
              resumesCount={resumesCount}
              emailsCount={emailsCount}
            />
          ) : (
            /* Welcome Hero State when Gmail is not connected */
            <div 
              className="glass-card"
              style={{
                textAlign: 'center',
                padding: '4rem 2rem',
                margin: '2rem auto',
                maxWidth: '600px',
                background: '#FFFFFF',
                borderRadius: '24px',
                border: '1px solid #E2E8F0',
                boxShadow: '0 20px 40px -15px rgba(0, 0, 0, 0.04)'
              }}
            >
              <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0F172A', marginBottom: '0.5rem' }}>
                HR Gmail Resume Extractor
              </h2>
              <p style={{ color: '#64748B', fontSize: '0.95rem', margin: '0 0 2rem 0', lineHeight: 1.6 }}>
                Connect your company Gmail account to automatically extract candidate resumes and parse incoming application emails directly into your dashboard.
              </p>
              <button
                onClick={() => setIsDrawerOpen(true)}
                className="btn-primary"
                style={{ 
                  borderRadius: '50px', 
                  padding: '0.85rem 2rem', 
                  fontSize: '1rem', 
                  fontWeight: 700,
                  boxShadow: '0 8px 20px -4px rgba(79, 70, 229, 0.35)',
                  cursor: 'pointer'
                }}
              >
                Connect Gmail Account
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
