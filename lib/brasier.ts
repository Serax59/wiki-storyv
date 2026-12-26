type Plan = { part: number; taille: [number, number]; vitesse: [number, number]; vie: [number, number]; force: [number, number]; modele: 'nette' | 'floue' };
type Braise = { x: number; y: number; vx: number; vy: number; montee: number; age: number; vie: number; taille: number; force: number; phase: number; cadence: number; modele: HTMLCanvasElement };
type Griffure = { x: number; y: number; longueur: number; angle: number; age: number; image: HTMLCanvasElement };

const PLANS: Plan[] = [
  { part: 0.5, taille: [8, 16], vitesse: [22, 48], vie: [5, 10], force: [0.45, 0.85], modele: 'nette' },
  { part: 0.4, taille: [15, 31], vitesse: [45, 100], vie: [4, 8], force: [0.7, 1], modele: 'nette' },
  { part: 0.1, taille: [46, 104], vitesse: [70, 130], vie: [4, 6.5], force: [0.09, 0.2], modele: 'floue' },
];
const ANGLE = 0.69;
const TRACE = 0.34;
const REFROIDIR = 2.9;
const LAMES = [
  { debut: 0.14, longueur: 0.62, epaisseur: 0.09, retard: 0.05 },
  { debut: 0, longueur: 0.92, epaisseur: 0.15, retard: 0 },
  { debut: 0.05, longueur: 0.95, epaisseur: 0.17, retard: 0.03 },
  { debut: 0.24, longueur: 0.56, epaisseur: 0.1, retard: 0.08 },
];
const HAUTEUR = 0.46;

const entre = (min: number, max: number) => min + Math.random() * (max - min);
const parmi = ([min, max]: [number, number]) => entre(min, max);

const toileDe = (largeur: number, hauteur: number) => {
  const toile = document.createElement('canvas');
  toile.width = Math.ceil(largeur);
  toile.height = Math.ceil(hauteur);
  return [toile, toile.getContext('2d')!] as const;
};

const peindreBraise = (rvb: number[], modele: Plan['modele']) => {
  const [toile, p] = toileDe(96, 96);
  const [r, v, b] = rvb;
  const clair = rvb.map((c) => Math.round(c + (255 - c) * 0.72)).join(' ');
  const lueur = p.createRadialGradient(48, 48, 0, 48, 48, 48);
  if (modele === 'nette') {
    lueur.addColorStop(0, `rgb(${clair})`);
    lueur.addColorStop(0.13, `rgb(${clair} / 0.95)`);
    lueur.addColorStop(0.2, `rgb(${r} ${v} ${b} / 0.8)`);
    lueur.addColorStop(0.42, `rgb(${r} ${v} ${b} / 0.2)`);
  } else {
    lueur.addColorStop(0, `rgb(${r} ${v} ${b} / 0.9)`);
    lueur.addColorStop(0.62, `rgb(${r} ${v} ${b} / 0.55)`);
  }
  lueur.addColorStop(1, `rgb(${r} ${v} ${b} / 0)`);
  p.fillStyle = lueur;
  p.fillRect(0, 0, 96, 96);
  return toile;
};

const peindreLame = (p: CanvasRenderingContext2D, x: number, y: number, longueur: number, epaisseur: number) => {
  const pas = 11;
  const profil = (t: number) => epaisseur * 0.5 * Math.min(1, t * 3.4) ** 0.8 * (1 - t) ** 0.62;
  const bord = (sens: number, t: number) => y + sens * profil(t) * entre(0.72, 1.12) + Math.sin(t * 5) * epaisseur * 0.12;
  const haut = Array.from({ length: pas }, (_, i) => (i + 1) / (pas + 1));
  p.beginPath();
  p.moveTo(x, y);
  for (const t of haut) {
    p.lineTo(x + t * longueur, bord(-1, t));
    if (Math.random() < 0.28) p.lineTo(x + (t + 0.045) * longueur, bord(-1, t) - epaisseur * entre(0.16, 0.34));
  }
  p.lineTo(x + longueur, y + Math.sin(5) * epaisseur * 0.12);
  for (const t of haut.reverse()) {
    p.lineTo(x + t * longueur, bord(1, t));
    if (Math.random() < 0.28) p.lineTo(x + (t - 0.045) * longueur, bord(1, t) + epaisseur * entre(0.16, 0.34));
  }
  p.closePath();
  p.fill();
};

const peindreGriffure = (rvb: number[], longueur: number, zoom: number) => {
  const l = longueur * zoom;
  const h = l * HAUTEUR;
  const rang = h / LAMES.length;
  const [toile, p] = toileDe(l, h);
  const encre = p.createLinearGradient(0, 0, l, 0);
  const [r, v, b] = rvb;
  encre.addColorStop(0, `rgb(${r} ${v} ${b} / 0.25)`);
  encre.addColorStop(0.3, `rgb(${r} ${v} ${b})`);
  encre.addColorStop(1, `rgb(${r} ${v} ${b})`);
  p.fillStyle = encre;
  p.shadowColor = `rgb(${r} ${v} ${b} / 0.75)`;
  p.shadowBlur = rang * 0.2;
  LAMES.forEach((lame, i) => peindreLame(p, lame.debut * l + rang * 0.2, rang * (i + 0.5), lame.longueur * (l - rang * 0.4), lame.epaisseur * h * 0.8));
  return toile;
};

export const allumer = (toile: HTMLCanvasElement, { griffures = false, fixe = false }) => {
  const p = toile.getContext('2d');
  if (!p) return () => {};
  const rvb = (getComputedStyle(toile).getPropertyValue('--camp-rvb').trim() || '131 222 82').split(' ').map(Number);
  const modeles = { nette: peindreBraise(rvb, 'nette'), floue: peindreBraise(rvb, 'floue') };
  let largeur = 0;
  let hauteur = 0;
  let zoom = 1;
  let temps = 0;
  let avant = 0;
  let image = 0;
  let visible = false;
  let braises: Braise[] = [];
  let eclats: Braise[] = [];
  let griffure: Griffure | null = null;
  let prochaine = 1.6;
  let cote = 1;

  const naitre = (partout: boolean): Braise => {
    let tirage = Math.random();
    const plan = PLANS.find(({ part }) => (tirage -= part) < 0) ?? PLANS[0];
    const vie = parmi(plan.vie);
    const montee = parmi(plan.vitesse);
    const foyer = griffures && Math.random() < 0.4;
    return {
      x: foyer ? largeur * entre(0.8, 1.02) : entre(-20, largeur + 20),
      y: partout ? entre(hauteur * 0.05, hauteur) : hauteur + entre(4, 30),
      vx: 0,
      vy: -montee,
      montee,
      age: partout ? entre(0, vie * 0.8) : 0,
      vie,
      taille: parmi(plan.taille),
      force: parmi(plan.force),
      phase: entre(0, Math.PI * 2),
      cadence: entre(5, 13),
      modele: modeles[plan.modele],
    };
  };

  const jaillir = (x: number, y: number, angle: number): Braise => {
    const elan = entre(60, 240);
    const cap = angle + entre(-0.9, 0.5);
    return {
      x, y, vx: Math.cos(cap) * elan, vy: Math.sin(cap) * elan - 40, montee: entre(20, 70),
      age: 0, vie: entre(0.9, 2.4), taille: entre(8, 19), force: entre(0.7, 1), phase: entre(0, Math.PI * 2), cadence: entre(9, 18), modele: modeles.nette,
    };
  };

  const griffer = () => {
    const etroit = largeur < 768;
    const longueur = etroit ? largeur * 0.5 : Math.min(620, largeur * 0.27);
    const x = cote > 0 ? largeur * (etroit ? 0.7 : entre(0.76, 0.84)) : largeur * (etroit ? -0.16 : entre(-0.02, 0.03));
    griffure = { x, y: hauteur * (etroit ? entre(0.06, 0.14) : cote > 0 ? entre(0.08, 0.2) : entre(0.12, 0.42)), longueur, angle: ANGLE + entre(-0.08, 0.06), age: 0, image: peindreGriffure(rvb, longueur, zoom) };
    cote = -cote;
    prochaine = entre(6, 9);
  };

  const poser = (braise: Braise) => {
    const usure = braise.age / braise.vie;
    const vacille = 0.78 + 0.22 * Math.sin(braise.age * braise.cadence + braise.phase);
    p.globalAlpha = braise.force * vacille * Math.min(1, usure * 9) * (1 - usure) ** 0.8;
    const vitesse = Math.hypot(braise.vx, braise.vy);
    const etire = braise.modele === modeles.floue ? 1 : 1 + Math.min(1.1, vitesse / 130);
    const cos = (braise.vx / vitesse) * zoom;
    const sin = (braise.vy / vitesse) * zoom;
    p.setTransform(cos, sin, -sin, cos, braise.x * zoom, braise.y * zoom);
    const long = braise.taille * etire;
    p.drawImage(braise.modele, -long / 2, -braise.taille / 2, long, braise.taille);
  };

  const avancer = (braise: Braise, pas: number) => {
    const souffle = 26 * Math.sin(braise.y * 0.008 + temps * 0.6 + braise.phase) + 15 * Math.sin(braise.y * 0.021 - temps * 1.1);
    const frein = Math.min(1, pas * 2.2);
    braise.age += pas;
    braise.vx += (souffle - braise.vx) * frein;
    braise.vy += (-braise.montee - braise.vy) * frein;
    braise.x += braise.vx * pas;
    braise.y += braise.vy * pas;
  };

  const tracer = (g: Griffure, pas: number) => {
    g.age += pas;
    const reste = 1 - Math.max(0, g.age - TRACE) / REFROIDIR;
    if (reste <= 0) {
      griffure = null;
      return;
    }
    const cos = Math.cos(g.angle);
    const sin = Math.sin(g.angle);
    const rang = (g.longueur * HAUTEUR) / LAMES.length;
    const source = g.image.height / LAMES.length;
    p.setTransform(cos * zoom, sin * zoom, -sin * zoom, cos * zoom, g.x * zoom, g.y * zoom);
    p.globalAlpha = reste ** 1.7 * (largeur < 768 ? 0.5 : 0.8);
    LAMES.forEach((lame, i) => {
      const t = Math.min(1, Math.max(0, (g.age - lame.retard) / (TRACE - 0.08)));
      const part = 1 - (1 - t) ** 2.4;
      if (!part) return;
      p.drawImage(g.image, 0, source * i, g.image.width * part, source, 0, rang * i, g.longueur * part, rang);
      if (t < 1 && lame.debut + lame.longueur > part) {
        const bx = g.longueur * part;
        const by = rang * (i + 0.5);
        for (let n = 0; n < 2; n++) eclats.push(jaillir(g.x + bx * cos - by * sin, g.y + bx * sin + by * cos, g.angle));
      }
    });
  };

  const dessiner = (pas: number) => {
    temps += pas;
    p.setTransform(1, 0, 0, 1, 0, 0);
    p.clearRect(0, 0, toile.width, toile.height);
    p.globalCompositeOperation = 'lighter';
    if (griffure) tracer(griffure, pas);
    else if (griffures && !fixe && (prochaine -= pas) < 0) griffer();
    braises.forEach((braise, i) => {
      avancer(braise, pas);
      if (braise.age > braise.vie || braise.y < -40) braises[i] = naitre(false);
      else poser(braise);
    });
    eclats = eclats.filter((eclat) => {
      avancer(eclat, pas);
      if (eclat.age > eclat.vie) return false;
      poser(eclat);
      return true;
    });
  };

  const boucler = (instant: number) => {
    image = 0;
    dessiner(Math.min(0.05, (instant - avant) / 1000));
    avant = instant;
    relancer();
  };

  const relancer = () => {
    if (!fixe && !image && visible && !document.hidden) image = requestAnimationFrame(boucler);
  };

  const mesurer = new ResizeObserver(() => {
    if (toile.clientWidth === largeur && Math.abs(toile.clientHeight - hauteur) < 120) return;
    largeur = toile.clientWidth;
    hauteur = toile.clientHeight;
    zoom = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(2.6e6 / (largeur * hauteur)));
    toile.width = largeur * zoom;
    toile.height = hauteur * zoom;
    griffure = null;
    eclats = [];
    braises = Array.from({ length: Math.round(Math.min(130, Math.max(30, (largeur * hauteur) / 10500))) }, () => naitre(true));
    dessiner(0.016);
  });
  const guetter = new IntersectionObserver((zones) => {
    visible = zones.at(-1)!.isIntersecting;
    relancer();
  });
  mesurer.observe(toile);
  guetter.observe(toile);
  document.addEventListener('visibilitychange', relancer);

  return () => {
    cancelAnimationFrame(image);
    mesurer.disconnect();
    guetter.disconnect();
    document.removeEventListener('visibilitychange', relancer);
  };
};
