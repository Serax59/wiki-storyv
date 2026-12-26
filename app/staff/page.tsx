import type { Metadata } from 'next';
import { Fond } from '@/components/Fond';
import { StaffApp } from '@/components/staff/StaffApp';
import { Visuel } from '@/components/Visuel';

export const metadata: Metadata = { title: 'Espace staff', robots: { index: false, follow: false } };

const Scene = () => (
  <Fond camp="staff" griffes="haut" etincelles priorite className="staff-login__scene">
    <div className="lueur">
      <Visuel nom="casque" camp="staff" sizes="(min-width: 900px) 36vw, 240px" priorite />
    </div>
  </Fond>
);

export default function StaffPage() {
  return <StaffApp scene={<Scene />} />;
}
