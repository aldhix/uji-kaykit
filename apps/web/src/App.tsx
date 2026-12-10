import { Kantor } from './kantor/Kantor';
import { PanelTombol } from './components/PanelTombol';

export function App() {
  return (
    <div className="halaman">
      <header className="bar-atas">
        <h1>Uji KayKit</h1>
      </header>
      <main className="area-kanvas">
        <Kantor />
      </main>
      <PanelTombol />
    </div>
  );
}
