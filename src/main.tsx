import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const rootEl = document.getElementById('root');

function showBootFallback(message: string) {
  if (!rootEl || rootEl.childElementCount > 0) return;
  const main = document.createElement('main');
  main.className =
    'min-h-screen bg-[#0D0D0D] text-white flex items-center justify-center px-6 py-20 font-sans';
  const box = document.createElement('div');
  box.className = 'max-w-lg w-full border border-white/15 p-8 space-y-4';
  const heading = document.createElement('h1');
  heading.className = 'text-2xl font-bold tracking-tight';
  heading.textContent = 'Dynamite Carpentry PTY Ltd';
  const body = document.createElement('p');
  body.className = 'text-sm text-neutral-300 leading-relaxed';
  body.textContent = message;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className =
    'px-5 py-2.5 bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] transition-colors';
  btn.textContent = 'Reload Page';
  btn.addEventListener('click', () => window.location.reload());
  box.append(heading, body, btn);
  main.append(box);
  rootEl.append(main);
}

window.addEventListener('error', (event) => {
  if (rootEl && rootEl.childElementCount === 0) {
    showBootFallback(
      event.message ||
        'A script error prevented this page from starting. Please reload the page.'
    );
  }
});

if (rootEl) {
  try {
    createRoot(rootEl).render(<App />);
  } catch (err) {
    showBootFallback(
      err instanceof Error
        ? err.message
        : 'An unexpected error prevented the application from starting.'
    );
  }
}
