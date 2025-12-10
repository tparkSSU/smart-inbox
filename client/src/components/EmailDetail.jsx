import { useState, useEffect } from 'react';

function EmailDetail({ email, onReplySent }) {
    const [draft, setDraft] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [isSending, setIsSending] = useState(false);

    // Reset draft when email changes
    useEffect(() => {
        setDraft(email.reply_draft || '');
    }, [email]);

    const handleGenerateValues = async () => {
        setIsGenerating(true);
        try {
            const res = await fetch('http://localhost:3000/api/generate-reply', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    emailId: email.id,
                    context: email.subject + "\n" + email.body
                })
            });
            const data = await res.json();
            setDraft(data.reply);

            // Auto-save draft
            await fetch(`http://localhost:3000/api/emails/${email.id}/draft`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ draft: data.reply })
            });
        } catch (err) {
            console.error("Error generating draft:", err);
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSend = async () => {
        setIsSending(true);
        try {
            await fetch(`http://localhost:3000/api/emails/${email.id}/send`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ draft })
            });
            onReplySent();
        } catch (err) {
            console.error("Error sending reply:", err);
        } finally {
            setIsSending(false);
        }
    };

    return (
        <>
            <div className="email-detail-header">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 style={{ margin: 0 }}>{email.subject}</h2>
                    <span className={`badge ${email.status}`}>{email.status}</span>
                </div>
                <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
                    From: {email.customer_name} &lt;{email.customer_email}&gt;
                </p>
            </div>

            <div className="email-detail-body">
                <div style={{ whiteSpace: 'pre-wrap' }}>{email.body}</div>

                <div className="ai-draft-panel">
                    <div className="ai-header">
                        <span className="ai-badge">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M12 2L14.4 7.2L20 8L15.6 11.8L17 17.2L12 14.4L7 17.2L8.4 11.8L4 8L9.6 7.2L12 2Z" fill="currentColor" />
                            </svg>
                            AI ASSISTANT
                        </span>
                        {email.status !== 'replied' && (
                            <button
                                className="btn-secondary"
                                onClick={handleGenerateValues}
                                disabled={isGenerating}
                                style={{ fontSize: '0.8rem', padding: '4px 12px' }}
                            >
                                {isGenerating ? 'Generating...' : 'Generate Draft'}
                            </button>
                        )}
                    </div>

                    {email.status === 'replied' ? (
                        <div style={{ background: 'rgba(34, 197, 94, 0.1)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(34, 197, 94, 0.2)' }}>
                            <p style={{ margin: 0, color: '#4ade80', fontSize: '0.9rem', fontWeight: 600 }}>Replied on {new Date().toLocaleDateString()}</p>
                            <p style={{ color: 'var(--text-secondary)', marginTop: '8px', fontSize: '0.9rem', whiteSpace: 'pre-wrap' }}>{email.reply_draft}</p>
                        </div>
                    ) : (
                        <textarea
                            className="draft-textarea"
                            placeholder="Click 'Generate Draft' or type your reply here..."
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                        />
                    )}

                    {email.status !== 'replied' && (
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                            <button className="btn-primary" onClick={handleSend} disabled={isSending || !draft}>
                                {isSending ? 'Sending...' : 'Send Reply'}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

export default EmailDetail;
