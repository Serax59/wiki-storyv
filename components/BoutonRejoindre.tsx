'use client';

import { useEffect, useState, type MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import { SITE } from '@/lib/site';
import { verifierAcces } from '@/lib/staff/admin';
import { loginUrl, panelUrl } from '@/lib/staff/api';
import { Bouton } from './Bouton';
import { Fenetre } from './Fenetre';
import { discord, shieldCheck } from './icones/traces';
import { Trace } from './Trace';

type Props = { className?: string; taille: 'grand' | 'compact'; variante?: 'principal' | 'secondaire' };

export const BoutonRejoindre = ({ className = '', taille, variante = 'principal' }: Props) => {
  const [acces, setAcces] = useState(false);
  const [ouverte, setOuverte] = useState<boolean | null>(null);

  useEffect(() => {
    void verifierAcces().then(setAcces);
  }, []);

  if (acces)
    return (
      <a href={panelUrl} className={`bouton bouton--${variante} bouton--${taille} ${className}`.trim()}>
        <Trace trace={shieldCheck} taille={20} />
        Admin
      </a>
    );

  const ouvrir = (event: MouseEvent) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setOuverte(true);
  };

  return (
    <>
      <Bouton className={className} taille={taille} variante={variante} href={SITE.discord} icone="discord" aria-haspopup="dialog" onClick={ouvrir}>
        Rejoindre le Discord
      </Bouton>
      {ouverte !== null &&
        createPortal(
          <Fenetre ouverte={ouverte} onFermer={() => setOuverte(false)} titre="Rejoindre Story&nbsp;V" className="rejoindre">
            <p>Annonces, tickets et date d’ouverture&nbsp;: tout passe par le Discord.</p>
            <Bouton taille="grand" href={SITE.discord} icone="discord">
              Rejoindre le Discord
            </Bouton>
            <h3>Tu es dans le staff&nbsp;?</h3>
            <p>Connecte-toi avec ton compte Discord. Si ton grade donne accès au site, le bouton Admin remplace celui du Discord.</p>
            <a className="bouton bouton--secondaire bouton--grand" href={loginUrl}>
              <Trace trace={discord} taille={22} />
              Se connecter
            </a>
          </Fenetre>,
          document.body,
        )}
    </>
  );
};
