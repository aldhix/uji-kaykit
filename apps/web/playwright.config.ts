// CONTOH config test UI (Playwright) untuk app web React + Vite (kit v1.4.11).
// Salin ke <app web>/playwright.config.ts. Test di <app web>/e2e/*.spec.ts, dijalankan: scripts/run.sh web e2e
// PROJECT.yaml app web: commands.e2e: npx playwright test   (scripts/check.sh ikut menjalankannya)
// Data API selalu mock dari Kontrak API di plan (page.route), tanpa backend dan database.
// Pasang (Claude, sekali per project): npm i -D @playwright/test di folder app web, salin file ini,
//   isi commands.e2e, pastikan .gitignore memuat test-results/, playwright-report/, e2e-screenshots/.
//   Browser dipasang owner: docs/kit/KIT-GUIDE.md bagian 5 "Test UI otomatis".
import { defineConfig, devices } from '@playwright/test';

// WebGL tanpa GPU (headless): pakai renderer perangkat lunak
const ARGS_WEBGL = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const PORT = 5199; // beda dari port dev owner (5173) agar tidak bentrok

export default defineConfig({
  testDir: './e2e',
  outputDir: './test-results',
  fullyParallel: true,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    screenshot: 'only-on-failure', // gambar otomatis saat gagal (test-results/)
    trace: 'off',
  },
  projects: [
    // HP dulu (docs/kit/DESAIN.md): lebar 390 px, layar sentuh
    { name: 'hp', use: { browserName: 'chromium', launchOptions: { args: ARGS_WEBGL }, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], launchOptions: { args: ARGS_WEBGL }, viewport: { width: 1280, height: 800 } } },
  ],
  webServer: {
    // --bypass-lock: dev server owner (5173) boleh tetap jalan saat test (Vite menolak server kedua tanpa ini)
    command: `npm run dev -- --host 127.0.0.1 --port ${PORT} --strictPort --bypass-lock`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: false,
    timeout: 60_000,
    // Tanpa backend: tidak ada variabel env.
  },
});
