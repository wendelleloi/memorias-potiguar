import './styles/index.css';
import { startApp } from './app';
import { loadLevels } from './content/levels';

const root = document.querySelector<HTMLElement>('#app');
if (root) {
  try {
    startApp(root, loadLevels());
  } catch (e) {
    // Fase inválida: mostra o motivo na tela para quem está desenvolvendo.
    root.innerHTML = '<div class="card fatal"></div>';
    (root.firstElementChild as HTMLElement).textContent = (e as Error).message;
  }
}
