import { createRoot } from 'react-dom/client';
import App from './App';
import Desktop from './desktop/Desktop';
import { loadDefaultFs } from './core/store';
import './global.css';

// ?nur=desktop zeigt nur den simulierten Desktop (zum Testen ohne Tutor).
const nurDesktop = new URLSearchParams(location.search).get('nur') === 'desktop';
if (nurDesktop) loadDefaultFs();

createRoot(document.getElementById('root')!).render(nurDesktop ? <Desktop /> : <App />);
