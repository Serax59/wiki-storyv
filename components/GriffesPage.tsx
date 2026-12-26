'use client';

import { usePathname } from 'next/navigation';
import { campDe } from '@/lib/camp';
import { Griffes } from './Griffes';

export const GriffesPage = ({ className, sizes }: { className: string; sizes: string }) => <Griffes coin="bas" camp={campDe(usePathname())} className={className} sizes={sizes} />;
