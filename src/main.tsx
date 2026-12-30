import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { loadPack } from './core/i18n/load';
import { FR, type LocalePack } from './core/i18n/pack';
import { App } from './ui/App';
import { browserLocale } from './ui/i18n/browserLocale';
import { LanguageProvider } from './ui/i18n/LanguageProvider';
import { registerServiceWorker } from './ui/registerServiceWorker';
import './styles/index.css';

const container = document.getElementById('root');
if (!container) throw new Error('Élément #root introuvable');
const root = createRoot(container);

const start = (pack: LocalePack) =>
  root.render(
    <StrictMode>
      <LanguageProvider initial={pack}>
        <App />
      </LanguageProvider>
    </StrictMode>,
  );

const locale = browserLocale();
// Le français est déjà là : pas d'attente. Une autre langue introuvable (hors ligne) laisse place au français.
if (locale === 'fr') start(FR);
else loadPack(locale).then(start, () => start(FR));

registerServiceWorker();
