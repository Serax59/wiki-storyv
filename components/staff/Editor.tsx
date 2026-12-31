'use client';

import { useEffect, useRef, useState, type ClipboardEvent, type DragEvent, type KeyboardEvent } from 'react';
import { image, type Trace } from '../icones/traces';
import { Trace as Dessin } from '../Trace';
import * as traces from './traces';

type Props = {
  initialHtml: string;
  onChange: () => void;
  onImage: (file: File) => Promise<{ src: string; path: string } | null>;
  onOutline: (items: OutlineItem[]) => void;
  editorRef: React.RefObject<HTMLDivElement | null>;
};

export type OutlineItem = { level: 2 | 3; text: string; index: number };

const BLOCS = 'p, li, h1, h2, h3, h4, h5, h6, blockquote, td, th, div';

const exec = (command: string, value?: string) => document.execCommand(command, false, value);

export const insertImages = async (editor: HTMLElement, files: File[], onImage: Props['onImage']) => {
  const selection = window.getSelection()!;
  const inEditor = () => editor.contains(selection.anchorNode);
  editor.focus();
  const place = document.createRange();
  place.selectNodeContents(editor);
  if (inEditor()) place.setEnd(selection.anchorNode!, selection.anchorOffset);
  place.collapse();
  for (const file of files) {
    const result = await onImage(file);
    if (!result) continue;
    const image = document.createElement('img');
    image.src = result.src;
    image.dataset.path = result.path;
    image.alt = '';
    if (inEditor()) exec('insertHTML', image.outerHTML);
    else {
      place.insertNode(image);
      place.collapse();
    }
  }
};

type SelectedBlock = { block: Element; nodes: Text[]; start: number; end: number };

const selectedText = (range: Range) => {
  const groupes: SelectedBlock[] = [];
  const parcours = document.createNodeIterator(range.commonAncestorContainer, NodeFilter.SHOW_TEXT);
  for (let node = parcours.nextNode() as Text | null; node; node = parcours.nextNode() as Text | null) {
    if (!range.intersectsNode(node) || !node.parentElement?.closest('.staff-editor')) continue;
    const start = node === range.startContainer ? range.startOffset : 0;
    const end = node === range.endContainer ? range.endOffset : node.length;
    if (!node.data.slice(start, end).trim()) continue;
    const block = node.parentElement.closest(BLOCS)!;
    const dernier = groupes.at(-1);
    if (dernier?.block === block) Object.assign(dernier, { nodes: [...dernier.nodes, node], end });
    else groupes.push({ block, nodes: [node], start, end });
  }
  return groupes;
};

const placeAround = (range: Range, nodes: Text[], start: number, end: number) => {
  const premier = nodes[0]!;
  const dernier = nodes.at(-1)!;
  const codeAvant = premier.parentElement!.closest('code');
  const codeApres = dernier.parentElement!.closest('code');
  if (codeAvant) range.setStartBefore(codeAvant);
  else range.setStart(premier, start);
  if (codeApres) range.setEndAfter(codeApres);
  else range.setEnd(dernier, end);
};

const unwrap = (el: Element) => el.replaceWith(...el.childNodes);

const toggleWrap = (tag: 'mark' | 'strong', className?: string) => {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return;
  const groupes = selectedText(selection.getRangeAt(0));
  const selecteur = className ? `${tag}.${className}` : tag;
  const deja = (nodes: Text[]) => nodes.every((node) => node.parentElement!.closest(selecteur));
  if (groupes.every(({ nodes }) => deja(nodes))) {
    const poses = new Set(groupes.flatMap(({ nodes }) => nodes.map((node) => node.parentElement!.closest(selecteur)!)));
    for (const pose of poses) unwrap(pose);
    return;
  }
  for (const { nodes, start, end } of groupes) {
    if (deja(nodes)) continue;
    const range = document.createRange();
    placeAround(range, nodes, start, end);
    const el = document.createElement(tag);
    if (className) el.className = className;
    el.appendChild(range.extractContents());
    el.querySelectorAll(selecteur).forEach(unwrap);
    range.insertNode(el);
  }
  selection.removeAllRanges();
};

const currentElement = () => {
  const node = window.getSelection()?.anchorNode;
  return node instanceof Element ? node : node?.parentElement;
};

const inTable = () => Boolean(currentElement()?.closest('td, th'));

const enclosingBlock = () => currentElement()?.closest(`.staff-editor :is(${BLOCS})`);

const ensureParagraph = () => {
  if (!enclosingBlock()) exec('formatBlock', 'p');
};

const insertList = (command: string) => {
  const selection = window.getSelection();
  if (!selection?.rangeCount || inTable()) return;
  const { endContainer, endOffset } = selection.getRangeAt(0);
  selection.collapseToStart();
  if (currentElement()?.closest('h1, h2, h3, h4, h5, h6')) exec('formatBlock', 'p');
  if (endContainer.isConnected) selection.extend(endContainer, endOffset);
  exec(command);
  ensureParagraph();
};

const insertSeparator = () => {
  if (inTable()) return;
  ensureParagraph();
  const bloc = enclosingBlock();
  if (bloc) {
    window.getSelection()!.selectAllChildren(bloc);
    window.getSelection()!.collapseToEnd();
  }
  exec('insertHorizontalRule');
};

const currentBlock = () => currentElement()?.closest('h2, h3, p, blockquote, li')?.nodeName.toLowerCase() ?? 'p';

const setBlock = (tag: 'h2' | 'h3' | 'p' | 'blockquote') => {
  if (inTable()) return;
  const li = currentElement()?.closest('li');
  if (li) exec(li.parentElement?.nodeName === 'OL' ? 'insertOrderedList' : 'insertUnorderedList');
  exec('formatBlock', currentBlock() === tag && tag !== 'p' ? 'p' : tag);
};

type Outil = { label: string; title: string; trace: Trace; run: () => void; texte?: string; etat?: boolean };

const OUTILS: Outil[][] = [
  [
    { label: 'Titre', title: 'Titre de section (apparaît dans le sommaire)', trace: traces.titre, texte: 'Titre', etat: true, run: () => setBlock('h2') },
    { label: 'Sous-titre', title: 'Sous-titre', trace: traces.sousTitre, texte: 'Sous-titre', etat: true, run: () => setBlock('h3') },
    { label: 'Texte', title: 'Paragraphe normal', trace: traces.texte, texte: 'Texte', etat: true, run: () => setBlock('p') },
  ],
  [
    { label: 'G', title: 'Gras (Ctrl+B)', trace: traces.gras, etat: true, run: () => exec('bold') },
    { label: 'I', title: 'Italique (Ctrl+I)', trace: traces.italique, etat: true, run: () => exec('italic') },
    { label: 'Surligner', title: 'Surligner le texte sélectionné', trace: traces.surligneur, texte: 'Surligner', etat: true, run: () => toggleWrap('mark') },
    { label: '! Important', title: 'Règle importante (gras souligné rouge)', trace: traces.important, texte: 'Important', etat: true, run: () => toggleWrap('strong', 'imp') },
  ],
  [
    { label: '•', title: 'Liste à puces', trace: traces.puces, etat: true, run: () => insertList('insertUnorderedList') },
    { label: '1.', title: 'Liste numérotée', trace: traces.numeros, etat: true, run: () => insertList('insertOrderedList') },
    { label: 'Encadré', title: 'Mettre le paragraphe dans un encadré', trace: traces.encadre, texte: 'Encadré', etat: true, run: () => setBlock('blockquote') },
    { label: 'Séparateur', title: 'Ligne de séparation', trace: traces.separateur, run: () => insertSeparator() },
  ],
  [
    { label: 'Effacer', title: 'Retirer la mise en forme', trace: traces.effacer, run: () => exec('removeFormat') },
    { label: '↶', title: 'Annuler (Ctrl+Z)', trace: traces.annuler, run: () => exec('undo') },
    { label: '↷', title: 'Rétablir (Ctrl+Y)', trace: traces.retablir, run: () => exec('redo') },
  ],
];

const TITRE_IMAGE = 'Ajouter une image (ou colle-la avec Ctrl+V, ou glisse-la)';

const outilsActifs = () => {
  const element = currentElement();
  if (!element?.closest('.staff-editor')) return '';
  const dans = (selecteur: string) => Boolean(element.closest(`.staff-editor :is(${selecteur})`));
  const liste = element.closest('.staff-editor li')?.parentElement?.nodeName;
  const etats: Record<string, boolean> = {
    Titre: dans('h1, h2'),
    'Sous-titre': dans('h3, h4, h5, h6'),
    Texte: !dans('h1, h2, h3, h4, h5, h6, li, blockquote, td, th'),
    G: !dans('h1, h2, h3, h4, h5, h6, th, .imp') && document.queryCommandState('bold'),
    I: document.queryCommandState('italic'),
    Surligner: dans('mark'),
    '! Important': dans('strong.imp'),
    '•': liste === 'UL',
    '1.': liste === 'OL',
    Encadré: dans('blockquote'),
  };
  return Object.keys(etats)
    .filter((label) => etats[label])
    .join('|');
};

export const Toolbar = ({ onPickImage, onChange }: { onPickImage: () => void; onChange: () => void }) => {
  const [actifs, setActifs] = useState('');
  const [arret, setArret] = useState('Titre');

  useEffect(() => {
    const relire = () => setActifs(outilsActifs());
    document.addEventListener('selectionchange', relire);
    return () => document.removeEventListener('selectionchange', relire);
  }, []);

  const gestes = (fn: () => void) => ({
    onMouseDown: (e: React.MouseEvent) => {
      e.preventDefault();
      fn();
    },
    onClick: (e: React.MouseEvent) => {
      if (e.detail === 0) fn();
    },
  });
  const act = (fn: () => void) =>
    gestes(() => {
      fn();
      onChange();
      setActifs(outilsActifs());
    });

  const parcourir = (e: KeyboardEvent<HTMLDivElement>) => {
    const boutons = [...e.currentTarget.querySelectorAll('button')];
    const ici = boutons.indexOf(e.target as HTMLButtonElement);
    const vers = { ArrowRight: ici + 1, ArrowLeft: ici - 1 + boutons.length, Home: 0, End: boutons.length - 1 }[e.key];
    if (vers === undefined) return;
    e.preventDefault();
    boutons[vers % boutons.length]!.focus();
  };

  const commun = (label: string) => ({ type: 'button' as const, tabIndex: arret === label ? 0 : -1, onFocus: () => setArret(label) });
  const presses = actifs.split('|');

  return (
    <div className="staff-toolbar" role="toolbar" aria-label="Mise en forme" onKeyDown={parcourir}>
      {OUTILS.map((groupe, rang) => (
        <div key={groupe[0]!.label} className="tb-groupe">
          {groupe.map(({ label, title, trace, texte, etat, run }) => (
            <button key={label} {...commun(label)} {...act(run)} className={`tb ${texte ? 'tb--texte' : ''}`.trim()} title={title} aria-label={texte ? label : title} aria-pressed={etat ? presses.includes(label) : undefined}>
              <Dessin trace={trace} />
              {texte && <span>{texte}</span>}
            </button>
          ))}
          {rang === 2 && (
            <button {...commun('Image')} {...gestes(onPickImage)} className="tb tb--texte" title={TITRE_IMAGE} aria-label="Image">
              <Dessin trace={image} />
              <span>Image</span>
            </button>
          )}
        </div>
      ))}
    </div>
  );
};

export const Editor = ({ initialHtml, onChange, onImage, onOutline, editorRef }: Props) => {
  const timer = useRef<number | undefined>(undefined);
  const [choisie, setChoisie] = useState<{ img: HTMLImageElement; alt: string } | null>(null);

  const refreshOutline = () => {
    const root = editorRef.current;
    if (!root) return;
    const items = [...root.querySelectorAll('h2, h3')].map((h, index) => ({
      level: (h.nodeName === 'H2' ? 2 : 3) as 2 | 3,
      text: h.textContent?.trim() || 'Sans titre',
      index,
    }));
    onOutline(items);
  };

  useEffect(() => {
    if (editorRef.current) editorRef.current.innerHTML = initialHtml;
    exec('defaultParagraphSeparator', 'p');
    refreshOutline();
    setChoisie(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialHtml]);

  const changed = () => {
    if (choisie && !choisie.img.isConnected) setChoisie(null);
    onChange();
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(refreshOutline, 250);
  };

  const onPaste = (e: ClipboardEvent<HTMLDivElement>) => {
    const images = [...e.clipboardData.files].filter((f) => f.type.startsWith('image/'));
    e.preventDefault();
    if (images.length) {
      void insertImages(e.currentTarget, images, onImage);
      return;
    }
    exec('insertText', e.clipboardData.getData('text/plain'));
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    const images = [...e.dataTransfer.files].filter((f) => f.type.startsWith('image/'));
    if (!images.length) return;
    e.preventDefault();
    void insertImages(e.currentTarget, images, onImage);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if ((e.key === 'Delete' || e.key === 'Backspace') && document.querySelector('.staff-editor img.is-selected')) {
      e.preventDefault();
      document.querySelector('.staff-editor img.is-selected')?.remove();
      setChoisie(null);
      changed();
    }
  };

  const onClick = (e: React.MouseEvent<HTMLDivElement>) => {
    editorRef.current?.querySelectorAll('img.is-selected').forEach((img) => img.classList.remove('is-selected'));
    const img = e.target instanceof HTMLImageElement ? e.target : null;
    img?.classList.add('is-selected');
    setChoisie(img && { img, alt: img.alt });
  };

  return (
    <>
      <div
        ref={editorRef}
        className="staff-editor prose"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Contenu de la page"
        spellCheck
        onInput={changed}
        onPaste={onPaste}
        onDrop={onDrop}
        onKeyDown={onKeyDown}
        onClick={onClick}
      />
      {choisie && (
        <label className="staff-image">
          <span className="etiquette">Description de l’image</span>
          <input
            className="champ"
            value={choisie.alt}
            onChange={(e) => {
              choisie.img.alt = e.target.value;
              setChoisie({ img: choisie.img, alt: e.target.value });
              onChange();
            }}
          />
        </label>
      )}
    </>
  );
};
