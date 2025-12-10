const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Database Connection
const dbPath = path.resolve(__dirname, '../db/database.sqlite');
const db = new Database(dbPath, { verbose: console.log });

// Prepare Statements
const getEmailsStmt = db.prepare('SELECT e.*, c.name as customer_name, c.email as customer_email FROM emails e JOIN customers c ON e.customer_id = c.id ORDER BY received_at DESC');
const getEmailStmt = db.prepare('SELECT * FROM emails WHERE id = ?');
const updateEmailStatusStmt = db.prepare('UPDATE emails SET status = ?, reply_draft = ? WHERE id = ?');
const saveDraftStmt = db.prepare('UPDATE emails SET reply_draft = ? WHERE id = ?');


// --- API Endpoints ---

// Get all emails
app.get('/api/emails', (req, res) => {
    try {
        const emails = getEmailsStmt.all();
        res.json(emails);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Mock AI Service for drafting replies
app.post('/api/generate-reply', (req, res) => {
    const { emailId, context } = req.body;

    // Simple heuristic/template based "AI"
    let suggestedReply = "";

    if (context && context.toLowerCase().includes('order')) {
        suggestedReply = "Hi there,\n\nThanks for reaching out about your order. I've checked the status and it is currently being processed. You should receive a tracking number within 24 hours.\n\nBest,\nSupport Team";
    } else if (context && context.toLowerCase().includes('appointment')) {
        suggestedReply = "Hello,\n\nWe can certainly help you reschedule. structure. Please let us know what time works best for you on Wednesday.\n\nRegards,\nScheduling Team";
    } else if (context && context.toLowerCase().includes('ship')) {
        suggestedReply = "Hi,\n\nYes, we do ship internationally, including to Japan! Shipping usually takes 7-10 business days.\n\nThanks,\nSales";
    } else {
        suggestedReply = "Hello,\n\nThank you for your message. We are looking into your inquiry and will get back to you shortly.\n\nBest,\nTeam";
    }

    // Simulate latency
    setTimeout(() => {
        res.json({ reply: suggestedReply });
    }, 1000);
});

// Draft/Update Reply
app.post('/api/emails/:id/draft', (req, res) => {
    const { draft } = req.body;
    const { id } = req.params;
    try {
        saveDraftStmt.run(draft, id);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Send Reply (Mark as replied)
app.post('/api/emails/:id/send', (req, res) => {
    const { draft } = req.body;
    const { id } = req.params;
    try {
        updateEmailStatusStmt.run('replied', draft, id);
        // In a real app, we would actually send the email here (SMTP/Ses etc)
        res.json({ success: true, message: "Email sent successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
