import { neon } from '@neondatabase/serverless';

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-App-Password');
  if (req.method === 'OPTIONS') return res.status(204).end();

  const reqPass = process.env.APP_PASSWORD || '';
  if (reqPass && (req.headers['x-app-password'] || '') !== reqPass) {
    return res.status(401).json({ configured: true, error: 'Unauthorized' });
  }

  const dbUrl = process.env.POSTGRES_URL || process.env.DATABASE_URL || '';
  if (!dbUrl) return res.status(200).json({ configured: false, provider: 'local' });

  const rawKey = String((req.query && req.query.key) || 'default_athlete').trim();
  const vaultKey = rawKey.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64) || 'default_athlete';

  try {
    const sql = neon(dbUrl);
    await sql`CREATE TABLE IF NOT EXISTS user_vault (vault_key TEXT PRIMARY KEY, payload JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;

    if (req.method === 'GET') {
      const rows = await sql`SELECT payload, updated_at FROM user_vault WHERE vault_key = ${vaultKey} LIMIT 1`;
      return res.status(200).json({ configured: true, provider: 'vercel-postgres', data: rows[0]?.payload || null, updatedAt: rows[0]?.updated_at || null });
    }
    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
      const payload = JSON.stringify(body.data || {});
      await sql`INSERT INTO user_vault (vault_key, payload, updated_at) VALUES (${vaultKey}, ${payload}::jsonb, NOW()) ON CONFLICT (vault_key) DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()`;
      return res.status(200).json({ configured: true, provider: 'vercel-postgres', saved: true, updatedAt: new Date().toISOString() });
    }
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ configured: true, provider: 'vercel-postgres', error: err.message || 'Database error' });
  }
}
