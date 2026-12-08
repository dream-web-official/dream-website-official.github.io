import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import type {
  ContactMessage,
  PortfolioCategory,
  PortfolioItem,
  PricingPackage,
  ProjectRecord,
  ProjectStatus,
  ProjectType,
  StudioNotification,
  UserProfile,
} from './src/types/studio.ts';

dotenv.config();

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.resolve(DATA_DIR, 'studio-db.json');
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface StoredUser extends UserProfile {
  passwordHash: string;
}

interface StudioDatabase {
  users: StoredUser[];
  projects: ProjectRecord[];
  messages: ContactMessage[];
  portfolio: PortfolioItem[];
  pricingPackages: PricingPackage[];
  notifications: StudioNotification[];
  siteSettings: {
    contactEmail: string;
    whatsappUrl: string;
    instagramUrl: string;
    linkedinUrl: string;
    githubUrl: string;
    adminPasscodeHash: string | null;
  };
}

const VALID_PROJECT_TYPES: ProjectType[] = [
  'Business Website',
  'E-Commerce Website',
  'Portfolio Website',
  'Landing Page',
  'Custom Web Development',
];

const VALID_STATUSES: ProjectStatus[] = [
  'New Request',
  'Under Review',
  'Accepted',
  'In Progress',
  'Completed',
  'Rejected',
];

const VALID_CATEGORIES: PortfolioCategory[] = [
  'Business Websites',
  'E-Commerce Websites',
  'Portfolio Websites',
  'Creative Websites',
  'Landing Pages',
];

const DEFAULT_DB: StudioDatabase = {
  users: [],
  projects: [],
  messages: [],
  portfolio: [
    {
      id: 'demo-maison-aurelia',
      name: 'Maison Aurelia Architecture',
      category: 'Business Websites',
      description:
        'Editorial architectural firm showcase with spatial monograph layouts, responsive project index, and inquiry routing.',
      imageUrl: '/src/assets/images/portfolio_velvet_maison_1796714255046.jpg',
      livePreviewUrl: '#portfolio-preview-maison-aurelia',
      isConceptDemo: true,
      createdAt: '2026-01-10T09:00:00.000Z',
    },
    {
      id: 'demo-aurelia-botanicals',
      name: 'Aurelia Botanicals Store',
      category: 'E-Commerce Websites',
      description:
        'Refined apothecary storefront with curated catalog filtering, formulation detail drawers, and streamlined checkout flow.',
      imageUrl: '/src/assets/images/portfolio_botanical_commerce_1796714252697.jpg',
      livePreviewUrl: '#portfolio-preview-aurelia-botanicals',
      isConceptDemo: true,
      createdAt: '2026-01-14T09:00:00.000Z',
    },
    {
      id: 'demo-aurora-gallery',
      name: 'Aurora Fine Art Curator',
      category: 'Portfolio Websites',
      description:
        'Museum-grade exhibition portfolio with clean typographic curation, high-contrast viewing rooms, and archive index.',
      imageUrl: '/src/assets/images/portfolio_atelier_monograph_1796714254953.jpg',
      livePreviewUrl: '#portfolio-preview-aurora-gallery',
      isConceptDemo: true,
      createdAt: '2026-01-18T09:00:00.000Z',
    },
    {
      id: 'demo-aura-hospitality',
      name: 'Aura Private Hospitality',
      category: 'Landing Pages',
      description:
        'High-converting private sanctuary launch page crafted in deep emerald and champagne gold with bespoke reservation inquiry.',
      imageUrl: '/src/assets/images/portfolio_luxe_landing_1796714253966.jpg',
      livePreviewUrl: '#portfolio-preview-aura-hospitality',
      isConceptDemo: true,
      createdAt: '2026-01-22T09:00:00.000Z',
    },
    {
      id: 'demo-kestrel-atelier',
      name: 'Kestrel Horology Journal',
      category: 'Creative Websites',
      description:
        'Interactive editorial publication celebrating mechanical craftsmanship with chapter navigation and tabular caliber specs.',
      livePreviewUrl: '#portfolio-preview-kestrel-horology',
      isConceptDemo: true,
      createdAt: '2026-01-26T09:00:00.000Z',
    },
    {
      id: 'demo-veridian-ventures',
      name: 'Veridian Advisory Group',
      category: 'Business Websites',
      description:
        'Clean institutional partner portal with executive briefs, partner profiles, and direct consultation scheduling.',
      livePreviewUrl: '#portfolio-preview-veridian-advisory',
      isConceptDemo: true,
      createdAt: '2026-01-30T09:00:00.000Z',
    },
  ],
  pricingPackages: [
    {
      id: 'starter',
      name: 'Starter Package',
      price: 20,
      deliveryEstimate: '3–5 Days Delivery',
      description: 'Ideal for personal profiles, creators, and focused single-page launches.',
      features: [
        'Basic Website',
        'Responsive Design',
        'Essential Sections',
        '3–5 Days Delivery',
      ],
      isPopular: false,
    },
    {
      id: 'standard',
      name: 'Standard Package',
      price: 40,
      deliveryEstimate: '5–7 Days Delivery',
      description: 'Complete multi-section business presence with bespoke luxury UI direction.',
      features: [
        'Professional Website',
        'All Devices Support',
        'Premium UI Design',
        'Additional Sections',
        '5–7 Days Delivery',
      ],
      isPopular: true,
    },
    {
      id: 'premium',
      name: 'Premium Package',
      price: 65,
      deliveryEstimate: '7–10 Days Delivery',
      description: 'Full-featured digital storefront or custom web platform with priority support.',
      features: [
        'Advanced Website',
        'Premium Design',
        'Advanced Features',
        'Priority Support',
        '7–10 Days Delivery',
      ],
      isPopular: false,
    },
  ],
  notifications: [],
  siteSettings: {
    contactEmail: process.env.STUDIO_OWNER_EMAIL || '',
    whatsappUrl: '',
    instagramUrl: '',
    linkedinUrl: '',
    githubUrl: '',
    adminPasscodeHash: null,
  },
};

function ensureDb(): StudioDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DB, null, 2), 'utf8');
    return structuredClone(DEFAULT_DB);
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StudioDatabase>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      portfolio:
        Array.isArray(parsed.portfolio) && parsed.portfolio.length > 0
          ? parsed.portfolio
          : structuredClone(DEFAULT_DB.portfolio),
      pricingPackages:
        Array.isArray(parsed.pricingPackages) && parsed.pricingPackages.length === 3
          ? parsed.pricingPackages
          : structuredClone(DEFAULT_DB.pricingPackages),
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
      siteSettings: {
        contactEmail: parsed.siteSettings?.contactEmail ?? (process.env.STUDIO_OWNER_EMAIL || ''),
        whatsappUrl: parsed.siteSettings?.whatsappUrl ?? '',
        instagramUrl: parsed.siteSettings?.instagramUrl ?? '',
        linkedinUrl: parsed.siteSettings?.linkedinUrl ?? '',
        githubUrl: parsed.siteSettings?.githubUrl ?? '',
        adminPasscodeHash: parsed.siteSettings?.adminPasscodeHash ?? null,
      },
    };
  } catch {
    return structuredClone(DEFAULT_DB);
  }
}

let writeQueue = Promise.resolve();
function saveDb(db: StudioDatabase): Promise<void> {
  writeQueue = writeQueue.then(async () => {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tempPath = `${DB_PATH}.tmp`;
    await fs.promises.writeFile(tempPath, JSON.stringify(db, null, 2), 'utf8');
    await fs.promises.rename(tempPath, DB_PATH);
  });
  return writeQueue;
}

function hashSecret(plain: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plain, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifySecret(plain: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(plain, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

interface TokenPayload {
  uid: string;
  email: string;
  displayName: string;
  role: 'customer' | 'admin';
  exp: number;
}

function signToken(payload: Omit<TokenPayload, 'exp'>): string {
  const fullPayload: TokenPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  };
  const body = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as TokenPayload;
    if (!parsed.uid || !parsed.role || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

function sanitizeSafeUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('#portfolio-preview-')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getEffectiveOwnerEmail(db: StudioDatabase): string {
  return (process.env.STUDIO_OWNER_EMAIL || db.siteSettings.contactEmail || '').trim();
}

async function sendOwnerNotificationEmail(options: {
  to: string;
  subject: string;
  html: string;
}): Promise<{ status: 'sent' | 'failed' | 'unconfigured'; detail: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = process.env.RESEND_FROM_EMAIL?.trim();
  if (!apiKey || !fromEmail || !options.to || !isValidEmail(options.to)) {
    return {
      status: 'unconfigured',
      detail: 'RESEND_API_KEY, RESEND_FROM_EMAIL, or Studio Owner Email is not configured yet.',
    };
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [options.to],
        subject: options.subject,
        html: options.html,
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      return { status: 'failed', detail: `Resend HTTP ${res.status}: ${errorText.slice(0, 180)}` };
    }
    return { status: 'sent', detail: `Delivered to ${options.to}` };
  } catch (err) {
    return {
      status: 'failed',
      detail: err instanceof Error ? err.message : 'Email delivery error',
    };
  }
}

function buildProjectEmailHtml(project: ProjectRecord): string {
  return `
  <div style="font-family: Georgia, serif; background-color: #F8F9F5; padding: 32px; color: #0B291F;">
    <div style="max-width: 620px; margin: 0 auto; background: #FFFFFF; border: 1px solid #C6A15B;">
      <div style="background: #0B291F; padding: 28px 32px; border-bottom: 2px solid #C6A15B;">
        <div style="color: #D8B56C; font-size: 12px; letter-spacing: 3px; text-transform: uppercase;">DREAM WEB STUDIO</div>
        <h1 style="color: #F8F9F5; margin: 8px 0 0; font-size: 22px; font-weight: 600;">New Project Submission</h1>
      </div>
      <div style="padding: 28px 32px; font-family: Arial, sans-serif; font-size: 14px; line-height: 1.6; color: #123D30;">
        <p style="margin-top: 0;">A new client project request has been recorded in your studio workspace.</p>
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <tr><td style="padding: 8px 0; border-bottom: 1px solid #E8EFE7; color: #52665C;">Project ID</td><td style="padding: 8px 0; border-bottom: 1px solid #E8EFE7; font-weight: 600;">${escapeHtml(project.projectId)}</td></tr>
          <tr><td style="padding: 8px 0; border-bottom: 1px solid #E8EFE7; color: #52665C;">Customer Name</td><td style="padding: 8px 0; border-bottom: 1px solid #E8EFE7;">${escapeHtml(project.customerName)}</td></tr>
          <tr><td style="padding: 8px 0; border-bottom: 1px solid #E8EFE7; color: #52665C;">Customer Email</td><td style="padding: 8px 0; border-bottom: 1px solid #E8EFE7;">${escapeHtml(project.customerEmail)}</td></tr>
          <tr><td style="padding: 8px 0; border-bottom: 1px solid #E8EFE7; color: #52665C;">Project Name</td><td style="padding: 8px 0; border-bottom: 1px solid #E8EFE7; font-weight: 600;">${escapeHtml(project.projectName)}</td></tr>
          <tr><td style="padding: 8px 0; border-bottom: 1px solid #E8EFE7; color: #52665C;">Project Type</td><td style="padding: 8px 0; border-bottom: 1px solid #E8EFE7;">${escapeHtml(project.projectType)}</td></tr>
          <tr><td style="padding: 8px 0; border-bottom: 1px solid #E8EFE7; color: #52665C;">Selected Package</td><td style="padding: 8px 0; border-bottom: 1px solid #E8EFE7;">${escapeHtml(project.selectedPackage)}</td></tr>
          <tr><td style="padding: 8px 0; border-bottom: 1px solid #E8EFE7; color: #52665C;">Budget</td><td style="padding: 8px 0; border-bottom: 1px solid #E8EFE7;">${escapeHtml(project.budget)}</td></tr>
          <tr><td style="padding: 8px 0; border-bottom: 1px solid #E8EFE7; color: #52665C;">Submission Date</td><td style="padding: 8px 0; border-bottom: 1px solid #E8EFE7;">${escapeHtml(new Date(project.createdAt).toUTCString())}</td></tr>
        </table>
        <div style="background: #F2F0E8; padding: 16px; border: 1px solid #E8EFE7;">
          <strong style="display: block; margin-bottom: 6px;">Project Description</strong>
          <p style="margin: 0; white-space: pre-wrap;">${escapeHtml(project.description)}</p>
        </div>
      </div>
    </div>
  </div>`;
}

// Simple in-memory rate limiter
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function rateLimit(maxHits: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = `${req.ip || 'unknown'}:${req.path}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || bucket.resetAt < now) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }
    if (bucket.count >= maxHits) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
      return;
    }
    bucket.count += 1;
    next();
  };
}

interface AuthedRequest extends Request {
  user?: TokenPayload;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = header.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  req.user = payload;
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    if (req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator authorization required.' });
      return;
    }
    next();
  });
}

// Track recent idempotency keys to block accidental duplicate submissions
const recentIdempotency = new Map<string, number>();

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '256kb' }));

  // Public bootstrap data
  app.get('/api/public/bootstrap', (_req, res) => {
    const db = ensureDb();
    const ownerEmail = getEffectiveOwnerEmail(db);
    res.json({
      pricingPackages: db.pricingPackages,
      portfolio: db.portfolio,
      settings: {
        contactEmail: ownerEmail,
        whatsappUrl: db.siteSettings.whatsappUrl,
        instagramUrl: db.siteSettings.instagramUrl,
        linkedinUrl: db.siteSettings.linkedinUrl,
        githubUrl: db.siteSettings.githubUrl,
        googleAuthConfigured: false,
        emailConfigured: Boolean(
          process.env.RESEND_API_KEY?.trim() &&
            process.env.RESEND_FROM_EMAIL?.trim() &&
            ownerEmail
        ),
      },
    });
  });

  // Customer Registration
  app.post('/api/auth/register', rateLimit(15, 60_000), async (req, res) => {
    const { displayName, email, password, company } = req.body ?? {};
    if (typeof displayName !== 'string' || displayName.trim().length < 2 || displayName.length > 80) {
      res.status(400).json({ error: 'Please enter your full name (2–80 characters).' });
      return;
    }
    if (typeof email !== 'string' || !isValidEmail(email.trim().toLowerCase())) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be at least 8 characters.' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const db = ensureDb();
    if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
      return;
    }

    const newUser: StoredUser = {
      uid: `cust_${crypto.randomUUID()}`,
      email: normalizedEmail,
      displayName: displayName.trim(),
      role: 'customer',
      company: typeof company === 'string' ? company.trim().slice(0, 100) : '',
      phone: '',
      createdAt: new Date().toISOString(),
      passwordHash: hashSecret(password),
    };

    db.users.push(newUser);
    db.notifications.unshift({
      id: `notif_${crypto.randomUUID()}`,
      recipientUid: newUser.uid,
      title: 'Welcome to DREAM WEB Studio',
      message: 'Your client workspace is ready. Submit a project brief anytime to begin.',
      read: false,
      createdAt: new Date().toISOString(),
    });
    await saveDb(db);

    const token = signToken({
      uid: newUser.uid,
      email: newUser.email,
      displayName: newUser.displayName,
      role: 'customer',
    });

    const { passwordHash: _ignored, ...safeUser } = newUser;
    res.status(201).json({ token, user: safeUser });
  });

  // Customer Login
  app.post('/api/auth/login', rateLimit(20, 60_000), (req, res) => {
    const { email, password } = req.body ?? {};
    if (typeof email !== 'string' || typeof password !== 'string') {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();
    const db = ensureDb();
    const user = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!user || !verifySecret(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = signToken({
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
    });
    const { passwordHash: _ignored, ...safeUser } = user;
    res.json({ token, user: safeUser });
  });

  // Current Authenticated Profile
  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    if (req.user?.role === 'admin') {
      const db = ensureDb();
      res.json({
        user: {
          uid: req.user.uid,
          email: req.user.email,
          displayName: req.user.displayName,
          role: 'admin',
          createdAt: new Date().toISOString(),
        },
        ownerEmail: getEffectiveOwnerEmail(db),
      });
      return;
    }
    const db = ensureDb();
    const user = db.users.find((u) => u.uid === req.user?.uid);
    if (!user) {
      res.status(404).json({ error: 'User profile not found.' });
      return;
    }
    const { passwordHash: _ignored, ...safeUser } = user;
    res.json({ user: safeUser });
  });

  // Update Customer Profile
  app.patch('/api/auth/profile', requireAuth, async (req: AuthedRequest, res) => {
    if (req.user?.role !== 'customer') {
      res.status(403).json({ error: 'Only customer accounts can edit profile fields here.' });
      return;
    }
    const { displayName, company, phone } = req.body ?? {};
    const db = ensureDb();
    const user = db.users.find((u) => u.uid === req.user?.uid);
    if (!user) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    if (typeof displayName === 'string' && displayName.trim().length >= 2) {
      user.displayName = displayName.trim().slice(0, 80);
    }
    if (typeof company === 'string') {
      user.company = company.trim().slice(0, 100);
    }
    if (typeof phone === 'string') {
      user.phone = phone.trim().slice(0, 40);
    }
    await saveDb(db);
    const { passwordHash: _ignored, ...safeUser } = user;
    res.json({ user: safeUser });
  });

  // Admin Status Check (no secrets leaked)
  app.get('/api/admin/status', (_req, res) => {
    const db = ensureDb();
    const hasEnvPasscode = Boolean(process.env.ADMIN_PASSCODE?.trim());
    const hasStoredHash = Boolean(db.siteSettings.adminPasscodeHash);
    res.json({
      configured: hasEnvPasscode || hasStoredHash,
      viaEnv: hasEnvPasscode,
      ownerEmailConfigured: Boolean(getEffectiveOwnerEmail(db)),
    });
  });

  // One-time Admin Passcode Claim (only available when ADMIN_PASSCODE env var is unset and no hash exists)
  app.post('/api/admin/claim', rateLimit(10, 60_000), async (req, res) => {
    const db = ensureDb();
    if (process.env.ADMIN_PASSCODE?.trim() || db.siteSettings.adminPasscodeHash) {
      res.status(403).json({ error: 'Admin access is already configured.' });
      return;
    }
    const { passcode, ownerEmail } = req.body ?? {};
    if (typeof passcode !== 'string' || passcode.length < 8 || passcode.length > 128) {
      res.status(400).json({ error: 'Admin passcode must be at least 8 characters.' });
      return;
    }
    if (typeof ownerEmail === 'string' && ownerEmail.trim()) {
      if (!isValidEmail(ownerEmail.trim())) {
        res.status(400).json({ error: 'Please provide a valid studio owner email address.' });
        return;
      }
      db.siteSettings.contactEmail = ownerEmail.trim();
    }

    db.siteSettings.adminPasscodeHash = hashSecret(passcode);
    await saveDb(db);

    const adminEmail = getEffectiveOwnerEmail(db) || 'studio-admin';
    const token = signToken({
      uid: 'studio_owner_admin',
      email: adminEmail,
      displayName: 'Studio Owner',
      role: 'admin',
    });

    res.status(201).json({
      token,
      user: {
        uid: 'studio_owner_admin',
        email: adminEmail,
        displayName: 'Studio Owner',
        role: 'admin',
        createdAt: new Date().toISOString(),
      },
    });
  });

  // Admin Login
  app.post('/api/admin/login', rateLimit(15, 60_000), (req, res) => {
    const { passcode } = req.body ?? {};
    if (typeof passcode !== 'string' || !passcode) {
      res.status(400).json({ error: 'Admin passcode is required.' });
      return;
    }
    const db = ensureDb();
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();

    let authorized = false;
    if (envPasscode) {
      const a = Buffer.from(passcode);
      const b = Buffer.from(envPasscode);
      authorized = a.length === b.length && crypto.timingSafeEqual(a, b);
    } else if (db.siteSettings.adminPasscodeHash) {
      authorized = verifySecret(passcode, db.siteSettings.adminPasscodeHash);
    } else {
      res.status(403).json({ error: 'Admin passcode has not been claimed yet.' });
      return;
    }

    if (!authorized) {
      res.status(401).json({ error: 'Invalid administrator passcode.' });
      return;
    }

    const adminEmail = getEffectiveOwnerEmail(db) || 'studio-admin';
    const token = signToken({
      uid: 'studio_owner_admin',
      email: adminEmail,
      displayName: 'Studio Owner',
      role: 'admin',
    });

    res.json({
      token,
      user: {
        uid: 'studio_owner_admin',
        email: adminEmail,
        displayName: 'Studio Owner',
        role: 'admin',
        createdAt: new Date().toISOString(),
      },
    });
  });

  // Customer Dashboard Data (scoped strictly to req.user.uid)
  app.get('/api/customer/dashboard', requireAuth, (req: AuthedRequest, res) => {
    const db = ensureDb();
    const uid = req.user!.uid;
    const projects = db.projects
      .filter((p) => p.customerUid === uid)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const notifications = db.notifications
      .filter((n) => n.recipientUid === uid)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    res.json({ projects, notifications });
  });

  // Mark Customer Notification Read
  app.patch('/api/customer/notifications/:id/read', requireAuth, async (req: AuthedRequest, res) => {
    const db = ensureDb();
    const notif = db.notifications.find(
      (n) => n.id === req.params.id && n.recipientUid === req.user!.uid
    );
    if (!notif) {
      res.status(404).json({ error: 'Notification not found.' });
      return;
    }
    notif.read = true;
    await saveDb(db);
    res.json({ ok: true });
  });

  // Submit New Project (requires authenticated user)
  app.post('/api/projects', requireAuth, rateLimit(15, 60_000), async (req: AuthedRequest, res) => {
    const {
      projectName,
      projectType,
      selectedPackage,
      budget,
      description,
      requiredFeatures,
      referenceUrl,
      idempotencyKey,
    } = req.body ?? {};

    if (typeof idempotencyKey === 'string' && idempotencyKey.trim()) {
      const key = `${req.user!.uid}:${idempotencyKey.trim()}`;
      const existingAt = recentIdempotency.get(key);
      if (existingAt && Date.now() - existingAt < 30_000) {
        res.status(409).json({ error: 'Duplicate submission prevented. Your project was already received.' });
        return;
      }
      recentIdempotency.set(key, Date.now());
    }

    if (typeof projectName !== 'string' || projectName.trim().length < 2 || projectName.length > 120) {
      res.status(400).json({ error: 'Project Name must be between 2 and 120 characters.' });
      return;
    }
    if (!VALID_PROJECT_TYPES.includes(projectType)) {
      res.status(400).json({ error: 'Please select a valid Project Type.' });
      return;
    }
    if (typeof selectedPackage !== 'string' || !selectedPackage.trim()) {
      res.status(400).json({ error: 'Please select a pricing package.' });
      return;
    }
    if (typeof budget !== 'string' || !budget.trim() || budget.length > 60) {
      res.status(400).json({ error: 'Please specify a valid budget.' });
      return;
    }
    if (typeof description !== 'string' || description.trim().length < 10 || description.length > 3000) {
      res.status(400).json({ error: 'Project description must be 10–3000 characters.' });
      return;
    }

    const sanitizedRefUrl = sanitizeSafeUrl(referenceUrl);
    if (typeof referenceUrl === 'string' && referenceUrl.trim() && !sanitizedRefUrl) {
      res.status(400).json({ error: 'Reference Website URL must be a valid http(s) link.' });
      return;
    }

    const cleanFeatures = Array.isArray(requiredFeatures)
      ? requiredFeatures
          .filter((f): f is string => typeof f === 'string' && f.trim().length > 0)
          .map((f) => f.trim().slice(0, 80))
          .slice(0, 15)
      : [];

    const db = ensureDb();
    const now = new Date().toISOString();
    const randomSuffix = crypto.randomBytes(2).toString('hex').toUpperCase();
    const year = new Date().getFullYear();
    const projectId = `DWS-${year}-${randomSuffix}`;

    const newProject: ProjectRecord = {
      projectId,
      customerUid: req.user!.uid,
      customerName: req.user!.displayName,
      customerEmail: req.user!.email,
      projectName: projectName.trim(),
      projectType,
      selectedPackage: selectedPackage.trim().slice(0, 60),
      budget: budget.trim(),
      description: description.trim(),
      requiredFeatures: cleanFeatures,
      referenceUrl: sanitizedRefUrl,
      status: 'New Request',
      emailNotificationStatus: 'unconfigured',
      createdAt: now,
      updatedAt: now,
    };

    const ownerEmail = getEffectiveOwnerEmail(db);
    const emailResult = await sendOwnerNotificationEmail({
      to: ownerEmail,
      subject: `[DREAM WEB Studio] New Project ${projectId} — ${newProject.projectName}`,
      html: buildProjectEmailHtml(newProject),
    });

    newProject.emailNotificationStatus = emailResult.status;
    newProject.emailNotificationDetail = emailResult.detail;

    db.projects.unshift(newProject);
    db.notifications.unshift({
      id: `notif_${crypto.randomUUID()}`,
      recipientUid: req.user!.uid,
      projectId,
      title: `Project ${projectId} Submitted`,
      message: `Your request for "${newProject.projectName}" has been received and marked as New Request.`,
      read: false,
      createdAt: now,
    });

    await saveDb(db);
    res.status(201).json({ project: newProject });
  });

  // Public Contact Form
  app.post('/api/contact', rateLimit(10, 60_000), async (req, res) => {
    const { name, email, subject, message } = req.body ?? {};
    if (typeof name !== 'string' || name.trim().length < 2 || name.length > 80) {
      res.status(400).json({ error: 'Please enter your name (2–80 characters).' });
      return;
    }
    if (typeof email !== 'string' || !isValidEmail(email.trim())) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (typeof subject !== 'string' || subject.trim().length < 2 || subject.length > 120) {
      res.status(400).json({ error: 'Please enter a subject.' });
      return;
    }
    if (typeof message !== 'string' || message.trim().length < 10 || message.length > 2500) {
      res.status(400).json({ error: 'Message must be between 10 and 2500 characters.' });
      return;
    }

    const db = ensureDb();
    const ownerEmail = getEffectiveOwnerEmail(db);
    const emailRes = await sendOwnerNotificationEmail({
      to: ownerEmail,
      subject: `[DREAM WEB Studio Inquiry] ${subject.trim()}`,
      html: `<div style="font-family: Arial, sans-serif; padding: 24px; color: #0B291F;">
        <h2 style="margin-top:0;">New Contact Inquiry</h2>
        <p><strong>From:</strong> ${escapeHtml(name.trim())} (${escapeHtml(email.trim())})</p>
        <p><strong>Subject:</strong> ${escapeHtml(subject.trim())}</p>
        <p style="white-space: pre-wrap;">${escapeHtml(message.trim())}</p>
      </div>`,
    });

    const record: ContactMessage = {
      id: `msg_${crypto.randomUUID()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: subject.trim(),
      message: message.trim(),
      reviewed: false,
      emailNotificationStatus: emailRes.status,
      createdAt: new Date().toISOString(),
    };

    db.messages.unshift(record);
    await saveDb(db);
    res.status(201).json({ message: record });
  });

  // ADMIN ENDPOINTS (Strictly gated by requireAdmin)
  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const db = ensureDb();
    const safeUsers = db.users.map(({ passwordHash: _ignored, ...rest }) => rest);
    res.json({
      projects: db.projects,
      customers: safeUsers,
      messages: db.messages,
      portfolio: db.portfolio,
      pricingPackages: db.pricingPackages,
      settings: {
        contactEmail: getEffectiveOwnerEmail(db),
        whatsappUrl: db.siteSettings.whatsappUrl,
        instagramUrl: db.siteSettings.instagramUrl,
        linkedinUrl: db.siteSettings.linkedinUrl,
        githubUrl: db.siteSettings.githubUrl,
        emailConfigured: Boolean(
          process.env.RESEND_API_KEY?.trim() &&
            process.env.RESEND_FROM_EMAIL?.trim() &&
            getEffectiveOwnerEmail(db)
        ),
      },
    });
  });

  app.patch('/api/admin/projects/:projectId', requireAdmin, async (req, res) => {
    const { status, internalNotes } = req.body ?? {};
    const db = ensureDb();
    const project = db.projects.find((p) => p.projectId === req.params.projectId);
    if (!project) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }

    const previousStatus = project.status;
    if (status !== undefined) {
      if (!VALID_STATUSES.includes(status)) {
        res.status(400).json({ error: 'Invalid project status.' });
        return;
      }
      project.status = status;
    }
    if (typeof internalNotes === 'string') {
      project.internalNotes = internalNotes.trim().slice(0, 2000);
    }
    project.updatedAt = new Date().toISOString();

    if (status && status !== previousStatus) {
      db.notifications.unshift({
        id: `notif_${crypto.randomUUID()}`,
        recipientUid: project.customerUid,
        projectId: project.projectId,
        title: `Project ${project.projectId} Status Updated`,
        message: `Your project "${project.projectName}" moved from ${previousStatus} to ${status}.`,
        read: false,
        createdAt: new Date().toISOString(),
      });
    }

    await saveDb(db);
    res.json({ project });
  });

  app.patch('/api/admin/messages/:id', requireAdmin, async (req, res) => {
    const { reviewed } = req.body ?? {};
    const db = ensureDb();
    const msg = db.messages.find((m) => m.id === req.params.id);
    if (!msg) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    msg.reviewed = Boolean(reviewed);
    await saveDb(db);
    res.json({ message: msg });
  });

  app.post('/api/admin/portfolio', requireAdmin, async (req, res) => {
    const { name, category, description, imageUrl, livePreviewUrl, isConceptDemo } = req.body ?? {};
    if (typeof name !== 'string' || name.trim().length < 2 || name.length > 100) {
      res.status(400).json({ error: 'Portfolio project name is required.' });
      return;
    }
    if (!VALID_CATEGORIES.includes(category)) {
      res.status(400).json({ error: 'Valid portfolio category is required.' });
      return;
    }
    if (typeof description !== 'string' || description.trim().length < 10 || description.length > 600) {
      res.status(400).json({ error: 'Description must be 10–600 characters.' });
      return;
    }

    const db = ensureDb();
    const item: PortfolioItem = {
      id: `port_${crypto.randomUUID()}`,
      name: name.trim(),
      category,
      description: description.trim(),
      imageUrl: sanitizeSafeUrl(imageUrl),
      livePreviewUrl: sanitizeSafeUrl(livePreviewUrl),
      isConceptDemo: isConceptDemo !== false,
      createdAt: new Date().toISOString(),
    };
    db.portfolio.unshift(item);
    await saveDb(db);
    res.status(201).json({ item });
  });

  app.patch('/api/admin/portfolio/:id', requireAdmin, async (req, res) => {
    const { name, category, description, imageUrl, livePreviewUrl } = req.body ?? {};
    const db = ensureDb();
    const item = db.portfolio.find((p) => p.id === req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Portfolio item not found.' });
      return;
    }
    if (typeof name === 'string' && name.trim().length >= 2) item.name = name.trim().slice(0, 100);
    if (VALID_CATEGORIES.includes(category)) item.category = category;
    if (typeof description === 'string' && description.trim().length >= 10) {
      item.description = description.trim().slice(0, 600);
    }
    if (imageUrl !== undefined) item.imageUrl = sanitizeSafeUrl(imageUrl);
    if (livePreviewUrl !== undefined) item.livePreviewUrl = sanitizeSafeUrl(livePreviewUrl);
    await saveDb(db);
    res.json({ item });
  });

  app.delete('/api/admin/portfolio/:id', requireAdmin, async (req, res) => {
    const db = ensureDb();
    const before = db.portfolio.length;
    db.portfolio = db.portfolio.filter((p) => p.id !== req.params.id);
    if (db.portfolio.length === before) {
      res.status(404).json({ error: 'Portfolio item not found.' });
      return;
    }
    await saveDb(db);
    res.json({ ok: true });
  });

  app.put('/api/admin/pricing', requireAdmin, async (req, res) => {
    const { packages } = req.body ?? {};
    if (!Array.isArray(packages) || packages.length !== 3) {
      res.status(400).json({ error: 'Exactly 3 pricing packages are required.' });
      return;
    }
    const sanitized: PricingPackage[] = [];
    for (const pkg of packages) {
      if (
        !pkg ||
        !['starter', 'standard', 'premium'].includes(pkg.id) ||
        typeof pkg.name !== 'string' ||
        typeof pkg.price !== 'number' ||
        pkg.price < 1 ||
        pkg.price > 100000 ||
        typeof pkg.deliveryEstimate !== 'string' ||
        typeof pkg.description !== 'string' ||
        !Array.isArray(pkg.features)
      ) {
        res.status(400).json({ error: 'Invalid pricing package payload.' });
        return;
      }
      sanitized.push({
        id: pkg.id,
        name: pkg.name.trim().slice(0, 60),
        price: Math.round(pkg.price),
        deliveryEstimate: pkg.deliveryEstimate.trim().slice(0, 60),
        description: pkg.description.trim().slice(0, 240),
        features: pkg.features
          .filter((f: unknown): f is string => typeof f === 'string' && f.trim().length > 0)
          .map((f: string) => f.trim().slice(0, 80))
          .slice(0, 10),
        isPopular: Boolean(pkg.isPopular),
      });
    }

    const db = ensureDb();
    db.pricingPackages = sanitized;
    await saveDb(db);
    res.json({ pricingPackages: sanitized });
  });

  app.put('/api/admin/settings', requireAdmin, async (req, res) => {
    const { contactEmail, whatsappUrl, instagramUrl, linkedinUrl, githubUrl } = req.body ?? {};
    const db = ensureDb();
    if (typeof contactEmail === 'string') {
      const trimmed = contactEmail.trim();
      if (trimmed && !isValidEmail(trimmed)) {
        res.status(400).json({ error: 'Invalid contact email format.' });
        return;
      }
      db.siteSettings.contactEmail = trimmed;
    }
    if (whatsappUrl !== undefined) db.siteSettings.whatsappUrl = sanitizeSafeUrl(whatsappUrl) || '';
    if (instagramUrl !== undefined) db.siteSettings.instagramUrl = sanitizeSafeUrl(instagramUrl) || '';
    if (linkedinUrl !== undefined) db.siteSettings.linkedinUrl = sanitizeSafeUrl(linkedinUrl) || '';
    if (githubUrl !== undefined) db.siteSettings.githubUrl = sanitizeSafeUrl(githubUrl) || '';

    await saveDb(db);
    res.json({
      settings: {
        contactEmail: getEffectiveOwnerEmail(db),
        whatsappUrl: db.siteSettings.whatsappUrl,
        instagramUrl: db.siteSettings.instagramUrl,
        linkedinUrl: db.siteSettings.linkedinUrl,
        githubUrl: db.siteSettings.githubUrl,
      },
    });
  });

  // Vite integration in development / static files in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DREAM WEB Studio server listening on http://localhost:${PORT}`);
  });
}

startServer();
