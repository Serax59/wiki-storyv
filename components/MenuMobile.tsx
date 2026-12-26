'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, type MouseEvent, type ReactNode, type ToggleEvent } from 'react';

const isolerLaPage = (ouvert: boolean) => {
  for (const zone of document.querySelectorAll<HTMLElement>('main, .pied, .evitement')) zone.inert = ouvert;
};

export const MenuMobile = ({ children }: { children: ReactNode }) => {
  const panneau = useRef<HTMLDivElement>(null);
  const chemin = usePathname();

  useEffect(() => {
    panneau.current?.hidePopover();
  }, [chemin]);

  useEffect(() => {
    const bureau = window.matchMedia('(min-width: 1024px)');
    const fermer = () => panneau.current?.hidePopover();
    bureau.addEventListener('change', fermer);
    return () => {
      bureau.removeEventListener('change', fermer);
      isolerLaPage(false);
    };
  }, []);

  return (
    <div
      ref={panneau}
      id="menu-mobile"
      className="menu-mobile"
      popover="auto"
      onToggle={(event: ToggleEvent) => isolerLaPage(event.newState === 'open')}
      onClick={(event: MouseEvent) => {
        if ((event.target as Element).closest('a')) panneau.current?.hidePopover();
      }}
    >
      {children}
    </div>
  );
};
