import './styles.css';
import { KafeApp } from './ui/app';

const root = document.getElementById('app');
if (root) {
  const app = new KafeApp(root);
  void app.start();
}
