import { CanvasTexture, SRGBColorSpace } from 'three';
import { fonts, palette } from '@/theme';

/**
 * A stand-in panorama until a zone's real 360° photo is uploaded: a soft greenhouse impression
 * (sky through a glazed roof, warm stone floor) with the zone's name all the way round.
 */
export function placeholderPanorama(zoneName: string) {
  const w = 4096;
  const h = 2048;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext('2d')!;

  // Sky through glass (top), floor (bottom).
  const sky = c.createLinearGradient(0, 0, 0, h / 2);
  sky.addColorStop(0, '#bcd6ea');
  sky.addColorStop(1, '#eef3ee');
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h / 2);
  const floor = c.createLinearGradient(0, h / 2, 0, h);
  floor.addColorStop(0, '#d9cdb8');
  floor.addColorStop(1, '#a8957a');
  c.fillStyle = floor;
  c.fillRect(0, h / 2, w, h / 2);

  // Greenhouse glazing bars overhead.
  c.strokeStyle = 'rgba(30, 34, 32, 0.55)';
  c.lineWidth = 6;
  for (let x = 0; x <= w; x += w / 32) {
    c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h * 0.36); c.stroke();
  }
  for (const y of [h * 0.12, h * 0.24, h * 0.36]) {
    c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke();
  }

  // A band of greenery round the walls.
  const greens = ['#2f5a33', '#3d6e3a', '#4f8240', '#5f9447', '#78a852'];
  for (let i = 0; i < 2600; i++) {
    const x = Math.random() * w;
    const y = h * 0.38 + Math.random() * h * 0.13;
    c.fillStyle = greens[i % greens.length];
    c.globalAlpha = 0.7;
    c.beginPath();
    c.ellipse(x, y, 10 + Math.random() * 26, 6 + Math.random() * 12, Math.random() * Math.PI, 0, Math.PI * 2);
    c.fill();
  }
  c.globalAlpha = 1;
  // Wooden shelf line.
  c.fillStyle = '#9c7a52';
  c.fillRect(0, h * 0.51, w, 14);

  // The zone's name four times round, one straight ahead (the image's middle); the copy at the
  // seam is drawn on both edges so it joins up.
  c.textAlign = 'center';
  for (const u of [0, 0.25, 0.5, 0.75, 1]) {
    const x = u * w;
    c.fillStyle = 'rgba(255,255,255,0.9)';
    c.fillRect(x - 300, h * 0.62 - 64, 600, 150);
    c.fillStyle = palette.primary[20];
    c.font = `500 64px ${fonts.headline}`;
    c.fillText(zoneName, x, h * 0.62 + 4, 560);
    c.fillStyle = palette.tertiary[40];
    c.font = `600 26px ${fonts.label}`;
    c.fillText('360° PHOTO COMING SOON', x, h * 0.62 + 56);
  }

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}
