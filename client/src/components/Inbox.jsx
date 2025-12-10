function Inbox({ emails, selectedId, onSelect, loading }) {
    if (loading) {
        return <div style={{ padding: '20px', color: 'var(--text-secondary)' }}>Loading messages...</div>;
    }

    return (
        <div className="email-list">
            {emails.map(email => (
                <div
                    key={email.id}
                    className={`email-item ${selectedId === email.id ? 'active' : ''}`}
                    onClick={() => onSelect(email.id)}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <h3>{email.customer_name}</h3>
                        <span className={`badge ${email.status}`}>{email.status}</span>
                    </div>
                    <p>{email.subject}</p>
                    <div className="email-meta">
                        <span>{new Date(email.received_at).toLocaleDateString()}</span>
                    </div>
                </div>
            ))}
        </div>
    );
}

export default Inbox;
