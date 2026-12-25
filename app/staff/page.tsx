import type { Metadata } from 'next';
import { StaffApp } from '@/components/staff/StaffApp';

export const metadata: Metadata = { title: 'Espace staff', robots: { index: false, follow: false } };

export default function StaffPage() {
  return <StaffApp />;
}
