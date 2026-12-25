'use client';

import { useEffect, useRef, type ClipboardEvent, type DragEvent, type KeyboardEvent } from 'react';

type Props = {
  initialHtml: string;
  onChange: () => void;
  onImage: (file: File) => Promise<{ src: string; path: string } | null>;
  onOutline: (items: OutlineItem[]) => void;
  editorRef: React.RefObject<HTMLDivElement | null>;
};

export type OutlineItem = { level: 2 | 3; text: string; index: number };

const exec = (command: string, value?: string) => document.execCommand(command, false, value);

/** Entoure la sélection d'une balise (Surligner, Important), ou la retire si elle y est déjà. */
const toggleWrap = (tag: 'mark' | 'strong', className?: string) => {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return;
  const range = selection.getRangeAt(0);
  const existing = (range.commonAncestorContainer.parentElement ?? null)?.closest(className ? `${tag}.${className}` : tag);
  if (existing) {
    existing.replaceWith(...existing.childNodes);
    return;
  }
  const el = document.createElement(tag);
  if (className) el.className = className;
  el.appendChild(range.extractContents());
  range.insertNode(el);
  selection.removeAllRanges();
};

const currentBlock = () => {
  const node = window.getSelection()?.anchorNode;
  const el = node instanceof Element ? node : node?.parentElement;
  return el?.closest('h2, h3, p, blockquote, li')?.nodeName.toLowerCase() ?? 'p';
};

const setBlock = (tag: 'h2' | 'h3' | 'p' | 'blockquote') => {
  // Dans une liste, on sort d'abord la ligne de la liste, sinon le navigateur casse le bloc.
  const node = window.getSelection()?.anchorNode;
  const li = (node instanceof Element ? node : node?.parentElement)?.closest('li');
  if (li) exec(li.parentElement?.nodeName === 'OL' ? 'insertOrderedList' : 'insertUnorderedList');
  exec('formatBlock', currentBlock() === tag && tag !== 'p' ? 'p' : tag);
};

export const Toolbar = ({ onPickImage, onChange }: { onPickImage: () => void; onChange: () => void }) => {
  const act = (fn: () => void) => (e: React.MouseEvent) => {
    e.preventDefault();
    fn();
    onChange();
  };
  const tools: { label: string; title: string; run: () => void; className?: string }[] = [
    { label: 'Titre', title: 'Titre de section (apparaît dans le sommaire)', run: () => setBlock('h2') },
    { label: 'Sous-titre', title: 'Sous-titre', run: () => setBlock('h3') },
    { label: 'Texte', title: 'Paragraphe normal', run: () => setBlock('p') },
    { label: 'G', title: 'Gras (Ctrl+B)', run: () => exec('bold'), className: 'tb--b' },
    { label: 'I', title: 'Italique (Ctrl+I)', run: () => exec('italic'), className: 'tb--i' },
    { label: '•', title: 'Liste à puces', run: () => exec('insertUnorderedList') },
    { label: '1.', title: 'Liste numérotée', run: () => exec('insertOrderedList') },
    { label: 'Surligner', title: 'Surligner le texte sélectionné', run: () => toggleWrap('mark') },
    { label: '! Important', title: 'Règle importante (gras souligné rouge)', run: () => toggleWrap('strong', 'imp') },
    { label: 'Encadré', title: 'Mettre le paragraphe dans un encadré', run: () => setBlock('blockquote') },
    { label: 'Séparateur', title: 'Ligne de séparation', run: () => exec('insertHorizontalRule') },
    { label: 'Effacer', title: 'Retirer la mise en forme', run: () => exec('removeFormat') },
    { label: '↶', title: 'Annuler (Ctrl+Z)', run: () => exec('undo') },
    { label: '↷', title: 'Rétablir (Ctrl+Y)', run: () => exec('redo') },
  ];
  return (
    <div className="staff-toolbar" role="toolbar" aria-label="Mise en forme">
      {tools.slice(0, 10).map((t) => (
        <button key={t.label} type="button" className={`tb ${t.className ?? ''}`} title={t.title} onMouseDown={act(t.run)}>
          {t.label}
        </button>
      ))}
      <button type="button" className="tb" title="Ajouter une image (ou colle-la avec Ctrl+V, ou glisse-la)" onMouseDown={(e) => { e.preventDefault(); onPickImage(); }}>
        Image
      </button>
      {tools.slice(10).map((t) => (
        <button key={t.label} type="button" className="tb" title={t.title} aria-label={t.title} onMouseDown={act(t.run)}>
          {t.label}
        </button>
      ))}
    </div>
  );
};

export const Editor = ({ initialHtml, onChange, onImage, onOutline, editorRef }: Props) => {
  const timer = useRef<number | undefined>(undefined);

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialHtml]);

  const changed = () => {
    onChange();
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(refreshOutline, 250);
  };

  const insertImages = async (files: File[]) => {
    for (const file of files) {
      const result = await onImage(file);
      if (!result) continue;
      exec('insertHTML', `<img src="${result.src}" data-path="${result.path}" alt="">`);
      changed();
    }
  };

  const onPaste = (e: ClipboardEvent<HTMLDivElement>) => {
    const images = [...e.clipboardData.files].filter((f) => f.type.startsWith('image/'));
    e.preventDefault();
    if (images.length) {
      void insertImages(images);
      return;
    }
    // Colle le texte sans la mise en forme d'origine, pour garder la page propre.
    exec('insertText', e.clipboardData.getData('text/plain'));
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    const images = [...e.dataTransfer.files].filter((f) => f.type.startsWith('image/'));
    if (!images.length) return;
    e.preventDefault();
    void insertImages(images);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if ((e.key === 'Delete' || e.key === 'Backspace') && document.querySelector('.staff-editor img.is-selected')) {
      e.preventDefault();
      document.querySelector('.staff-editor img.is-selected')?.remove();
      changed();
    }
  };

  const onClick = (e: React.MouseEvent<HTMLDivElement>) => {
    editorRef.current?.querySelectorAll('img.is-selected').forEach((img) => img.classList.remove('is-selected'));
    if (e.target instanceof HTMLImageElement) e.target.classList.add('is-selected');
  };

  return (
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
  );
};
