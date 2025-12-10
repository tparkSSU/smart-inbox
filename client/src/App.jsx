import { useState, useEffect } from 'react'
import Inbox from './components/Inbox'
import EmailDetail from './components/EmailDetail'

function App() {
  const [emails, setEmails] = useState([]);
  const [selectedEmailId, setSelectedEmailId] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchEmails = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/emails');
      const data = await res.json();
      setEmails(data);
    } catch (err) {
      console.error("Failed to fetch emails", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmails();
  }, []);

  const handleSelectEmail = (id) => {
    setSelectedEmailId(id);
  };

  const handleDraftSent = () => {
    // Refresh list to show status change
    fetchEmails();
  };

  const selectedEmail = emails.find(e => e.id === selectedEmailId);

  return (
    <div className="app-container">
      <div className="sidebar glass-panel">
        <header className="sidebar-header">
          <h1>Smart Inbox</h1>
        </header>
        <Inbox
          emails={emails}
          selectedId={selectedEmailId}
          onSelect={handleSelectEmail}
          loading={loading}
        />
      </div>
      <main className="main-content">
        {selectedEmail ? (
          <EmailDetail
            email={selectedEmail}
            onReplySent={handleDraftSent}
          />
        ) : (
          <div className="empty-state">
            Select an email to view details
          </div>
        )}
      </main>
    </div>
  )
}

export default App
