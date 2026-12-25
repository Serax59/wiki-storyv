// Espace staff du wiki Story V : connexion Discord + publication sur GitHub.
// Écrit en API web standard (Request/Response), lancé sous Node 22 par server.js (PM2 sur le VPS).

const DISCORD = 'https://discord.com/api/v10';
const GITHUB = 'https://api.github.com';
const SESSION_HOURS = 12;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const PAGE_PATH = /^content\/wiki\/[a-z0-9-]+(\/[a-z0-9-]+)*\.md$/;
const IMAGE_EXT = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' };

const enc = new TextEncoder();
const b64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64url = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const utf8ToB64 = (text) => {
  const bytes = enc.encode(text);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
};
const b64ToUtf8 = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\n/g, '')), (c) => c.charCodeAt(0)));

// Grades : admin = tout (créer, modifier, retirer) ; editeur = créer et modifier ; redacteur = modifier
// les pages existantes des catégories de REDACTEUR_CATEGORIES (toutes si vide).
const LEVELS = ['redacteur', 'editeur', 'admin'];
const roleList = (value) => (value ?? '').split(',').map((r) => r.trim()).filter(Boolean);
const levelFor = (env, roles) => {
  for (const level of [...LEVELS].reverse()) {
    if (roleList(env[`ROLES_${level.toUpperCase()}`]).some((r) => roles.includes(r))) return level;
  }
  return null;
};
const atLeast = (user, level) => LEVELS.indexOf(user.level) >= LEVELS.indexOf(level);
const canEditCategory = (env, user, category) => {
  if (atLeast(user, 'editeur')) return true;
  const allowed = roleList(env.REDACTEUR_CATEGORIES);
  return allowed.length === 0 || allowed.includes(category);
};
const requireLevel = (user, level, message) => {
  if (!atLeast(user, level)) throw new HttpError(403, message);
};

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const hmacKey = (secret) => crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);

const signSession = async (env, user) => {
  const payload = b64url(enc.encode(JSON.stringify({ ...user, exp: Date.now() + SESSION_HOURS * 3600e3 })));
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(env.SESSION_SECRET), enc.encode(payload));
  return `${payload}.${b64url(sig)}`;
};

const readSession = async (env, request) => {
  const token = (request.headers.get('authorization') ?? '').replace(/^Bearer /, '');
  const [payload, sig] = token.split('.');
  if (!payload || !sig) throw new HttpError(401, 'Connecte-toi avec Discord.');
  const ok = await crypto.subtle.verify('HMAC', await hmacKey(env.SESSION_SECRET), fromB64url(sig), enc.encode(payload));
  if (!ok) throw new HttpError(401, 'Session invalide, reconnecte-toi.');
  const user = JSON.parse(new TextDecoder().decode(fromB64url(payload)));
  if (user.exp < Date.now()) throw new HttpError(401, 'Session expirée, reconnecte-toi.');
  return user;
};

const github = async (env, path, init = {}) => {
  const res = await fetch(`${env.GITHUB_API || GITHUB}/repos/${env.REPO}${path}`, {
    ...init,
    headers: {
      authorization: `Bearer ${env.GITHUB_TOKEN}`,
      accept: 'application/vnd.github+json',
      'user-agent': 'storyv-wiki-staff',
      ...(init.body ? { 'content-type': 'application/json' } : {}),
    },
  });
  if (res.status === 409) throw new HttpError(409, 'Quelqu’un a modifié cette page entre-temps. Recharge-la avant de publier.');
  if (res.status === 404) throw new HttpError(404, 'Page introuvable.');
  if (!res.ok) throw new HttpError(502, `GitHub a refusé la demande (${res.status}).`);
  return res.json();
};

const branch = (env) => env.BRANCH || 'main';

const readTitle = (text) => {
  const fm = text.match(/^---\n([\s\S]*?)\n---/);
  const line = (key) => fm?.[1].match(new RegExp(`^${key}:\\s*(.+)$`, 'm'))?.[1].trim().replace(/^["']|["']$/g, '');
  return { title: line('title') ?? '', category: line('category') ?? '' };
};

const listPages = async (env) => {
  const tree = await github(env, `/git/trees/${branch(env)}?recursive=1`);
  const files = tree.tree.filter((f) => f.type === 'blob' && PAGE_PATH.test(f.path));
  return Promise.all(
    files.map(async (f) => {
      const blob = await github(env, `/git/blobs/${f.sha}`);
      return { path: f.path, ...readTitle(b64ToUtf8(blob.content)) };
    }),
  );
};

const checkPath = (path) => {
  if (typeof path !== 'string' || !PAGE_PATH.test(path)) throw new HttpError(400, 'Chemin de page invalide.');
  return path;
};

const commitMessage = (verb, path, user) => `Wiki : ${verb} ${path.replace(/^content\/wiki\//, '')} (par ${user.name} via l'Espace staff)`;

const routes = {
  'GET /login': async (env, request) => {
    const params = new URLSearchParams({
      client_id: env.DISCORD_CLIENT_ID,
      redirect_uri: `${env.API_URL}/callback`,
      response_type: 'code',
      scope: 'identify guilds.members.read',
      prompt: 'none',
    });
    return Response.redirect(`https://discord.com/oauth2/authorize?${params}`, 302);
  },

  'GET /callback': async (env, request) => {
    const url = new URL(request.url);
    const back = (hash) => Response.redirect(`${env.SITE_URL}/staff/#${hash}`, 302);
    const code = url.searchParams.get('code');
    if (!code) return back('erreur=annule');
    const tokenRes = await fetch(`${DISCORD}/oauth2/token`, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: env.DISCORD_CLIENT_ID,
        client_secret: env.DISCORD_CLIENT_SECRET,
        grant_type: 'authorization_code',
        code,
        redirect_uri: `${env.API_URL}/callback`,
      }),
    });
    if (!tokenRes.ok) return back('erreur=discord');
    const { access_token } = await tokenRes.json();
    const auth = { authorization: `Bearer ${access_token}` };
    const memberRes = await fetch(`${DISCORD}/users/@me/guilds/${env.STAFF_GUILD_ID}/member`, { headers: auth });
    if (!memberRes.ok) return back('erreur=pas-membre');
    const member = await memberRes.json();
    const level = levelFor(env, member.roles);
    if (!level) return back('erreur=pas-staff');
    const u = member.user;
    const avatar = u.avatar ? `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.png?size=64` : null;
    const token = await signSession(env, { id: u.id, name: member.nick || u.global_name || u.username, avatar, level });
    return back(`token=${token}`);
  },

  'GET /me': async (env, request) => {
    const user = await readSession(env, request);
    return { ...user, categories: atLeast(user, 'editeur') ? [] : roleList(env.REDACTEUR_CATEGORIES) };
  },

  'GET /pages': async (env, request) => {
    const user = await readSession(env, request);
    const pages = await listPages(env);
    return pages.map((p) => ({ ...p, editable: canEditCategory(env, user, p.category) }));
  },

  'GET /page': async (env, request) => {
    await readSession(env, request);
    const path = checkPath(new URL(request.url).searchParams.get('path'));
    const file = await github(env, `/contents/${path}?ref=${branch(env)}`);
    return { path, sha: file.sha, text: b64ToUtf8(file.content) };
  },

  'PUT /page': async (env, request) => {
    const user = await readSession(env, request);
    const { path, text, sha } = await request.json();
    checkPath(path);
    if (typeof text !== 'string' || text.length > 300_000) throw new HttpError(400, 'Contenu invalide.');
    if (!sha) requireLevel(user, 'editeur', 'Ton grade ne permet pas de créer une page.');
    const newCategory = readTitle(text).category;
    if (!canEditCategory(env, user, newCategory)) throw new HttpError(403, `Ton grade ne permet pas de modifier la catégorie ${newCategory}.`);
    if (sha) {
      const current = await github(env, `/contents/${path}?ref=${branch(env)}`);
      const oldCategory = readTitle(b64ToUtf8(current.content)).category;
      if (!canEditCategory(env, user, oldCategory)) throw new HttpError(403, `Ton grade ne permet pas de modifier la catégorie ${oldCategory}.`);
    }
    const res = await github(env, `/contents/${path}`, {
      method: 'PUT',
      body: JSON.stringify({ message: commitMessage(sha ? 'modifie' : 'crée', path, user), content: utf8ToB64(text), sha: sha || undefined, branch: branch(env) }),
    });
    return { sha: res.content.sha };
  },

  'DELETE /page': async (env, request) => {
    const user = await readSession(env, request);
    requireLevel(user, 'admin', 'Seuls les responsables peuvent retirer une page du site.');
    const { path, sha } = await request.json();
    checkPath(path);
    await github(env, `/contents/${path}`, {
      method: 'DELETE',
      body: JSON.stringify({ message: commitMessage('retire', path, user), sha, branch: branch(env) }),
    });
    return { ok: true };
  },

  'POST /image': async (env, request) => {
    const user = await readSession(env, request);
    const { type, data } = await request.json();
    const ext = IMAGE_EXT[type];
    if (!ext || typeof data !== 'string') throw new HttpError(400, 'Format d’image non pris en charge (PNG, JPG, WebP ou GIF).');
    if (data.length * 0.75 > MAX_IMAGE_BYTES) throw new HttpError(413, 'Image trop lourde (5 Mo maximum).');
    const name = `${new Date().toISOString().slice(0, 10)}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    const path = `public/images/uploads/${name}`;
    await github(env, `/contents/${path}`, {
      method: 'PUT',
      body: JSON.stringify({ message: `Wiki : image ${name} (par ${user.name} via l'Espace staff)`, content: data, branch: branch(env) }),
    });
    return { src: `/images/uploads/${name}` };
  },
};

const cors = (env) => ({
  'access-control-allow-origin': new URL(env.SITE_URL).origin,
  'access-control-allow-headers': 'authorization, content-type',
  'access-control-allow-methods': 'GET, PUT, POST, DELETE, OPTIONS',
  'access-control-max-age': '86400',
});

export const handle = async (request, env) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(env) });
  const path = new URL(request.url).pathname.replace(/^\/api(?=\/)/, '');
  const route = routes[`${request.method} ${path}`];
  if (!route) return new Response('Introuvable', { status: 404, headers: cors(env) });
  try {
    const result = await route(env, request);
    if (result instanceof Response) return result;
    return Response.json(result, { headers: cors(env) });
  } catch (error) {
    const status = error instanceof HttpError ? error.status : 500;
    const message = error instanceof HttpError ? error.message : 'Erreur du serveur, réessaie dans un instant.';
    if (status === 500) console.error(error);
    return Response.json({ error: message }, { status, headers: cors(env) });
  }
};
