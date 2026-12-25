'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

/** L'Espace staff a sa propre barre : on y cache l'en-tête et le pied de page du site. */
export const HideOnStaff = ({ children }: { children: ReactNode }) => (usePathname().startsWith('/staff') ? null : <>{children}</>);
