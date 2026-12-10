import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PanelTombol } from './PanelTombol';

const noop = () => undefined;
const buat = (siap: boolean, memuat: boolean) =>
  renderToStaticMarkup(<PanelTombol siap={siap} memuat={memuat} status="mengetik" zoom={1} onGerakan={noop} onZoom={noop} />);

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
  });
  it('gagal: tanpa label status, tombol gerakan nonaktif', () => {
    const html = buat(false, false);
    expect(html).not.toContain('role="status"');
    expect(html.match(/aria-pressed="false" disabled=""/g)).toHaveLength(3);
  });
});
