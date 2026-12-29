import { neon } from '@neondatabase/serverless';
import crypto from 'node:crypto';

function hashPassword(password, salt) {
  const s = salt || crypto.randomBytes(16).toString('hex');
  const h = crypto.scryptSync(String(password), s, 32).toString('hex');
  return `${s}:${h}`;
}

function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, orig] = stored.split(':');
  const test = crypto.scryptSync(String(password || ''), salt, 32).toString('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(orig, 'hex'), Buffer.from(test, 'hex'));
  } catch {
    return false;
  }
}

function cleanUser(raw) {
  return String(raw || 'sanket').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '_').slice(0, 40) || 'sanket';
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-App-Password, X-User-Name');
  if (req.method === 'OPTIONS') return res.status(204).end();

  const dbUrl = process.env.POSTGRES_URL || process.env.DATABASE_URL || '';
  if (!dbUrl) return res.status(200).json({ configured: false, provider: 'local' });

  const sql = neon(dbUrl);

  try {
    await sql`CREATE TABLE IF NOT EXISTS users (username TEXT PRIMARY KEY, pass_hash TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
    await sql`CREATE TABLE IF NOT EXISTS user_vault (vault_key TEXT PRIMARY KEY, payload JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;

    const action = req.query && req.query.action ? String(req.query.action) : '';
    const body = req.method === 'POST'
      ? (typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {}))
      : {};

    if (req.method === 'POST' && action === 'login') {
      const username = cleanUser(body.username);
      const password = String(body.password || '');
      if (password.length < 4) return res.status(400).json({ ok: false, error: 'Password must be at least 4 characters.' });
      const existing = await sql`SELECT username, pass_hash FROM users WHERE username = ${username} LIMIT 1`;
      if (existing.length > 0) {
        if (!verifyPassword(password, existing[0].pass_hash)) return res.status(401).json({ ok: false, error: 'Incorrect password for ' + username });
        return res.status(200).json({ ok: true, created: false, username });
      }
      const passHash = hashPassword(password);
      await sql`INSERT INTO users (username, pass_hash) VALUES (${username}, ${passHash})`;
      if (username === 'sanket') {
        const hasSanket = await sql`SELECT 1 FROM user_vault WHERE vault_key = 'sanket' LIMIT 1`;
        if (!hasSanket.length) {
          const legacy = await sql`SELECT payload FROM user_vault WHERE vault_key = 'default_athlete' LIMIT 1`;
          if (legacy.length) await sql`INSERT INTO user_vault (vault_key, payload, updated_at) VALUES ('sanket', ${JSON.stringify(legacy[0].payload)}::jsonb, NOW()) ON CONFLICT (vault_key) DO NOTHING`;
        }
      }
      return res.status(200).json({ ok: true, created: true, username });
    }

    const rawKey = (req.headers['x-user-name']) || (req.query && req.query.key) || 'sanket';
    const vaultKey = cleanUser(rawKey === 'default_athlete' ? 'sanket' : rawKey);
    const providedPass = String(req.headers['x-app-password'] || '');

    const userRows = await sql`SELECT pass_hash FROM users WHERE username = ${vaultKey} LIMIT 1`;
    if (userRows.length > 0) {
      if (!verifyPassword(providedPass, userRows[0].pass_hash)) return res.status(401).json({ configured: true, error: 'Locked: enter password for ' + vaultKey });
    } else if (process.env.APP_PASSWORD && providedPass !== process.env.APP_PASSWORD) {
      return res.status(401).json({ configured: true, error: 'Unauthorized' });
    }

    if (req.method === 'GET') {
      let rows = await sql`SELECT payload, updated_at FROM user_vault WHERE vault_key = ${vaultKey} LIMIT 1`;
      if (!rows.length && vaultKey === 'sanket') rows = await sql`SELECT payload, updated_at FROM user_vault WHERE vault_key = 'default_athlete' LIMIT 1`;
      return res.status(200).json({ configured: true, provider: 'vercel-postgres', username: vaultKey, hasPassword: userRows.length > 0, data: rows[0]?.payload || null, updatedAt: rows[0]?.updated_at || null });
    }

    if (req.method === 'POST') {
      const payload = JSON.stringify(body.data || {});
      await sql`INSERT INTO user_vault (vault_key, payload, updated_at) VALUES (${vaultKey}, ${payload}::jsonb, NOW()) ON CONFLICT (vault_key) DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()`;
      return res.status(200).json({ configured: true, provider: 'vercel-postgres', username: vaultKey, saved: true, updatedAt: new Date().toISOString() });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ configured: true, provider: 'vercel-postgres', error: err.message || 'Database error' });
  }
}
