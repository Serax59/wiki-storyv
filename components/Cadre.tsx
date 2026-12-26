import type { ReactNode } from 'react';
import { Footer } from './Footer';
import { Header } from './Header';
import { Repere } from './recherche/Repere';
import { Transitions } from './Transitions';

export const Cadre = ({ children }: { children: ReactNode }) => (
  <>
    <Header />
    <main id="contenu" tabIndex={-1}>
      {children}
    </main>
    <Footer />
    <Repere />
    <Transitions />
  </>
);
