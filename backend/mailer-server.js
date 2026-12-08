const http = require('http');
const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');

// Load .env manually (zero extra dependencies)
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf8').split(/\r?\n/).forEach((line) => {
    const match = line.match(/^\s*([^#=\s]+)\s*=\s*(.*)\s*$/);
    if (match) {
      const key = match[1];
      let val = match[2].trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) process.env[key] = val;
    }
  });
}

const PORT = process.env.MAILER_PORT || 5000;
const GMAIL_USER = process.env.GMAIL_USER || '';
const GMAIL_APP_PASSWORD = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');
const SYNC_DIR = path.join(__dirname, 'data');
const SYNC_FILE = path.join(SYNC_DIR, 'hospital-state.json');

const readSyncState = () => {
  try {
    if (fs.existsSync(SYNC_FILE)) {
      return JSON.parse(fs.readFileSync(SYNC_FILE, 'utf8') || '{}');
    }
  } catch (e) {}
  return {};
};

const writeSyncState = (state) => {
  try {
    if (!fs.existsSync(SYNC_DIR)) fs.mkdirSync(SYNC_DIR, { recursive: true });
    fs.writeFileSync(SYNC_FILE, JSON.stringify(state, null, 2), 'utf8');
  } catch (e) {}
};

const sendJson = (res, statusCode, payload) => {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(payload));
};

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    return res.end();
  }

  if (req.method === 'GET' && req.url === '/api/health') {
    return sendJson(res, 200, {
      status: 'ok',
      configured: Boolean(GMAIL_USER && GMAIL_APP_PASSWORD && !GMAIL_USER.includes('your-gmail'))
    });
  }

  if (req.method === 'GET' && req.url === '/api/sync') {
    return sendJson(res, 200, { status: 'ok', data: readSyncState() });
  }

  if (req.method === 'POST' && req.url === '/api/sync') {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => {
      try {
        const incoming = JSON.parse(body || '{}');
        const current = readSyncState();
        const merged = { ...current };
        Object.keys(incoming).forEach((k) => {
          if (incoming[k] !== undefined && incoming[k] !== null && incoming[k] !== '') {
            merged[k] = incoming[k];
          }
        });
        writeSyncState(merged);
        return sendJson(res, 200, { status: 'ok', data: merged });
      } catch (err) {
        return sendJson(res, 400, { status: 'error', message: err.message });
      }
    });
    return;
  }

  if (req.method === 'POST' && req.url === '/api/send-otp') {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', async () => {
      try {
        const { to, name, userId, otpCode } = JSON.parse(body || '{}');
        if (!to || !otpCode) {
          return sendJson(res, 400, { status: 'error', message: 'Recipient email and otpCode are required.' });
        }

        if (!GMAIL_USER || !GMAIL_APP_PASSWORD || GMAIL_USER.includes('your-gmail')) {
          return sendJson(res, 503, {
            status: 'not_configured',
            message: 'Gmail SMTP credentials are not configured in backend/.env yet.'
          });
        }

        const transporter = nodemailer.createTransport({
          service: 'gmail',
          auth: {
            user: GMAIL_USER,
            pass: GMAIL_APP_PASSWORD
          }
        });

        await transporter.sendMail({
          from: `"ShasthoPulse Security" <${GMAIL_USER}>`,
          to,
          subject: `Your Password Reset OTP: ${otpCode} — ShasthoPulse`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 520px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px;">
              <h2 style="color: #0f766e; margin-top: 0;">ShasthoPulse Password Reset</h2>
              <p>Hello <strong>${name || 'Member'}</strong> (${userId || ''}),</p>
              <p>Use the following 6-digit verification code to reset your password. This code is valid for 10 minutes:</p>
              <div style="background: #f0fdfa; border: 1px solid #99f6e4; padding: 16px; text-align: center; border-radius: 12px; margin: 20px 0;">
                <span style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #0f172a;">${otpCode}</span>
              </div>
              <p style="font-size: 12px; color: #64748b;">If you did not request this, please ignore this email.</p>
            </div>
          `
        });

        console.log(`✅ Real OTP email sent to ${to}`);
        return sendJson(res, 200, { status: 'success', message: `OTP sent to ${to}` });
      } catch (err) {
        console.error('❌ Failed to send email:', err.message);
        return sendJson(res, 500, { status: 'error', message: err.message });
      }
    });
    return;
  }

  sendJson(res, 404, { status: 'error', message: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`📧 ShasthoPulse Mailer Server running on http://localhost:${PORT}`);
});
