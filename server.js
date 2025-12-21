const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const cors = require('cors');
const helmet = require('helmet').default;
const nodemailer = require('nodemailer');

const app = express();
const port = Number(process.env.PORT) || 8080;

// Security Middleware
app.use(helmet({
  contentSecurityPolicy: false, // Disabled for simplicity in development
}));

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cors());
app.use(express.static(path.join(__dirname)));

// SQLite Connection
const DB_PATH = process.env.DB_PATH || './portfolio.db';
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Database connection failed: ' + err.message);
  } else {
    console.log('Connected to SQLite database');
    // Create table directly
    db.run(`CREATE TABLE IF NOT EXISTS contacts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
      if (err) console.error('Error creating table:', err.message);
    });
  }
});

// Email Transporter configuration
const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Verify transporter connection
if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
  transporter.verify((error, success) => {
    if (error) {
      console.error('❌ Email Transporter Error:', error.message);
    } else {
      console.log('✅ Email Transporter is ready');
    }
  });
}

// Helper for promise
const dbRun = (sql, params) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
};


// Basic Auth Middleware
const auth = require('basic-auth');
const authMiddleware = (req, res, next) => {
  const user = auth(req);
  const ADMIN_USER = process.env.ADMIN_USER || 'admin';
  const ADMIN_PASS = process.env.ADMIN_PASS || 'password';

  if (!user || user.name !== ADMIN_USER || user.pass !== ADMIN_PASS) {
    res.set('WWW-Authenticate', 'Basic realm="Admin Area"');
    return res.status(401).send('Authentication required.');
  }
  return next();
};

// Admin endpoint to get all contacts
app.get('/api/contacts', authMiddleware, (req, res) => {
  db.all('SELECT * FROM contacts ORDER BY created_at DESC', [], (err, rows) => {
    if (err) {
      console.error('Error fetching contacts:', err.message);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json({ success: true, count: rows.length, data: rows });
  });
});

// API endpoint to handle form submission
app.post('/submit-contact', async (req, res) => {
  try {
    let { name, email, subject, message } = req.body;

    // Sanitize inputs
    name = name?.trim();
    email = email?.trim();
    subject = subject?.trim();
    message = message?.trim();

    // Validation
    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address'
      });
    }

    // Insert into database
    const result = await dbRun(
      'INSERT INTO contacts (name, email, subject, message) VALUES (?, ?, ?, ?)',
      [name, email, subject, message]
    );

    // Send email notification (optional/background)
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      // 1. Alert to Admin
      const adminMailOptions = {
        from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
        to: process.env.EMAIL_TO || process.env.EMAIL_USER,
        subject: `🚀 ${subject || 'New Contact'} from ${name}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
            <h2 style="color: #156bd4;">New Portfolio Inquiry</h2>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Subject:</strong> ${subject || 'N/A'}</p>
            <div style="background: #f9f9f9; padding: 15px; border-left: 4px solid #156bd4; margin: 20px 0;">
              <p style="margin: 0;">${message}</p>
            </div>
            <hr style="border: none; border-top: 1px solid #eee;">
            <p style="font-size: 12px; color: #888;">This message was sent from your portfolio dashboard.</p>
          </div>
        `
      };

      // 2. Auto-reply to Client
      const clientMailOptions = {
        from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
        to: email,
        subject: `Thank you for reaching out, ${name.split(' ')[0]}!`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; text-align: center; border: 1px solid #eee; border-radius: 10px;">
            <h1 style="color: #156bd4;">Hello!</h1>
            <p>Thanks for getting in touch. I've received your message and will get back to you as soon as possible.</p>
            <div style="margin: 30px 0;">
              <a href="https://anilchaudhary23.com.np" style="background: #156bd4; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Visit My Portfolio</a>
            </div>
            <p style="color: #888;">Best Regards,<br><strong>Anil Chaudhary</strong></p>
          </div>
        `
      };

      // Send Admin Alert
      transporter.sendMail(adminMailOptions, (error, info) => {
        if (error) console.error('Admin Email failed:', error);
        else console.log('Admin alert sent:', info.response);
      });

      // Send Client Confirmation
      transporter.sendMail(clientMailOptions, (error, info) => {
        if (error) console.error('Client Auto-reply failed:', error);
      });
    }

    console.log('Contact form data saved successfully', result.lastID);
    res.status(201).json({
      success: true,
      message: 'Your message has been sent successfully!'
    });
  } catch (err) {
    console.error('Error inserting data: ' + err.message);
    res.status(500).json({
      success: false,
      message: 'Error saving your message. Please try again later.'
    });
  }
});

// Serve the main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Admin Route
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin.html'));
});

// Health check for Koyeb
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Start server
const server = app.listen(port, '0.0.0.0', () => {
  console.log(`Server running on port ${port}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('Shutting down server');
  db.close(() => {
    console.log('Database connection closed.');
    server.close(() => {
      process.exit(0);
    });
  });
});