'use client';

import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { withBase } from '@/lib/site';
import { retenirAcces } from '@/lib/staff/admin';
import { loginUrl, panelUrl, StaffApiError, staffApi, type PageSummary, type StaffUser } from '@/lib/staff/api';
import { preparerImage } from '@/lib/staff/image';
import { cheminNouvellePage, htmlToMarkdown, markdownToHtml, pageHref, type Frontmatter } from '@/lib/staff/markdown';
import { Fenetre } from '../Fenetre';
import { Fond } from '../Fond';
import { FormulaireCode } from '../FormulaireCode';
import { arrowLeft, arrowRight, chevronDown, circleCheck, clock, discord, externalLink, globe, image, lock, logOut, pencil, plus, search, send, settings, trash2, triangleAlert, type Trace as Dessin } from '../icones/traces';
import { Logo } from '../Logo';
import { Trace } from '../Trace';
import { Vague } from '../Vague';
import { Alerte, Attente, Confirmation } from './commun';
import { Editor, insertImages, Toolbar, type OutlineItem } from './Editor';
import { Historique } from './Historique';
import { Plan } from './Plan';
import { Retirees } from './Retirees';
import { encadre, important, sousTitre, titre as traceTitre } from './traces';

const CATEGORIES = ['Règlement', 'Services publics', 'Légal', 'Illégal'] as const;

const LEVEL_LABEL = { admin: 'Responsable', editeur: 'Éditeur', redacteur: 'Rédacteur', lecteur: 'Lecteur' } as const;
const canCreate = (user: StaffUser) => user.level === 'admin' || user.level === 'editeur';
const isAdmin = (user: StaffUser) => user.level === 'admin';

const LOGIN_ERRORS: Record<string, string> = {
  annule: 'Connexion annulée.',
  discord: 'Discord n’a pas validé la connexion. Réessaie.',
  'pas-membre': 'Ton compte n’est pas sur le Discord staff de Story V.',
  'pas-staff': 'Ton compte n’a pas le rôle staff : l’Espace staff t’est fermé.',
  expire: 'La connexion a expiré. Réessaie.',
  attente: 'Trop de connexions d’un coup. Attends une minute, puis réessaie.',
  ferme: 'L’Espace staff n’est pas encore ouvert.',
};

const integre = () => window.self !== window.top || new URLSearchParams(window.location.search).has('panel');

type Status = { kind: 'idle' | 'dirty' | 'saving' | 'saved' | 'error'; text: string; detail?: string };
type Retour = { path: string; y: number };
type Open = { path: string; sha: string | null; data: Frontmatter; illisibles: (keyof Frontmatter)[]; body: string; html: string; rang?: number };

const NOUVELLE_PAGE = '## Première section';
const CHAMP_ILLISIBLE = 'Écrit sur GitHub dans une forme que l’éditeur ne sait pas lire. Ce champ reste en ligne tel quel.';

const EN_LIGNE: Status = { kind: 'idle', text: 'En ligne, aucune modification' };
const TITRE_VIDE: Status = { kind: 'error', text: 'Pas publié', detail: 'Donne un titre à la page avant de publier.' };

const TRACE_STATUT: Record<Status['kind'], Dessin> = { idle: globe, dirty: pencil, saving: send, saved: circleCheck, error: triangleAlert };

export const StaffApp = ({ scene }: { scene: ReactNode }) => {
  const [user, setUser] = useState<StaffUser | null>(null);
  const [booting, setBooting] = useState(true);
  const [ouvert, setOuvert] = useState(false);
  const [parCode, setParCode] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  useEffect(() => {
    const error = new URLSearchParams(window.location.hash.slice(1)).get('erreur');
    if (error) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
      setLoginError(Object.hasOwn(LOGIN_ERRORS, error) ? LOGIN_ERRORS[error]! : 'La connexion a échoué.');
    }
    let redirige = false;
    staffApi
      .etat()
      .then(async (etat) => {
        setOuvert(etat.ouvert);
        setParCode(etat.parCode ?? false);
        const connecte = etat.connecte ? await staffApi.me() : null;
        if (etat.ouvert) retenirAcces(connecte !== null);
        if (connecte && window.self === window.top) {
          redirige = true;
          window.location.replace(panelUrl);
        } else setUser(connecte);
      })
      .catch((e: Error) => setLoginError(e.message))
      .finally(() => redirige || setBooting(false));
  }, []);

  const leave = useCallback((message: string | null) => {
    retenirAcces(false);
    setLoginError(message);
    setUser(null);
  }, []);

  const connecte = user !== null;
  useEffect(() => {
    if (!connecte) return;
    const verifier = () =>
      staffApi.me().then(
        (frais) => setUser((actuel) => (actuel?.level === frais.level && actuel.titre === frais.titre && String(actuel.categories) === String(frais.categories) ? actuel : frais)),
        (e: StaffApiError) => e.status === 401 && leave(e.message),
      );
    const minuterie = setInterval(verifier, 15_000);
    return () => clearInterval(minuterie);
  }, [connecte, leave]);

  const logout = () => {
    staffApi
      .logout()
      .then(() => leave(null))
      .catch((e: Error) => leave(`${e.message} Ta session est encore ouverte : recharge la page pour te déconnecter.`));
  };

  if (booting)
    return (
      <div className="staff-center">
        <Logo taille={112} priorite />
        <h1 className="sr-only">Espace staff</h1>
        <p role="status">Chargement de l’Espace staff…</p>
        <Attente />
      </div>
    );
  if (!user) return <Login error={loginError} ouvert={ouvert} parCode={parCode} scene={scene} />;
  return <Workspace user={user} onLogout={logout} onExpired={leave} />;
};

const Login = ({ error, ouvert, parCode, scene }: { error: string | null; ouvert: boolean; parCode: boolean; scene: ReactNode }) => (
  <div className="staff-login">
    {scene}
    <div className="staff-login__volet">
      <div className="staff-login__pli">
        <Vague />
      </div>
      <div className="staff-login__card">
        <Logo taille={132} priorite />
        <h1>Espace staff</h1>
        <p>Connecte-toi avec ton compte Discord. Seuls les membres du staff Story&nbsp;V peuvent entrer.</p>
        {error && <Alerte urgente>{error}</Alerte>}
        {ouvert && parCode ? (
          <FormulaireCode onConnecte={() => window.location.reload()} />
        ) : ouvert ? (
          <a className="bouton bouton--principal bouton--grand staff-login__btn" href={loginUrl}>
            <Trace trace={discord} taille={22} />
            Se connecter avec Discord
          </a>
        ) : (
          <Alerte trace={lock}>L’Espace staff est fermé pour le moment. Reviens plus tard.</Alerte>
        )}
        {!integre() && (
          <a className="lien" href={withBase('/wiki/')}>
            <Trace trace={arrowLeft} taille={18} />
            Retour au wiki
          </a>
        )}
      </div>
    </div>
  </div>
);

type BarProps = { user: StaffUser; onLogout: () => void; fil?: { titre: string; onRetour: () => void }; statut?: Status; children?: ReactNode };

const StaffBar = ({ user, onLogout, fil, statut, children }: BarProps) => {
  const barre = useRef<HTMLElement>(null);
  const cadre = integre();

  useLayoutEffect(() => {
    const mesurer = () => document.documentElement.style.setProperty('--tete', `${Math.floor(barre.current!.getBoundingClientRect().height)}px`);
    mesurer();
    const observateur = new ResizeObserver(mesurer);
    observateur.observe(barre.current!);
    return () => observateur.disconnect();
  }, []);

  return (
    <header ref={barre} className={`staff-bar ${fil ? 'staff-bar--edition' : ''} ${cadre ? 'staff-bar--integre' : ''}`.trim()}>
      {!cadre && (
        <a className="staff-bar__brand" href={withBase('/staff/')}>
          <Logo taille={56} priorite />
          <span>Espace staff</span>
        </a>
      )}
      {fil && (
        <nav className="staff-fil" aria-label="Fil d’Ariane">
          <button type="button" onClick={fil.onRetour}>
            <Trace trace={arrowLeft} taille={18} />
            <span>Pages du wiki</span>
          </button>
          <span className="staff-fil__titre" aria-current="page">
            {fil.titre || 'Nouvelle page'}
          </span>
        </nav>
      )}
      {statut && (
        <p className={`staff-status staff-status--${statut.kind}`} role="status" aria-live="polite">
          <Trace trace={TRACE_STATUT[statut.kind]} taille={18} />
          <span>{statut.text}</span>
        </p>
      )}
      {children}
      {!cadre && (
        <div className="staff-bar__user">
          {user.avatar && <img src={user.avatar} alt="" width={36} height={36} />}
          <span>
            <b>{user.name}</b>
            <small className="staff-grade">{user.level === 'lecteur' ? LEVEL_LABEL.lecteur : (user.titre ?? LEVEL_LABEL[user.level])}</small>
          </span>
        </div>
      )}
      {!cadre && canCreate(user) && (
        <a className="staff-bar__btn staff-bar__site" title="Panel du bot" href={panelUrl} target="_blank" rel="noreferrer">
          <Trace trace={settings} />
          <span>Panel du bot</span>
        </a>
      )}
      <a className="staff-bar__btn staff-bar__site" title="Voir le wiki" href={withBase('/wiki/')} target="_blank" rel="noreferrer">
        <Trace trace={externalLink} />
        <span>Voir le wiki</span>
      </a>
      {!cadre && (
        <button type="button" className="staff-bar__btn" title="Déconnexion" onClick={onLogout}>
          <Trace trace={logOut} />
          <span>Déconnexion</span>
        </button>
      )}
    </header>
  );
};

type WorkspaceProps = { user: StaffUser; onLogout: () => void; onExpired: (message: string) => void };

const Workspace = ({ user, onLogout, onExpired }: WorkspaceProps) => {
  const [pages, setPages] = useState<PageSummary[] | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const [open, setOpen] = useState<Open | null>(null);
  const [loadingPath, setLoadingPath] = useState<string | null>(null);
  const [openError, setOpenError] = useState<{ path: string; message: string } | null>(null);
  const [retour, setRetour] = useState<Retour | null>(null);

  const loadPages = useCallback(() => {
    setListError(null);
    staffApi
      .pages()
      .then(setPages)
      .catch((e: StaffApiError) => (e.status === 401 ? onExpired(e.message) : setListError(e.message)));
  }, [onExpired]);

  useEffect(loadPages, [loadPages, user]);

  const montrer = (page: Open) => {
    setRetour({ path: page.path, y: window.scrollY });
    setOpen(page);
  };

  const openPage = async (path: string) => {
    if (loadingPath) return;
    setLoadingPath(path);
    setOpenError(null);
    try {
      const page = await staffApi.page(path);
      montrer({ ...page, html: markdownToHtml(page.body) });
    } catch (e) {
      const { status, message } = e as StaffApiError;
      if (status === 401) onExpired(message);
      else setOpenError({ path, message });
    } finally {
      setLoadingPath(null);
    }
  };

  const createPage = (title: string, category: string) => {
    const path = cheminNouvellePage(title, category);
    const prises = [pageHref('content/wiki/index.md'), ...(pages ?? []).map((p) => pageHref(p.path))];
    if (prises.includes(pageHref(path))) return 'Une page existe déjà à cette adresse. Choisis un autre titre.';
    montrer({ path, sha: null, data: { title, category, order: 99 }, illisibles: [], body: NOUVELLE_PAGE, html: `${markdownToHtml(NOUVELLE_PAGE)}<p><br></p>` });
    return null;
  };

  const close = (path: string) => {
    setRetour((r) => r && { ...r, path });
    setOpen(null);
    loadPages();
  };

  const recharger = async (path: string) => {
    const page = await staffApi.page(path);
    setOpen({ ...page, html: markdownToHtml(page.body), rang: Date.now() });
  };

  return open && user.level === 'lecteur' ? (
    <PageLecture key={open.path} page={open} user={user} onClose={close} onLogout={onLogout} onRecharger={recharger} />
  ) : open ? (
    <PageEditor key={`${open.path} ${open.rang ?? ''}`} page={open} user={user} onClose={close} onLogout={onLogout} onRecharger={recharger} />
  ) : (
    <div className="staff">
      <StaffBar user={user} onLogout={onLogout} />
      <PageList user={user} pages={pages} error={listError} openError={openError} loadingPath={loadingPath} retour={retour} onOpen={openPage} onCreate={createPage} onRetry={loadPages} />
    </div>
  );
};

type ListProps = {
  user: StaffUser;
  pages: PageSummary[] | null;
  error: string | null;
  openError: { path: string; message: string } | null;
  loadingPath: string | null;
  retour: Retour | null;
  onOpen: (path: string) => void;
  onCreate: (title: string, category: string) => string | null;
  onRetry: () => void;
};

const amener = (element: HTMLElement | null) => element?.scrollIntoView({ block: 'nearest' });

const PageList = ({ user, pages, error, openError, loadingPath, retour, onOpen, onCreate, onRetry }: ListProps) => {
  const titreListe = useRef<HTMLHeadingElement>(null);
  const listePages = useRef<HTMLDivElement>(null);
  const champTitre = useRef<HTMLInputElement>(null);
  const [creationError, setCreationError] = useState<string | null>(null);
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
  const lecture = user.level === 'lecteur';
  const ouvrable = (p: PageSummary) => lecture || p.editable;
  const ouvertes = groups.map((g) => ({ ...g, items: g.items.filter(ouvrable) })).filter((g) => g.items.length);
  const fermees = groups.flatMap((g) => g.items.filter((p) => !ouvrable(p)));

  useLayoutEffect(() => {
    if (!retour) return;
    window.scrollTo({ top: retour.y, behavior: 'instant' });
    titreListe.current!.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!retour || ![titreListe.current, document.body].includes(document.activeElement as HTMLElement)) return;
    titreListe.current!.focus({ preventScroll: true });
    const ligne = [...listePages.current!.querySelectorAll<HTMLElement>('.staff-row')].find((l) => l.dataset.path === retour.path);
    if (!ligne) return;
    ligne.focus({ preventScroll: true });
    const { top, bottom } = ligne.getBoundingClientRect();
    if (top < 100 || bottom > window.innerHeight) ligne.scrollIntoView({ block: 'center' });
  }, [pages, retour]);

  const creer = () => {
    const refus = onCreate(newTitle.trim(), newCategory);
    setCreationError(refus);
    if (refus) champTitre.current!.focus();
  };

  const ligne = (p: PageSummary, detail: string) => (
    <li key={p.path}>
      <button
        type="button"
        className={`staff-row ${ouvrable(p) ? '' : 'staff-row--ferme'}`.trim()}
        data-path={p.path}
        aria-busy={loadingPath === p.path || undefined}
        onClick={(e) => {
          if (e.detail <= 1) onOpen(p.path);
        }}
        disabled={!ouvrable(p)}
      >
        <span className="entailles" aria-hidden="true" />
        <b>{p.title || p.path}</b>
        <small>{detail}</small>
        <Trace trace={ouvrable(p) ? arrowRight : lock} />
      </button>
      {openError?.path === p.path && (
        <p ref={amener} className="champ__erreur" role="alert">
          {openError.message}
        </p>
      )}
    </li>
  );

  return (
    <>
      <Fond camp="staff" griffes="bas" priorite className="staff-tete">
        <div className="staff-wrap">
          <h1 ref={titreListe} tabIndex={-1}>
            Pages du wiki
          </h1>
          <p className="accroche">{lecture ? 'Choisis une page pour la lire. Ton accès est en lecture seule.' : <>Choisis une page pour la modifier. Chaque publication met le site à jour en 1 à 2&nbsp;minutes.</>}</p>
          <div className="staff-recherche">
            <Trace trace={search} taille={24} />
            <input className="champ" type="search" placeholder="Chercher une page…" aria-label="Chercher une page" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          {canCreate(user) && (
            <button type="button" className="lien staff-tete__creer" onClick={() => champTitre.current!.focus()}>
              <Trace trace={plus} taille={18} />
              Créer une page
            </button>
          )}
        </div>
        <Vague trace="b" />
      </Fond>

      <div className={`staff-wrap staff-liste ${canCreate(user) ? 'staff-liste--creation' : ''}`.trim()}>
        <div className="staff-pages" ref={listePages}>
          {error && (
            <Alerte urgente>
              {error}{' '}
              <button type="button" className="lien-texte" onClick={onRetry}>
                Réessayer
              </button>
            </Alerte>
          )}
          {!pages && !error && (
            <div className="staff-chargement">
              <p role="status">Chargement des pages…</p>
              <Attente />
            </div>
          )}
          {pages && filtered.length === 0 && (
            <div className="staff-vide">
              <span className="entailles" aria-hidden="true" />
              <p>{query ? `Aucune page ne correspond à «\u00a0${query}\u00a0».` : 'Aucune page pour le moment.'}</p>
              {query && (
                <button type="button" className="bouton bouton--secondaire" onClick={() => setQuery('')}>
                  Voir toutes les pages
                </button>
              )}
            </div>
          )}

          {ouvertes.map((g) => (
            <section key={g.category} className="staff-group">
              <h2>
                {g.category} <small>{g.items.length}</small>
              </h2>
              <ul>{g.items.map((p) => ligne(p, pageHref(p.path)))}</ul>
            </section>
          ))}
          {fermees.length > 0 && (
            <details className="staff-fermees" open={query !== '' || ouvertes.length === 0}>
              <summary>
                Pas modifiables avec ton grade <small>{fermees.length}</small>
                <Trace trace={chevronDown} />
              </summary>
              <ul>{fermees.map((p) => ligne(p, p.category))}</ul>
            </details>
          )}
          {pages && isAdmin(user) && <Retirees onRestauree={onRetry} />}
        </div>

        {canCreate(user) && (
          <form
            className="staff-new"
            aria-labelledby="titre-creation"
            onSubmit={(e) => {
              e.preventDefault();
              if (newTitle.trim()) creer();
            }}
          >
            <h2 id="titre-creation">Créer une page</h2>
            <div>
              <label className="etiquette" htmlFor="new-title">
                Titre de la nouvelle page
              </label>
              <input
                ref={champTitre}
                id="new-title"
                className="champ"
                autoComplete="off"
                value={newTitle}
                aria-invalid={creationError ? true : undefined}
                aria-describedby={creationError ? 'erreur-creation' : undefined}
                onChange={(e) => {
                  setNewTitle(e.target.value);
                  setCreationError(null);
                }}
              />
              {creationError && (
                <p id="erreur-creation" className="champ__erreur" role="alert">
                  {creationError}
                </p>
              )}
            </div>
            <div>
              <label className="etiquette" htmlFor="new-cat">
                Catégorie
              </label>
              <select
                id="new-cat"
                className="champ"
                value={newCategory}
                onChange={(e) => {
                  setNewCategory(e.target.value);
                  setCreationError(null);
                }}
              >
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <button className={`bouton bouton--${newTitle.trim() ? 'principal' : 'secondaire'}`} type="submit" disabled={!newTitle.trim()}>
              <Trace trace={plus} />
              Nouvelle page
            </button>
          </form>
        )}
      </div>
    </>
  );
};

const Outil = ({ trace, children }: { trace: Dessin; children: string }) => (
  <b>
    <Trace trace={trace} taille={16} /> {children}
  </b>
);

type EditorProps = { page: Open; user: StaffUser; onClose: (path: string) => void; onLogout: () => void; onRecharger: (path: string) => Promise<void> };

const PageLecture = ({ page, user, onClose, onLogout, onRecharger }: EditorProps) => {
  const annonce = useRef<HTMLHeadingElement>(null);
  const [historique, setHistorique] = useState(false);
  const titre = String(page.data.title ?? '');
  const href = pageHref(page.path);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    annonce.current!.focus({ preventScroll: true });
  }, []);

  return (
    <div className="staff staff--edition">
      <StaffBar user={user} onLogout={onLogout} fil={{ titre, onRetour: () => onClose(page.path) }} />
      <div className="staff-edit">
        <div className="staff-edit__layout">
          <div className="staff-edit__main">
            <h1 ref={annonce} className="staff-h1" tabIndex={-1}>
              {titre}
            </h1>
            <p className="staff-meta">
              <span>{page.data.category}</span> <span>{href}</span>
            </p>
            {page.data.description && <p>{page.data.description}</p>}
            {page.data.essentiel && (
              <ul>
                {page.data.essentiel.map((regle, rang) => (
                  <li key={rang}>{regle}</li>
                ))}
              </ul>
            )}
            <div className="staff-editor prose" dangerouslySetInnerHTML={{ __html: page.html }} />
          </div>
          <aside className="staff-edit__aside" aria-label="Repères">
            <div className="staff-liens">
              <a className="lien" href={withBase(href)} target="_blank" rel="noreferrer">
                <Trace trace={externalLink} taille={18} />
                Voir la page en ligne
              </a>
              <button type="button" className="lien" onClick={() => setHistorique(true)}>
                <Trace trace={clock} taille={18} />
                Historique
              </button>
            </div>
          </aside>
        </div>
      </div>
      <Historique ouverte={historique} path={page.path} sha={page.sha!} peutRestaurer={false} nonPublie={false} onFermer={() => setHistorique(false)} onRestauree={() => onRecharger(page.path)} />
    </div>
  );
};

const PageEditor = ({ page, user, onClose, onLogout, onRecharger }: EditorProps) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const annonce = useRef<HTMLHeadingElement>(null);
  const champTitre = useRef<HTMLTextAreaElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const idAide = useId();
  const [question, setQuestion] = useState<'retirer' | 'quitter' | 'deconnexion' | null>(null);
  const [historique, setHistorique] = useState(false);
  const [resume, setResume] = useState('');
  const [data, setData] = useState<Frontmatter>(page.data);
  const [enLigne, setEnLigne] = useState(page.sha ? { path: page.path, sha: page.sha } : null);
  const [outline, setOutline] = useState<OutlineItem[]>([]);
  const [status, setStatus] = useState<Status>(
    page.rang ? { kind: 'saved', text: 'Version restaurée. Le site sera à jour dans 1 à 2 minutes.' } : page.sha ? EN_LIGNE : { kind: 'dirty', text: 'Nouvelle page, pas encore publiée' },
  );
  const version = useRef(0);
  const enEnvoi = useRef(false);
  const erreurImage = useRef('');
  const contenuOuvert = useMemo(() => htmlToMarkdown(page.html), [page.html]);
  const sha = enLigne?.sha ?? null;
  const path = enLigne?.path ?? cheminNouvellePage(String(data.title ?? ''), String(data.category ?? ''));
  const href = pageHref(path);
  const unsaved = status.kind !== 'idle' && status.kind !== 'saved';
  const titre = String(data.title ?? '');
  const titreVide = status === TITRE_VIDE;

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    annonce.current!.focus({ preventScroll: true });
    const avant = document.title;
    return () => {
      document.title = avant;
    };
  }, []);

  useEffect(() => {
    document.title = `${titre || 'Nouvelle page'} | Espace staff | Story V`;
  }, [titre]);

  useEffect(() => {
    if (!unsaved) setQuestion((q) => (q === 'quitter' || q === 'deconnexion' ? null : q));
  }, [unsaved]);

  const markDirty = useCallback(() => {
    version.current += 1;
    if (!enEnvoi.current) setStatus({ kind: 'dirty', text: 'Modifications non publiées' });
  }, []);
  const setField = <K extends keyof Frontmatter>(key: K, value: Frontmatter[K]) => {
    setData((d) => ({ ...d, [key]: value }));
    markDirty();
  };

  const publish = useCallback(async () => {
    if (!editorRef.current || enEnvoi.current || status.kind === 'saving') return;
    if (!titre.trim()) {
      setStatus(TITRE_VIDE);
      champTitre.current!.focus();
      champTitre.current!.scrollIntoView({ block: 'nearest' });
      return;
    }
    const versionEnvoyee = version.current;
    enEnvoi.current = true;
    erreurImage.current = '';
    const finir = (fin: Status) => {
      if (!erreurImage.current) return setStatus(fin);
      const resultat = fin.detail ?? (fin === EN_LIGNE ? '' : fin.text);
      setStatus({ kind: 'error', text: fin.kind === 'error' ? fin.text : 'Image pas ajoutée', detail: `${resultat} Ton image n’est pas partie : ${erreurImage.current}`.trim() });
    };
    setStatus({ kind: 'saving', text: 'Publication…' });
    try {
      const contenu = htmlToMarkdown(editorRef.current.innerHTML);
      const { essentiel, ...champs } = data;
      const res = await staffApi.save({
        path,
        sha,
        data: essentiel ? { ...champs, essentiel: essentiel.map((l) => l.trim()).filter(Boolean) } : champs,
        body: contenu === contenuOuvert ? page.body : contenu,
        resume,
      });
      setEnLigne({ path, sha: res.sha });
      if (res.sha !== sha) setResume((actuel) => (actuel === resume ? '' : actuel));
      finir(
        version.current === versionEnvoyee
          ? res.sha === sha
            ? EN_LIGNE
            : { kind: 'saved', text: 'Publié ! Le site sera à jour dans 1 à 2 minutes.' }
          : { kind: 'dirty', text: 'Publié, sauf ce que tu as changé pendant l’envoi. Publie encore une fois.' },
      );
    } catch (e) {
      const { status: code, message } = e as StaffApiError;
      finir({ kind: 'error', text: 'Pas publié', detail: code === 401 ? `${message} Fais-le dans un autre onglet, puis publie : ton texte reste ici.` : message });
    } finally {
      enEnvoi.current = false;
    }
  }, [contenuOuvert, data, page.body, path, resume, sha, status.kind, titre]);

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (!question && !historique) void publish();
      }
    };
    const onLeave = (e: BeforeUnloadEvent) => {
      if (unsaved) e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('beforeunload', onLeave);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('beforeunload', onLeave);
    };
  }, [historique, publish, question, unsaved]);

  const uploadImage = async (file: File) => {
    setStatus({ kind: 'saving', text: 'Envoi de l’image…' });
    try {
      const { apercu, data: contenu } = await preparerImage(file);
      const { src } = await staffApi.image(contenu);
      markDirty();
      return { src: apercu, path: src };
    } catch (e) {
      erreurImage.current = (e as Error).message;
      setStatus({ kind: 'error', text: 'Image pas ajoutée', detail: erreurImage.current });
      return null;
    }
  };

  const remove = async () => {
    setQuestion(null);
    if (!sha) {
      onClose(path);
      return;
    }
    setStatus({ kind: 'saving', text: 'Retrait de la page…' });
    try {
      await staffApi.remove(path, sha, resume);
      onClose(path);
    } catch (e) {
      setStatus({ kind: 'error', text: 'Page pas retirée', detail: (e as Error).message });
    }
  };

  const back = () => {
    if (unsaved) setQuestion('quitter');
    else onClose(path);
  };

  const essentiel = data.essentiel?.join('\n') ?? '';
  const illisible = (champ: keyof Frontmatter) => page.illisibles.includes(champ);
  const lectureSeule = (champ: keyof Frontmatter) => (illisible(champ) ? { readOnly: true, placeholder: CHAMP_ILLISIBLE, 'aria-describedby': `${idAide}-${champ}` } : {});
  const aideIllisible = (champ: keyof Frontmatter) =>
    illisible(champ) && (
      <span id={`${idAide}-${champ}`} className="champ__aide staff-illisible">
        <Trace trace={lock} taille={18} />
        {CHAMP_ILLISIBLE}
      </span>
    );
  const sections = outline.filter((o) => o.level === 2).length;
  const boutonPublier = (className = '') => (
    <button type="button" className={`bouton bouton--${unsaved ? 'principal' : 'secondaire'} ${className}`.trim()} onClick={() => void publish()} disabled={status.kind === 'saving'}>
      {status.kind === 'saving' ? 'Patiente…' : 'Publier'}
    </button>
  );

  return (
    <div className="staff staff--edition">
      <StaffBar user={user} onLogout={() => (unsaved ? setQuestion('deconnexion') : onLogout())} fil={{ titre, onRetour: back }} statut={status}>
        {boutonPublier('bouton--compact staff-bar__publier')}
      </StaffBar>
      <div className="staff-edit">
        <div className="staff-edit__layout">
          <div className="staff-edit__main">
            <h1 ref={annonce} className="sr-only" tabIndex={-1}>
              {sha ? `Modifier la page ${titre}` : 'Nouvelle page'}
            </h1>
            <label className="sr-only" htmlFor="f-title">
              Titre de la page
            </label>
            <textarea
              ref={champTitre}
              id="f-title"
              className="staff-h1"
              rows={1}
              value={titre}
              placeholder="Titre de la page"
              aria-invalid={titreVide || undefined}
              aria-describedby={titreVide ? `${idAide}-titre` : undefined}
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.preventDefault();
              }}
              onChange={(e) => setField('title', e.target.value.replace(/[\r\n]+/g, ' '))}
            />
            {titreVide && (
              <p id={`${idAide}-titre`} className="champ__erreur" role="alert">
                {status.detail}
              </p>
            )}

            <div className="staff-fields">
              <label>
                <span className="etiquette">Catégorie</span>
                <select className="champ" value={String(data.category ?? '')} onChange={(e) => setField('category', e.target.value)}>
                  {CATEGORIES.filter((c) => user.categories.length === 0 || user.categories.includes(c) || c === data.category).map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className="staff-fields__wide">
                <span className="etiquette">Description (sous le titre et dans la recherche)</span>
                <input className="champ" value={String(data.description ?? '')} onChange={(e) => setField('description', e.target.value)} {...lectureSeule('description')} />
                {aideIllisible('description')}
              </label>
              <label className="staff-fields__full">
                <span className="etiquette">L’essentiel en 30 secondes (une règle par ligne)</span>
                <textarea className="champ" rows={illisible('essentiel') ? 1 : 4} value={essentiel} onChange={(e) => setField('essentiel', e.target.value.split('\n'))} {...lectureSeule('essentiel')} />
                {aideIllisible('essentiel')}
              </label>
            </div>

            <p className="staff-meta">
              <span>
                <b>{sections}</b> section{sections > 1 ? 's' : ''}
              </span>{' '}
              <span>{href}</span>
            </p>

            <div className="staff-sticky">
              <Toolbar onPickImage={() => fileInput.current?.click()} onChange={markDirty} />
            </div>
            <input
              ref={fileInput}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (file && editorRef.current) void insertImages(editorRef.current, [file], uploadImage);
              }}
            />
            <Editor initialHtml={page.html} editorRef={editorRef} onChange={markDirty} onImage={uploadImage} onOutline={setOutline} />
          </div>

          <aside className="staff-edit__aside" aria-label="Publication et repères">
            <div className="staff-resume">
              <label className="etiquette" htmlFor={`${idAide}-resume`}>
                Résumé de la modification
              </label>
              <input id={`${idAide}-resume`} className="champ" maxLength={200} autoComplete="off" value={resume} aria-describedby={`${idAide}-resume-aide`} onChange={(e) => setResume(e.target.value)} />
              <p id={`${idAide}-resume-aide`} className="champ__aide">
                Affiché dans l’historique public, avec ton pseudo.
              </p>
            </div>
            <div className="staff-publier">
              <div className="staff-publier__boutons">
                {boutonPublier()}
                <button type="button" className="bouton bouton--secondaire" onClick={back}>
                  Retour à la liste
                </button>
              </div>
              {status.detail && !titreVide && <Alerte urgente>{status.detail}</Alerte>}
            </div>
            <div className="staff-liens">
              {sha && (
                <a className="lien" href={withBase(href)} target="_blank" rel="noreferrer">
                  <Trace trace={externalLink} taille={18} />
                  Voir la page en ligne
                </a>
              )}
              {sha && (
                <button type="button" className="lien" onClick={() => setHistorique(true)}>
                  <Trace trace={clock} taille={18} />
                  Historique
                </button>
              )}
              {(!sha || isAdmin(user)) && (
                <button type="button" className="lien staff-lien--danger" onClick={() => setQuestion('retirer')}>
                  <Trace trace={trash2} taille={18} />
                  {sha ? 'Retirer la page du site' : 'Abandonner cette page'}
                </button>
              )}
            </div>

            <Plan items={outline} editorRef={editorRef} />

            <details className="staff-help">
              <summary>
                Aide
                <Trace trace={chevronDown} />
              </summary>
              <ul>
                <li>
                  <Outil trace={traceTitre}>Titre</Outil> et <Outil trace={sousTitre}>Sous-titre</Outil> forment le sommaire de la page.
                </li>
                <li>
                  <Outil trace={important}>Important</Outil> met une règle en gras souligné rouge.
                </li>
                <li>
                  <Outil trace={encadre}>Encadré</Outil> met un paragraphe en avant.
                </li>
                <li>
                  <Outil trace={image}>Image</Outil> ajoute une capture&nbsp;: tu peux aussi la coller (Ctrl+V) ou la glisser dans la page. Clique sur une image puis Suppr pour l’enlever.
                </li>
                <li>
                  <b>Ctrl+S</b> publie.
                </li>
              </ul>
            </details>
          </aside>
        </div>
      </div>

      <Confirmation
        ouverte={question === 'retirer'}
        onFermer={() => setQuestion(null)}
        titre={sha ? 'Retirer cette page du site\u00a0?' : 'Abandonner cette page\u00a0?'}
        texte={
          sha
            ? 'Elle disparaîtra du wiki dans 1 à 2 minutes. Un responsable peut la remettre depuis «\u00a0Pages retirées\u00a0».'
            : 'Elle n’a jamais été publiée\u00a0: ce que tu as écrit ici sera perdu.'
        }
        rester="Annuler"
        partir={sha ? 'Retirer la page' : 'Abandonner'}
        onPartir={() => void remove()}
      />
      <Confirmation
        ouverte={question === 'quitter' || question === 'deconnexion'}
        onFermer={() => setQuestion(null)}
        titre={'Quitter quand même\u00a0?'}
        texte="Tu as des modifications non publiées."
        rester="Continuer à écrire"
        partir="Quitter sans publier"
        onPartir={() => (question === 'deconnexion' ? onLogout() : onClose(path))}
      />
      {sha && (
        <Historique
          ouverte={historique}
          path={path}
          sha={sha}
          peutRestaurer={canCreate(user)}
          nonPublie={unsaved}
          onFermer={() => setHistorique(false)}
          onRestauree={() => onRecharger(path)}
        />
      )}
    </div>
  );
};
