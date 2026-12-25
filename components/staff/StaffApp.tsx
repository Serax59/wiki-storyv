'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { STAFF_API, withBase } from '@/lib/site';
import { getToken, loginUrl, setToken, StaffApiError, staffApi, type PageSummary, type StaffUser } from '@/lib/staff/api';
import { htmlToMarkdown, joinPage, markdownToHtml, pageHref, slugify, splitPage, type Frontmatter } from '@/lib/staff/markdown';
import { Editor, Toolbar, type OutlineItem } from './Editor';

const CATEGORIES = ['Règlement', 'Services publics', 'Légal', 'Illégal'] as const;

const LEVEL_LABEL = { admin: 'Responsable', editeur: 'Éditeur', redacteur: 'Rédacteur' } as const;
const canCreate = (user: StaffUser) => user.level !== 'redacteur';
const isAdmin = (user: StaffUser) => user.level === 'admin';

const LOGIN_ERRORS: Record<string, string> = {
  annule: 'Connexion annulée.',
  discord: 'Discord n’a pas validé la connexion. Réessaie.',
  'pas-membre': 'Ton compte n’est pas sur le Discord staff de Story V.',
  'pas-staff': 'Ton compte n’a pas le rôle staff : l’Espace staff t’est fermé.',
};

type Status = { kind: 'idle' | 'dirty' | 'saving' | 'saved' | 'error'; text: string };
type Open = { path: string; sha: string | null; data: Frontmatter; html: string };

const fileToBase64 = (file: File) =>
  new Promise<string>((ok, fail) => {
    const reader = new FileReader();
    reader.onload = () => ok(String(reader.result).split(',')[1] ?? '');
    reader.onerror = () => fail(reader.error);
    reader.readAsDataURL(file);
  });

export const StaffApp = () => {
  const [user, setUser] = useState<StaffUser | null>(null);
  const [booting, setBooting] = useState(true);
  const [loginError, setLoginError] = useState<string | null>(null);

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const token = hash.get('token');
    const error = hash.get('erreur');
    if (token || error) history.replaceState(null, '', window.location.pathname);
    if (token) setToken(token);
    if (error) setLoginError(LOGIN_ERRORS[error] ?? 'La connexion a échoué.');
    if (!STAFF_API || !getToken()) {
      setBooting(false);
      return;
    }
    staffApi
      .me()
      .then(setUser)
      .catch((e: StaffApiError) => {
        if (e.status === 401) setToken(null);
        setLoginError(e.message);
      })
      .finally(() => setBooting(false));
  }, []);

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  if (booting)
    return (
      <p className="staff-center" role="status">
        Chargement de l’Espace staff…
      </p>
    );
  if (!user) return <Login error={loginError} />;
  return <Workspace user={user} onLogout={logout} />;
};

const Login = ({ error }: { error: string | null }) => (
  <div className="staff-login">
    <div className="staff-login__card">
      <img src={withBase('/images/logo.png')} alt="" width={72} height={72} />
      <p className="kicker">Espace staff</p>
      <h1>Modifier le wiki</h1>
      <p>Connecte-toi avec ton compte Discord. Seuls les membres du staff Story V peuvent entrer.</p>
      {error && (
        <p className="staff-alert" role="alert">
          {error}
        </p>
      )}
      {STAFF_API ? (
        <a className="btn btn--accent staff-login__btn" href={loginUrl()}>
          Se connecter avec Discord
        </a>
      ) : (
        <p className="staff-alert">L’Espace staff n’est pas encore branché à son serveur. Il sera disponible dès la mise en ligne sur le VPS.</p>
      )}
      <a className="staff-link" href={withBase('/wiki/')}>
        Retour au wiki
      </a>
    </div>
  </div>
);

const StaffBar = ({ user, onLogout, crumb }: { user: StaffUser; onLogout: () => void; crumb?: string }) => (
  <header className="staff-bar">
    <a className="staff-bar__brand" href={withBase('/staff/')}>
      <img src={withBase('/images/logo.png')} alt="" width={34} height={34} />
      <span>
        Espace staff <em>Wiki</em>
      </span>
    </a>
    {crumb && <span className="staff-bar__crumb">{crumb}</span>}
    <span className="staff-bar__user">
      {user.avatar && <img src={user.avatar} alt="" width={28} height={28} />}
      {user.name}
      <span className="staff-grade">{LEVEL_LABEL[user.level] ?? user.level}</span>
    </span>
    <a className="btn btn--card staff-bar__btn staff-bar__site" href={withBase('/wiki/')} target="_blank" rel="noreferrer">
      Voir le wiki
    </a>
    <button type="button" className="btn btn--card staff-bar__btn" onClick={onLogout}>
      Déconnexion
    </button>
  </header>
);

const Workspace = ({ user, onLogout }: { user: StaffUser; onLogout: () => void }) => {
  const [pages, setPages] = useState<PageSummary[] | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const [open, setOpen] = useState<Open | null>(null);
  const [loadingPath, setLoadingPath] = useState<string | null>(null);

  const loadPages = useCallback(() => {
    setListError(null);
    staffApi
      .pages()
      .then(setPages)
      .catch((e: Error) => setListError(e.message));
  }, []);

  useEffect(loadPages, [loadPages]);

  const openPage = async (path: string) => {
    setLoadingPath(path);
    try {
      const file = await staffApi.page(path);
      const { data, body } = splitPage(file.text);
      setOpen({ path, sha: file.sha, data, html: markdownToHtml(body) });
    } catch (e) {
      setListError((e as Error).message);
    } finally {
      setLoadingPath(null);
    }
  };

  const createPage = (title: string, category: string) => {
    const slug = slugify(title) || 'nouvelle-page';
    const path = category === 'Règlement' ? `content/wiki/reglement/${slug}.md` : `content/wiki/${slug}.md`;
    if (pages?.some((p) => p.path === path)) {
      setListError('Une page avec ce titre existe déjà.');
      return;
    }
    setOpen({ path, sha: null, data: { title, description: '', category, order: 99 }, html: '<h2>Première section</h2><p></p>' });
  };

  const close = () => {
    setOpen(null);
    loadPages();
  };

  return (
    <div className="staff">
      <StaffBar user={user} onLogout={onLogout} crumb={open ? String(open.data.title ?? '') : undefined} />
      {open ? (
        <PageEditor key={open.path} page={open} user={user} onClose={close} />
      ) : (
        <PageList user={user} pages={pages} error={listError} loadingPath={loadingPath} onOpen={openPage} onCreate={createPage} onRetry={loadPages} />
      )}
    </div>
  );
};

type ListProps = {
  user: StaffUser;
  pages: PageSummary[] | null;
  error: string | null;
  loadingPath: string | null;
  onOpen: (path: string) => void;
  onCreate: (title: string, category: string) => void;
  onRetry: () => void;
};

const PageList = ({ user, pages, error, loadingPath, onOpen, onCreate, onRetry }: ListProps) => {
  const [query, setQuery] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<string>(CATEGORIES[0]);
  const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const filtered = useMemo(() => (pages ?? []).filter((p) => norm(`${p.title} ${p.category}`).includes(norm(query))), [pages, query]);
  const groups = [...CATEGORIES, 'Autre'].map((c) => ({
    category: c,
    items: filtered
      .filter((p) => (c === 'Autre' ? !CATEGORIES.includes(p.category as (typeof CATEGORIES)[number]) : p.category === c))
      .sort((a, b) => a.path.localeCompare(b.path)),
  }));

  return (
    <div className="staff-wrap">
      <p className="kicker">Espace staff</p>
      <h1 className="staff-title">Pages du wiki</h1>
      <p className="staff-lead">Choisis une page pour la modifier. Chaque publication met le site à jour en 1 à 2 minutes.</p>

      <div className="staff-list-tools">
        <input
          className="staff-input"
          type="search"
          placeholder="Chercher une page…"
          aria-label="Chercher une page"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {canCreate(user) && (
          <form
            className="staff-new"
            onSubmit={(e) => {
              e.preventDefault();
              if (newTitle.trim()) onCreate(newTitle.trim(), newCategory);
            }}
          >
            <label className="sr-only" htmlFor="new-title">
              Titre de la nouvelle page
            </label>
            <input
              id="new-title"
              className="staff-input"
              placeholder="Titre de la nouvelle page"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />
            <label className="sr-only" htmlFor="new-cat">
              Catégorie
            </label>
            <select id="new-cat" className="staff-input" value={newCategory} onChange={(e) => setNewCategory(e.target.value)}>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <button className="btn btn--accent" type="submit" disabled={!newTitle.trim()}>
              Nouvelle page
            </button>
          </form>
        )}
      </div>

      {error && (
        <p className="staff-alert" role="alert">
          {error}{' '}
          <button type="button" className="staff-link" onClick={onRetry}>
            Réessayer
          </button>
        </p>
      )}
      {!pages && !error && (
        <p role="status" className="staff-muted">
          Chargement des pages…
        </p>
      )}
      {pages && filtered.length === 0 && <p className="staff-muted">Aucune page ne correspond à « {query} ».</p>}

      {groups
        .filter((g) => g.items.length)
        .map((g) => (
          <section key={g.category} className="staff-group">
            <h2>
              {g.category} <small>{g.items.length}</small>
            </h2>
            <ul>
              {g.items.map((p) => (
                <li key={p.path}>
                  <button type="button" className="staff-row" onClick={() => onOpen(p.path)} disabled={loadingPath !== null || !p.editable}>
                    <b>{p.title || p.path}</b>
                    <small>{p.editable ? pageHref(p.path) : 'Pas modifiable avec ton grade'}</small>
                    <span aria-hidden="true">{p.editable ? (loadingPath === p.path ? '…' : '→') : '—'}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
    </div>
  );
};

const PageEditor = ({ page, user, onClose }: { page: Open; user: StaffUser; onClose: () => void }) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLDialogElement>(null);
  const [data, setData] = useState<Frontmatter>(page.data);
  const [sha, setSha] = useState<string | null>(page.sha);
  const [outline, setOutline] = useState<OutlineItem[]>([]);
  const [status, setStatus] = useState<Status>(
    page.sha ? { kind: 'idle', text: 'En ligne, aucune modification' } : { kind: 'dirty', text: 'Nouvelle page, pas encore publiée' },
  );
  const href = pageHref(page.path);

  const markDirty = useCallback(() => setStatus({ kind: 'dirty', text: 'Modifications non publiées' }), []);
  const setField = (key: string, value: unknown) => {
    setData((d) => ({ ...d, [key]: value }));
    markDirty();
  };

  const publish = useCallback(async () => {
    if (!editorRef.current || status.kind === 'saving') return;
    if (!String(data.title ?? '').trim()) {
      setStatus({ kind: 'error', text: 'Donne un titre à la page avant de publier.' });
      return;
    }
    setStatus({ kind: 'saving', text: 'Publication…' });
    try {
      const body = htmlToMarkdown(editorRef.current.innerHTML);
      const essentiel = (Array.isArray(data.essentiel) ? data.essentiel : []).map((l) => l.trim()).filter(Boolean);
      const res = await staffApi.save(page.path, joinPage({ ...data, essentiel }, body), sha);
      setSha(res.sha);
      setStatus({ kind: 'saved', text: 'Publié ! Le site sera à jour dans 1 à 2 minutes.' });
    } catch (e) {
      setStatus({ kind: 'error', text: (e as Error).message });
    }
  }, [data, page.path, sha, status.kind]);

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        void publish();
      }
    };
    const onLeave = (e: BeforeUnloadEvent) => {
      if (status.kind === 'dirty') e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('beforeunload', onLeave);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('beforeunload', onLeave);
    };
  }, [publish, status.kind]);

  const uploadImage = async (file: File) => {
    setStatus({ kind: 'saving', text: 'Envoi de l’image…' });
    try {
      const { src } = await staffApi.image(file.type, await fileToBase64(file));
      markDirty();
      return { src: URL.createObjectURL(file), path: src };
    } catch (e) {
      setStatus({ kind: 'error', text: (e as Error).message });
      return null;
    }
  };

  const remove = async () => {
    confirmRef.current?.close();
    if (!sha) {
      onClose();
      return;
    }
    setStatus({ kind: 'saving', text: 'Retrait de la page…' });
    try {
      await staffApi.remove(page.path, sha);
      onClose();
    } catch (e) {
      setStatus({ kind: 'error', text: (e as Error).message });
    }
  };

  const back = () => {
    if (status.kind === 'dirty' && !window.confirm('Tu as des modifications non publiées. Quitter quand même ?')) return;
    onClose();
  };

  const scrollTo = (index: number) => editorRef.current?.querySelectorAll('h2, h3')[index]?.scrollIntoView({ behavior: 'smooth', block: 'center' });

  const essentiel = Array.isArray(data.essentiel) ? data.essentiel.join('\n') : '';

  return (
    <div className="staff-wrap staff-edit">
      <nav className="breadcrumb" aria-label="Fil d’Ariane">
        <button type="button" className="staff-link" onClick={back}>
          Pages du wiki
        </button>
        <span aria-hidden="true"> › </span>
        <span>{String(data.title || 'Nouvelle page')}</span>
      </nav>

      <div className="staff-edit__layout">
        <div className="staff-edit__main">
          <p className="kicker">{String(data.category ?? '')}</p>
          <label className="sr-only" htmlFor="f-title">
            Titre de la page
          </label>
          <input
            id="f-title"
            className="staff-h1"
            value={String(data.title ?? '')}
            placeholder="Titre de la page"
            onChange={(e) => setField('title', e.target.value)}
          />

          <div className="staff-fields">
            <label>
              <span>Catégorie</span>
              <select className="staff-input" value={String(data.category ?? '')} onChange={(e) => setField('category', e.target.value)}>
                {CATEGORIES.filter((c) => user.categories.length === 0 || user.categories.includes(c) || c === data.category).map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="staff-fields__wide">
              <span>Description (sous le titre et dans la recherche)</span>
              <input className="staff-input" value={String(data.description ?? '')} onChange={(e) => setField('description', e.target.value)} />
            </label>
            <label className="staff-fields__full">
              <span>L’essentiel en 30 secondes (une règle par ligne)</span>
              <textarea className="staff-input" rows={4} value={essentiel} onChange={(e) => setField('essentiel', e.target.value.split('\n'))} />
            </label>
          </div>

          <p className="staff-meta">
            <b>{outline.filter((o) => o.level === 2).length}</b> sections <span>{href}</span>
          </p>

          <div className="staff-sticky">
            <Toolbar onPickImage={() => fileInput.current?.click()} onChange={markDirty} />
          </div>
          <input
            ref={fileInput}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            hidden
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (!file) return;
              editorRef.current?.focus();
              const result = await uploadImage(file);
              if (result) document.execCommand('insertHTML', false, `<img src="${result.src}" data-path="${result.path}" alt="">`);
            }}
          />
          <Editor initialHtml={page.html} editorRef={editorRef} onChange={markDirty} onImage={uploadImage} onOutline={setOutline} />
        </div>

        <aside className="staff-edit__aside">
          <div className="staff-card staff-card--dark">
            <h2>Publier</h2>
            <p className={`staff-status staff-status--${status.kind}`} role="status" aria-live="polite">
              {status.text}
            </p>
            <button type="button" className="btn btn--accent staff-full" onClick={() => void publish()} disabled={status.kind === 'saving'}>
              {status.kind === 'saving' ? 'Patiente…' : 'Publier'}
            </button>
            <button type="button" className="btn btn--card staff-full" onClick={back}>
              Retour à la liste
            </button>
            <hr />
            {sha && (
              <a className="staff-link" href={withBase(href)} target="_blank" rel="noreferrer">
                Voir la page en ligne
              </a>
            )}
            {(!sha || isAdmin(user)) && (
              <button type="button" className="staff-link staff-link--danger" onClick={() => confirmRef.current?.showModal()}>
                {sha ? 'Retirer la page du site' : 'Abandonner cette page'}
              </button>
            )}
          </div>

          {outline.length > 0 && (
            <div className="staff-card">
              <p className="staff-card__title">Sommaire</p>
              <ol className="staff-outline">
                {outline.map((o) => (
                  <li key={o.index} className={o.level === 3 ? 'is-sub' : ''}>
                    <button type="button" onClick={() => scrollTo(o.index)}>
                      {o.text}
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          )}

          <div className="staff-card staff-help">
            <p>
              <b>Titre</b> et <b>Sous-titre</b> forment le sommaire de la page. <b>Important</b> met une règle en gras souligné rouge. <b>Encadré</b> met un
              paragraphe en avant. <b>Image</b> ajoute une capture : tu peux aussi la coller (Ctrl+V) ou la glisser dans la page. Clique sur une image puis
              Suppr pour l’enlever. <b>Ctrl+S</b> publie.
            </p>
          </div>
        </aside>
      </div>

      <dialog ref={confirmRef} className="staff-dialog" aria-labelledby="confirm-title">
        <h2 id="confirm-title">{sha ? 'Retirer cette page du site ?' : 'Abandonner cette page ?'}</h2>
        <p>
          {sha
            ? 'Elle disparaîtra du wiki dans 1 à 2 minutes. Elle reste récupérable dans l’historique GitHub.'
            : 'Elle n’a jamais été publiée : rien ne sera perdu sur le site.'}
        </p>
        <div className="staff-dialog__actions">
          <button type="button" className="btn btn--card" onClick={() => confirmRef.current?.close()}>
            Annuler
          </button>
          <button type="button" className="btn btn--danger" onClick={() => void remove()}>
            {sha ? 'Retirer la page' : 'Abandonner'}
          </button>
        </div>
      </dialog>
    </div>
  );
};
