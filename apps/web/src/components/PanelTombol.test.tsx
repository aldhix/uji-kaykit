import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { SisiKamera } from '../types/model';
import { PanelTombol } from './PanelTombol';

const noop = () => undefined;
const buat = (siap: boolean, memuat: boolean, kamera: SisiKamera = 'depan') =>
  renderToStaticMarkup(<PanelTombol siap={siap} memuat={memuat} status="mengetik" zoom={1} kamera={kamera} onGerakan={noop} onZoom={noop} onKamera={noop} />);

describe('PanelTombol', () => {
  it('siap: tepat 3 tombol gerakan (Diam, Mengetik, Berpikir), label status Mengetik', () => {
    const html = buat(true, false);
    for (const n of ['Diam', 'Mengetik', 'Berpikir']) expect(html).toContain(`>${n}</button>`);
    for (const n of ['Angkat tangan', 'Selebrasi', 'Bayangan lembut']) expect(html).not.toContain(n);
    expect(html).toContain('role="status">Mengetik<');
    expect(html.match(/disabled=""/g) ?? []).toHaveLength(0);
  });
  it('memuat: "Memuat model…" dan 3 tombol gerakan nonaktif', () => {
    const html = buat(false, true);
    expect(html).toContain('Memuat model…');
    expect(html.match(/aria-pressed="false" disabled=""/g)).toHaveLength(3);
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Kamera: Depan<\/button>/);
  });
  it('gagal: tanpa label status, tombol gerakan nonaktif', () => {
    const html = buat(false, false);
    expect(html).not.toContain('role="status"');
    expect(html.match(/aria-pressed="false" disabled=""/g)).toHaveLength(3);
  });
  it('siap: tombol kamera aktif, teks = arah sekarang', () => {
    expect(buat(true, false, 'depan')).toMatch(/<button(?![^>]*disabled)[^>]*>Kamera: Depan<\/button>/);
    expect(buat(true, false, 'belakang')).toMatch(/<button(?![^>]*disabled)[^>]*>Kamera: Belakang<\/button>/);
  });
  it('gagal: tombol kamera nonaktif', () => {
    expect(buat(false, false)).toMatch(/<button[^>]*disabled=""[^>]*>Kamera: Depan<\/button>/);
  });
});
