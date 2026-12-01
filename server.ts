import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Signing secret kept exclusively on server memory if SESSION_SECRET is unset
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

interface ClaimedAdminCredential {
  email: string;
  saltHex: string;
  hashHex: string;
  claimedAt: string;
}

interface TokenPayload {
  sub: string;
  role: 'admin';
  iat: number;
  exp: number;
}

interface LoginAttemptRecord {
  count: number;
  resetAt: number;
}

let claimedAdmin: ClaimedAdminCredential | null = null;
const loginAttempts = new Map<string, LoginAttemptRecord>();

function getEnvAdminPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

function hashPasswordScrypt(password: string, saltHex: string): string {
  return crypto.scryptSync(password, saltHex, 64).toString('hex');
}

function timingSafeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function signSessionToken(email: string): { token: string; expiresAt: string } {
  const nowSec = Math.floor(Date.now() / 1000);
  const expSec = nowSec + 8 * 60 * 60; // 8 hours
  const payload: TokenPayload = {
    sub: email,
    role: 'admin',
    iat: nowSec,
    exp: expSec,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return {
    token: `${encodedPayload}.${signature}`,
    expiresAt: new Date(expSec * 1000).toISOString(),
  };
}

function verifySessionToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) {
    return null;
  }
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) {
    return null;
  }
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  if (!timingSafeCompare(signature, expectedSig)) {
    return null;
  }
  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as TokenPayload;
    if (!parsed || parsed.role !== 'admin' || typeof parsed.exp !== 'number') {
      return null;
    }
    if (Math.floor(Date.now() / 1000) > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || typeof authHeader !== 'string') {
    return null;
  }
  if (!authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Autenticação administrativa necessária.' });
    return;
  }
  const payload = verifySessionToken(token);
  if (!payload || payload.role !== 'admin') {
    res.status(401).json({ error: 'Sessão inválida ou expirada.' });
    return;
  }
  res.locals.adminUser = payload;
  next();
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const existing = loginAttempts.get(ip);
  if (!existing || now > existing.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 5 * 60 * 1000 });
    return true;
  }
  if (existing.count >= 10) {
    return false;
  }
  existing.count += 1;
  return true;
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      service: 'attitude-centro-automotivo',
      persistence: 'demo-local-storage',
    });
  });

  app.get('/api/auth/status', (req: Request, res: Response) => {
    const envPasscodeSet = getEnvAdminPasscode().length > 0;
    const token = extractBearerToken(req);
    const verified = token ? verifySessionToken(token) : null;

    res.json({
      requiresInitialSetup: !envPasscodeSet && claimedAdmin === null,
      envPasscodeConfigured: envPasscodeSet,
      claimedEmailHint: claimedAdmin ? claimedAdmin.email : null,
      authenticated: Boolean(verified),
      operatorEmail: verified ? verified.sub : null,
    });
  });

  app.post('/api/auth/setup', (req: Request, res: Response) => {
    if (getEnvAdminPasscode().length > 0) {
      res.status(409).json({
        error: 'A senha administrativa já está definida via variável de ambiente.',
      });
      return;
    }
    if (claimedAdmin !== null) {
      res.status(409).json({
        error: 'O acesso administrativo inicial já foi configurado.',
      });
      return;
    }

    const body = req.body as { email?: unknown; password?: unknown };
    const email =
      typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !email.includes('@') || email.length > 120) {
      res.status(400).json({ error: 'Informe um e-mail administrativo válido.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({
        error: 'A senha inicial deve possuir entre 8 e 128 caracteres.',
      });
      return;
    }

    const saltHex = crypto.randomBytes(16).toString('hex');
    const hashHex = hashPasswordScrypt(password, saltHex);
    claimedAdmin = {
      email,
      saltHex,
      hashHex,
      claimedAt: new Date().toISOString(),
    };

    const session = signSessionToken(email);
    res.status(201).json({
      authenticated: true,
      operatorEmail: email,
      role: 'admin',
      token: session.token,
      expiresAt: session.expiresAt,
    });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Muitas tentativas de acesso. Aguarde alguns minutos e tente novamente.',
      });
      return;
    }

    const body = req.body as { email?: unknown; password?: unknown };
    const email =
      typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !email.includes('@') || !password) {
      res.status(400).json({ error: 'Informe e-mail e senha para entrar.' });
      return;
    }

    const envPasscode = getEnvAdminPasscode();
    if (envPasscode.length > 0) {
      if (!timingSafeCompare(password, envPasscode)) {
        res.status(401).json({ error: 'Credenciais inválidas.' });
        return;
      }
      loginAttempts.delete(clientIp);
      const session = signSessionToken(email);
      res.json({
        authenticated: true,
        operatorEmail: email,
        role: 'admin',
        token: session.token,
        expiresAt: session.expiresAt,
      });
      return;
    }

    if (!claimedAdmin) {
      res.status(403).json({
        error: 'Configure a senha administrativa inicial antes de entrar.',
      });
      return;
    }

    const candidateHash = hashPasswordScrypt(password, claimedAdmin.saltHex);
    const emailMatches = timingSafeCompare(email, claimedAdmin.email);
    const hashMatches = timingSafeCompare(candidateHash, claimedAdmin.hashHex);

    if (!emailMatches || !hashMatches) {
      res.status(401).json({ error: 'E-mail ou senha incorretos.' });
      return;
    }

    loginAttempts.delete(clientIp);
    const session = signSessionToken(claimedAdmin.email);
    res.json({
      authenticated: true,
      operatorEmail: claimedAdmin.email,
      role: 'admin',
      token: session.token,
      expiresAt: session.expiresAt,
    });
  });

  app.post('/api/auth/change-password', requireAdminAuth, (req: Request, res: Response) => {
    if (getEnvAdminPasscode().length > 0) {
      res.status(409).json({
        error: 'A senha é gerenciada pela variável de ambiente ADMIN_PASSCODE.',
      });
      return;
    }
    if (!claimedAdmin) {
      res.status(400).json({ error: 'Credencial administrativa não configurada.' });
      return;
    }
    const body = req.body as { currentPassword?: unknown; newPassword?: unknown };
    const currentPassword =
      typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword =
      typeof body.newPassword === 'string' ? body.newPassword : '';

    if (newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({
        error: 'A nova senha deve possuir entre 8 e 128 caracteres.',
      });
      return;
    }

    const currentHash = hashPasswordScrypt(currentPassword, claimedAdmin.saltHex);
    if (!timingSafeCompare(currentHash, claimedAdmin.hashHex)) {
      res.status(401).json({ error: 'Senha atual incorreta.' });
      return;
    }

    const newSalt = crypto.randomBytes(16).toString('hex');
    const newHash = hashPasswordScrypt(newPassword, newSalt);
    claimedAdmin = {
      ...claimedAdmin,
      saltHex: newSalt,
      hashHex: newHash,
    };

    res.json({ ok: true, message: 'Senha administrativa atualizada com sucesso.' });
  });

  app.get('/api/admin/session-check', requireAdminAuth, (_req: Request, res: Response) => {
    const adminUser = res.locals.adminUser as TokenPayload;
    res.json({
      authenticated: true,
      operatorEmail: adminUser.sub,
      role: adminUser.role,
      expiresAt: new Date(adminUser.exp * 1000).toISOString(),
    });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Endpoint não encontrado.' });
        return;
      }
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Ensure unexpected server errors never leak stack traces
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Server error:', err.message);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Erro interno no servidor.' });
    }
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Attitude Centro Automotivo server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
