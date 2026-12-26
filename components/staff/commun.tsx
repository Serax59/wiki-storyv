import type { MouseEvent, ReactNode } from 'react';
import { Fenetre } from '../Fenetre';
import { Griffes } from '../Griffes';
import { triangleAlert, type Trace as Dessin } from '../icones/traces';
import { Trace } from '../Trace';

export const Attente = () => (
  <span className="staff-attente" aria-hidden="true">
    <i className="entailles" />
    <i className="entailles" />
    <i className="entailles" />
  </span>
);

export const Alerte = ({ trace = triangleAlert, urgente = false, children }: { trace?: Dessin; urgente?: boolean; children: ReactNode }) => (
  <p className="staff-alert" role={urgente ? 'alert' : undefined}>
    <Trace trace={trace} taille={22} />
    <span>{children}</span>
  </p>
);

type ConfirmationProps = { ouverte: boolean; onFermer: () => void; titre: string; texte: string; rester: string; partir: string; onPartir: () => void };

const garderLeFocus = (event: MouseEvent) => {
  if (event.target instanceof HTMLDialogElement) event.preventDefault();
};

const prendreLeFocus = (bouton: HTMLButtonElement | null) => bouton?.setAttribute('autofocus', '');

export const Confirmation = ({ ouverte, onFermer, titre, texte, rester, partir, onPartir }: ConfirmationProps) => (
  <div onMouseDown={garderLeFocus}>
    <Fenetre ouverte={ouverte} onFermer={onFermer} titre={titre} className="staff-dialog">
      <p>{texte}</p>
      <div className="staff-dialog__actions">
        <button ref={prendreLeFocus} type="button" className="bouton bouton--secondaire" onClick={onFermer}>
          {rester}
        </button>
        <button type="button" className="bouton staff-danger" onClick={onPartir}>
          {partir}
        </button>
      </div>
      <Griffes coin="bas" camp="staff" className="fenetre__griffe" sizes="150px" />
    </Fenetre>
  </div>
);

export const dateHeure = (iso: string) =>
  new Date(iso).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(/,? /, ' à ');
