import { CanvasTexture, RepeatWrapping, SRGBColorSpace, Texture, TextureLoader } from 'three';
import { fonts, palette } from '@/theme';

/**
 * Textures drawn in the browser, so the store needs no downloads besides product photos:
 * polished concrete, oak, hanging signs and shelf price labels. Drawn once and shared.
 */

const make = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, repeat?: [number, number]) => {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d')!);
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  if (repeat) {
    tex.wrapS = tex.wrapT = RepeatWrapping;
    tex.repeat.set(...repeat);
  }
  return tex;
};

// A seeded random, so the floor and wood look the same on every visit.
const random = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

let concrete: Texture | undefined;
/** Warm, lightly mottled polished concrete. */
export function concreteTexture(repeat: [number, number]) {
  concrete ??= make(1024, 1024, (c) => {
    const r = random(7);
    c.fillStyle = '#cbc6bd';
    c.fillRect(0, 0, 1024, 1024);
    // Soft cloudy patches.
    for (let i = 0; i < 260; i++) {
      const x = r() * 1024;
      const y = r() * 1024;
      const rad = 40 + r() * 160;
      const g = c.createRadialGradient(x, y, 0, x, y, rad);
      const tone = r() > 0.5 ? '255,250,240' : '120,110,95';
      g.addColorStop(0, `rgba(${tone},${0.05 + r() * 0.06})`);
      g.addColorStop(1, `rgba(${tone},0)`);
      c.fillStyle = g;
      c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    // Fine aggregate speckle.
    for (let i = 0; i < 26000; i++) {
      c.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(60,50,40,0.09)';
      c.fillRect(r() * 1024, r() * 1024, 1 + r() * 1.5, 1 + r() * 1.5);
    }
    // Saw-cut joints every quarter.
    c.strokeStyle = 'rgba(70,62,52,0.35)';
    c.lineWidth = 2;
    for (const p of [0, 512]) {
      c.beginPath(); c.moveTo(p, 0); c.lineTo(p, 1024); c.stroke();
      c.beginPath(); c.moveTo(0, p); c.lineTo(1024, p); c.stroke();
    }
  });
  const t = concrete.clone();
  t.needsUpdate = true;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(...repeat);
  return t;
}

let oak: Texture | undefined;
/** Light oak with long grain, running along the texture's width. */
export function oakTexture() {
  oak ??= make(1024, 256, (c) => {
    const r = random(11);
    const base = c.createLinearGradient(0, 0, 0, 256);
    base.addColorStop(0, '#c9a47a');
    base.addColorStop(0.5, '#d2ae84');
    base.addColorStop(1, '#c39d72');
    c.fillStyle = base;
    c.fillRect(0, 0, 1024, 256);
    for (let i = 0; i < 140; i++) {
      const y = r() * 256;
      c.strokeStyle = `rgba(${r() > 0.5 ? '120,80,45' : '235,205,165'},${0.08 + r() * 0.18})`;
      c.lineWidth = 0.6 + r() * 2.2;
      c.beginPath();
      c.moveTo(0, y);
      for (let x = 0; x <= 1024; x += 32) c.lineTo(x, y + Math.sin(x / (60 + r() * 90) + i) * (2 + r() * 4));
      c.stroke();
    }
    // A few knots.
    for (let i = 0; i < 5; i++) {
      const x = r() * 1024;
      const y = r() * 256;
      c.fillStyle = 'rgba(110,70,40,0.25)';
      c.beginPath(); c.ellipse(x, y, 10 + r() * 14, 4 + r() * 4, 0, 0, Math.PI * 2); c.fill();
    }
  });
  return oak;
}

/** Slim matte-black hanging sign: aisle number in leaf green over the category name. */
export function signTexture(kicker: string, title: string) {
  return make(1024, 260, (c) => {
    c.fillStyle = '#1b1d1c';
    c.fillRect(0, 0, 1024, 260);
    c.fillStyle = palette.secondary[70];
    c.fillRect(0, 252, 1024, 8);
    c.textAlign = 'center';
    c.fillStyle = palette.secondary[70];
    c.font = `600 34px ${fonts.label}`;
    c.fillText(kicker.toUpperCase().split('').join(' '), 512, 82);
    c.fillStyle = '#ffffff';
    c.font = `400 ${title.length > 18 ? 72 : 86}px ${fonts.headline}`;
    c.fillText(title, 512, 192, 940);
  });
}

/** Little white shelf-edge label: name and price. */
export function labelTexture(name: string, price: string) {
  return make(512, 112, (c) => {
    c.fillStyle = '#fbfaf6';
    c.fillRect(0, 0, 512, 112);
    c.fillStyle = palette.primary[30];
    c.fillRect(0, 0, 10, 112);
    c.textAlign = 'left';
    c.fillStyle = '#1d231f';
    c.font = `500 30px ${fonts.body}`;
    c.fillText(name.length > 30 ? `${name.slice(0, 29)}…` : name, 26, 44, 470);
    c.fillStyle = palette.tertiary[40];
    c.font = `700 36px ${fonts.body}`;
    c.fillText(price, 26, 92);
  });
}

/** Shown while a product photo loads, or if it can't. */
export function placeholderTexture(name: string) {
  return make(512, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 512, 512);
    g.addColorStop(0, palette.secondary[90]);
    g.addColorStop(1, palette.secondary[80]);
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 512);
    c.fillStyle = palette.primary[30];
    c.textAlign = 'center';
    c.font = `500 40px ${fonts.headline}`;
    const words = name.split(' ');
    const lines: string[] = [];
    let line = '';
    for (const w of words) {
      if ((line + ' ' + w).trim().length > 18) { lines.push(line.trim()); line = w; } else line += ' ' + w;
    }
    lines.push(line.trim());
    lines.slice(0, 4).forEach((l, i) => c.fillText(l, 256, 220 + i * 50 - (Math.min(lines.length, 4) - 1) * 25, 460));
  });
}

const loader = new TextureLoader();
loader.setCrossOrigin('anonymous');
/** A product photo as a texture (needs the media server to allow cross-origin use, which it does). */
export function loadPhoto(url: string): Promise<Texture> {
  return new Promise((resolve, reject) =>
    loader.load(url, (tex) => {
      tex.colorSpace = SRGBColorSpace;
      tex.anisotropy = 4;
      resolve(tex);
    }, undefined, reject),
  );
}


let asphalt: Texture | undefined;
/** Road surface: dark, finely grained asphalt. */
export function asphaltTexture(repeat: [number, number]) {
  asphalt ??= make(512, 512, (c) => {
    const r = random(3);
    c.fillStyle = '#3c3d3f';
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 30000; i++) {
      const v = 40 + r() * 60;
      c.fillStyle = `rgba(${v},${v},${v + 3},${0.35 + r() * 0.4})`;
      c.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2);
    }
  });
  const t = asphalt.clone();
  t.needsUpdate = true;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(...repeat);
  return t;
}

let pavers: Texture | undefined;
/** Large light-grey pavement slabs. */
export function paverTexture(repeat: [number, number]) {
  pavers ??= make(512, 512, (c) => {
    const r = random(5);
    for (let y = 0; y < 2; y++) {
      for (let x = 0; x < 2; x++) {
        const v = 196 + Math.floor(r() * 14);
        c.fillStyle = `rgb(${v},${v - 3},${v - 8})`;
        c.fillRect(x * 256, y * 256, 256, 256);
      }
    }
    for (let i = 0; i < 9000; i++) {
      c.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(80,70,60,0.1)';
      c.fillRect(r() * 512, r() * 512, 1.5, 1.5);
    }
    c.strokeStyle = 'rgba(90,85,78,0.55)';
    c.lineWidth = 3;
    for (const p of [0, 256, 512]) {
      c.beginPath(); c.moveTo(p, 0); c.lineTo(p, 512); c.stroke();
      c.beginPath(); c.moveTo(0, p); c.lineTo(512, p); c.stroke();
    }
  });
  const t = pavers.clone();
  t.needsUpdate = true;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(...repeat);
  return t;
}

let foliage: Texture | undefined;
/** A dense living wall: layers of leaves in many greens. */
export function foliageTexture() {
  foliage ??= make(1024, 512, (c) => {
    const r = random(21);
    c.fillStyle = '#1f3a24';
    c.fillRect(0, 0, 1024, 512);
    const greens = ['#2f5a33', '#3d6e3a', '#4f8240', '#5f9447', '#78a852', '#2a4d2e', '#6b9a3e', '#87b35c'];
    for (let i = 0; i < 5200; i++) {
      const x = r() * 1024;
      const y = r() * 512;
      const len = 8 + r() * 22;
      c.save();
      c.translate(x, y);
      c.rotate(r() * Math.PI * 2);
      c.fillStyle = greens[Math.floor(r() * greens.length)];
      c.globalAlpha = 0.75 + r() * 0.25;
      c.beginPath();
      c.ellipse(0, 0, len, len * (0.32 + r() * 0.2), 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
    // A few flowers for colour.
    for (let i = 0; i < 90; i++) {
      c.fillStyle = r() > 0.5 ? '#f4d35e' : '#f7f2e8';
      c.beginPath(); c.arc(r() * 1024, r() * 512, 2 + r() * 3, 0, Math.PI * 2); c.fill();
    }
  }, [1, 1]);
  return foliage;
}

/** Glowing shop-front letters on a transparent background. */
export function shopSignTexture(name: string, line: string) {
  return make(2048, 512, (c) => {
    c.textAlign = 'center';
    c.shadowColor = 'rgba(255, 244, 220, 0.9)';
    c.shadowBlur = 24;
    c.fillStyle = '#fffaf0';
    c.font = `500 250px ${fonts.headline}`;
    c.fillText(name, 1024, 300);
    c.shadowBlur = 10;
    c.fillStyle = palette.secondary[80];
    c.font = `500 64px ${fonts.label}`;
    c.fillText(line.toUpperCase().split('').join(' '), 1024, 430);
  });
}

/** White lettering for the glass doors. */
export function doorDecalTexture() {
  return make(1024, 256, (c) => {
    c.textAlign = 'center';
    c.fillStyle = 'rgba(255,255,255,0.92)';
    c.font = `400 120px ${fonts.headline}`;
    c.fillText('Welcome', 512, 140);
    c.font = `500 40px ${fonts.label}`;
    c.fillText('O P E N   ·   C O M E   I N', 512, 220);
  });
}

/** A category's name strip under its aisle-end poster. */
export function posterLabelTexture(title: string) {
  return make(1024, 200, (c) => {
    c.fillStyle = '#fbfaf6';
    c.fillRect(0, 0, 1024, 200);
    c.textAlign = 'center';
    c.fillStyle = '#1b1d1c';
    c.font = `400 92px ${fonts.headline}`;
    c.fillText(title, 512, 132, 960);
  });
}
