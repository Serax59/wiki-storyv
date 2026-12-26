type Props = { trace?: 'a' | 'b'; ton?: 'noir' | 'couche' | 'panneau'; miroir?: boolean; className?: string };

const COURBES = {
  a: 'M0 229C33 220 133 192 200 174C267 157 333 132 400 124C467 116 533 123 600 126C667 129 733 146 800 144C867 143 933 131 1000 117C1067 103 1133 75 1200 59C1267 44 1333 34 1400 24C1467 15 1567 4 1600 0',
  b: 'M0 215C33 209 133 194 200 176C267 157 333 122 400 102C467 81 533 61 600 54C667 47 733 61 800 62C867 63 933 66 1000 60C1067 53 1133 31 1200 21C1267 11 1333 5 1400 1C1467-2 1567 0 1600 0',
};

export const Vague = ({ trace = 'a', ton = 'noir', miroir = false, className = '' }: Props) => (
  <svg className={`vague vague--${ton} ${miroir ? 'vague--miroir' : ''} ${className}`.replace(/\s+/g, ' ').trim()} viewBox="0 0 1600 232" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <path className="vague__dos" d={`${COURBES[trace === 'a' ? 'b' : 'a']}V231H0Z`} />
    <path className="vague__face" d={`${COURBES[trace]}V250H0Z`} />
  </svg>
);
