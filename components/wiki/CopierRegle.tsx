'use client';

import { useEffect, useState } from 'react';

export const CopierRegle = () => {
  const [copiee, setCopiee] = useState('');

  useEffect(() => {
    const surClic = async ({ target }: MouseEvent) => {
      const numero = (target as Element).closest<HTMLAnchorElement>('.regle__numero');
      if (!numero) return;
      await navigator.clipboard.writeText(numero.href);
      setCopiee(numero.text);
    };
    document.addEventListener('click', surClic);
    return () => document.removeEventListener('click', surClic);
  }, []);

  useEffect(() => {
    if (!copiee) return;
    const minuterie = setTimeout(() => setCopiee(''), 2000);
    return () => clearTimeout(minuterie);
  }, [copiee]);

  return (
    <p className="copie-regle" role="status">
      {copiee && `Lien de la règle ${copiee} copié`}
    </p>
  );
};
