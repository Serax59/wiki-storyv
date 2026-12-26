import './staff.css';

export default function StaffLayout({ children }: { children: React.ReactNode }) {
  return (
    <main id="contenu" tabIndex={-1} data-camp="staff">
      {children}
    </main>
  );
}
