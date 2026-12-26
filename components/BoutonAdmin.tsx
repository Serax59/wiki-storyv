'use client';

import { useEffect, useState } from 'react';
import { verifierAdmin } from '@/lib/staff/admin';
import { shieldCheck } from './icones/traces';
import { Lien } from './Lien';
import { Trace } from './Trace';

export const BoutonAdmin = ({ className }: { className: string }) => {
  const [admin, setAdmin] = useState(false);

  useEffect(() => {
    void verifierAdmin().then(setAdmin);
  }, []);

  if (!admin) return null;
  return (
    <Lien href="/staff/" className={`bouton bouton--secondaire bouton--compact ${className}`}>
      <Trace trace={shieldCheck} taille={20} />
      Admin
    </Lien>
  );
};
