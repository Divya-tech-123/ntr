import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type {NextFunction, Request, Response} from 'express';
import type {ArchiveData, Award, Biography, Movie, UpcomingProject} from './src/types/archive.ts';

const PORT = Number(process.env.PORT || 3000);
const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const ARCHIVE_FILE = path.resolve(DATA_DIR, 'archive.json');
const AUTH_FILE = path.resolve(DATA_DIR, 'auth.json');
const UPLOADS_DIR = path.resolve(ROOT_DIR, 'public', 'uploads');
const DIST_DIR = path.resolve(ROOT_DIR, 'dist');

interface AuthConfig {
  salt: string;
  hash: string;
  tokenSecret: string;
}

function ensureDirectories(): void {
  fs.mkdirSync(DATA_DIR, {recursive: true});
  fs.mkdirSync(UPLOADS_DIR, {recursive: true});
}

function readArchive(): ArchiveData {
  const raw = fs.readFileSync(ARCHIVE_FILE, 'utf8');
  return JSON.parse(raw) as ArchiveData;
}

function writeArchive(data: ArchiveData): void {
  fs.writeFileSync(ARCHIVE_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function readAuthConfig(): AuthConfig | null {
  if (!fs.existsSync(AUTH_FILE)) {
    return null;
  }
  try {
    const raw = fs.readFileSync(AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as AuthConfig;
    if (parsed.salt && parsed.hash && parsed.tokenSecret) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function createToken(secret: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      iat: Date.now(),
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    }),
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string, secret: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      exp?: number;
    };
    return typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function slugifyId(title: string, year: number | string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${base || 'entry'}-${year}`;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const auth = readAuthConfig();
  if (!auth) {
    res.status(401).json({error: 'Admin access has not been configured yet.'});
    return;
  }
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token || !verifyToken(token, auth.tokenSecret)) {
    res.status(401).json({error: 'Invalid or expired admin session.'});
    return;
  }
  next();
}

async function startServer(): Promise<void> {
  ensureDirectories();

  const app = express();
  app.use(express.json({limit: '10mb'}));
  app.use('/uploads', express.static(UPLOADS_DIR));

  app.get('/api/archive', (_req: Request, res: Response) => {
    try {
      const archive = readArchive();
      res.json(archive);
    } catch {
      res.status(500).json({error: 'Failed to load archive data.'});
    }
  });

  app.get('/api/auth/status', (req: Request, res: Response) => {
    const auth = readAuthConfig();
    if (!auth) {
      res.json({needsSetup: true, authenticated: false});
      return;
    }
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    const authenticated = Boolean(token && verifyToken(token, auth.tokenSecret));
    res.json({needsSetup: false, authenticated});
  });

  app.post('/api/auth/setup', (req: Request, res: Response) => {
    if (readAuthConfig()) {
      res.status(409).json({error: 'Admin password is already configured.'});
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 6) {
      res.status(400).json({error: 'Password must be at least 6 characters.'});
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPassword(password, salt);
    const tokenSecret = crypto.randomBytes(32).toString('hex');
    fs.writeFileSync(AUTH_FILE, JSON.stringify({salt, hash, tokenSecret}, null, 2), 'utf8');
    const token = createToken(tokenSecret);
    res.json({token});
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const auth = readAuthConfig();
    if (!auth) {
      res.status(400).json({error: 'Admin access is not configured yet.'});
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const candidate = Buffer.from(hashPassword(password, auth.salt), 'hex');
    const stored = Buffer.from(auth.hash, 'hex');
    if (candidate.length !== stored.length || !crypto.timingSafeEqual(candidate, stored)) {
      res.status(401).json({error: 'Invalid password.'});
      return;
    }
    const token = createToken(auth.tokenSecret);
    res.json({token});
  });

  app.post('/api/admin/upload', requireAdmin, (req: Request, res: Response) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({error: 'Invalid image format. Use PNG, JPEG, or WebP.'});
      return;
    }
    const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.byteLength > 6 * 1024 * 1024) {
      res.status(400).json({error: 'Image exceeds 6MB limit.'});
      return;
    }
    const filename = `poster-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
    fs.writeFileSync(path.resolve(UPLOADS_DIR, filename), buffer);
    res.json({url: `/uploads/${filename}`});
  });

  app.post('/api/admin/movies', requireAdmin, (req: Request, res: Response) => {
    const body = req.body as Partial<Movie>;
    if (!body.title || !body.releaseYear || !body.director) {
      res.status(400).json({error: 'Title, release year, and director are required.'});
      return;
    }
    const archive = readArchive();
    let id = slugifyId(body.title, body.releaseYear);
    if (archive.movies.some((m) => m.id === id)) {
      id = `${id}-${Date.now().toString().slice(-4)}`;
    }
    const newMovie: Movie = {
      id,
      title: String(body.title).trim(),
      releaseYear: Number(body.releaseYear),
      releaseDate: String(body.releaseDate || body.releaseYear),
      director: String(body.director).trim(),
      genres: Array.isArray(body.genres) ? body.genres : ['Drama'],
      categories: Array.isArray(body.categories) ? body.categories : ['Recent Movies'],
      language: String(body.language || 'Telugu'),
      roleType: String(body.roleType || 'Lead Actor'),
      characterName: body.characterName ? String(body.characterName) : undefined,
      description: String(body.description || ''),
      cast: Array.isArray(body.cast) ? body.cast : ['Jr. NTR'],
      musicDirector: String(body.musicDirector || 'TBA'),
      productionCompany: String(body.productionCompany || 'TBA'),
      status: String(body.status || 'Released'),
      boxOffice: body.boxOffice ? String(body.boxOffice) : undefined,
      posterUrl: body.posterUrl ? String(body.posterUrl) : undefined,
      posterTheme: body.posterTheme || 'gold',
      trailerUrl: body.trailerUrl ? String(body.trailerUrl) : undefined,
      fullMovieUrl: body.fullMovieUrl ? String(body.fullMovieUrl) : undefined,
      streamingUrl: body.streamingUrl ? String(body.streamingUrl) : undefined,
      songs: Array.isArray(body.songs) ? body.songs : [],
    };
    archive.movies.push(newMovie);
    writeArchive(archive);
    res.status(201).json(newMovie);
  });

  app.put('/api/admin/movies/:id', requireAdmin, (req: Request, res: Response) => {
    const {id} = req.params;
    const archive = readArchive();
    const index = archive.movies.findIndex((m) => m.id === id);
    if (index === -1) {
      res.status(404).json({error: 'Movie not found.'});
      return;
    }
    const existing = archive.movies[index];
    const body = req.body as Partial<Movie>;
    archive.movies[index] = {
      ...existing,
      ...body,
      id: existing.id,
      releaseYear: Number(body.releaseYear ?? existing.releaseYear),
    };
    writeArchive(archive);
    res.json(archive.movies[index]);
  });

  app.delete('/api/admin/movies/:id', requireAdmin, (req: Request, res: Response) => {
    const {id} = req.params;
    const archive = readArchive();
    const next = archive.movies.filter((m) => m.id !== id);
    if (next.length === archive.movies.length) {
      res.status(404).json({error: 'Movie not found.'});
      return;
    }
    archive.movies = next;
    writeArchive(archive);
    res.json({deleted: true});
  });

  app.put('/api/admin/biography', requireAdmin, (req: Request, res: Response) => {
    const body = req.body as Partial<Biography>;
    const archive = readArchive();
    archive.biography = {
      ...archive.biography,
      ...body,
    };
    writeArchive(archive);
    res.json(archive.biography);
  });

  app.post('/api/admin/awards', requireAdmin, (req: Request, res: Response) => {
    const body = req.body as Partial<Award>;
    if (!body.awardName || !body.movie || !body.category || !body.year) {
      res.status(400).json({error: 'Award name, year, movie, and category are required.'});
      return;
    }
    const archive = readArchive();
    const newAward: Award = {
      id: `aw-${Date.now()}`,
      awardName: String(body.awardName),
      body: String(body.body || 'Filmfare'),
      year: Number(body.year),
      movie: String(body.movie),
      category: String(body.category),
      result: String(body.result || 'Winner'),
    };
    archive.awards.push(newAward);
    writeArchive(archive);
    res.status(201).json(newAward);
  });

  app.delete('/api/admin/awards/:id', requireAdmin, (req: Request, res: Response) => {
    const {id} = req.params;
    const archive = readArchive();
    archive.awards = archive.awards.filter((a) => a.id !== id);
    writeArchive(archive);
    res.json({deleted: true});
  });

  app.post('/api/admin/upcoming', requireAdmin, (req: Request, res: Response) => {
    const body = req.body as Partial<UpcomingProject>;
    if (!body.title || !body.director) {
      res.status(400).json({error: 'Project title and director are required.'});
      return;
    }
    const archive = readArchive();
    const newProject: UpcomingProject = {
      id: `up-${Date.now()}`,
      title: String(body.title),
      expectedYear: String(body.expectedYear || 'TBA'),
      director: String(body.director),
      musicDirector: body.musicDirector ? String(body.musicDirector) : undefined,
      productionCompany: body.productionCompany ? String(body.productionCompany) : undefined,
      status: String(body.status || 'Announced'),
      synopsis: body.synopsis ? String(body.synopsis) : undefined,
    };
    archive.upcoming.push(newProject);
    writeArchive(archive);
    res.status(201).json(newProject);
  });

  app.delete('/api/admin/upcoming/:id', requireAdmin, (req: Request, res: Response) => {
    const {id} = req.params;
    const archive = readArchive();
    archive.upcoming = archive.upcoming.filter((u) => u.id !== id);
    writeArchive(archive);
    res.json({deleted: true});
  });

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(DIST_DIR, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
