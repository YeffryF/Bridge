import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './ready.css';

function App() {
  const [spokenLanguage, setSpokenLanguage] = useState('en');
  const [screen, setScreen] = useState('ready');
  const [failNextAttempt, setFailNextAttempt] = useState(() =>
    import.meta.env.DEV &&
    new URLSearchParams(window.location.search).get('simulateError') === '1'
  );

  useEffect(() => {
    if (screen !== 'processing') return;

    const timer = window.setTimeout(() => {
      if (failNextAttempt) {
        setFailNextAttempt(false);
        setScreen('error');
      } else {
        setScreen('result');
      }
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [screen, failNextAttempt]);

  const sampleTranslation = spokenLanguage === 'en'
    ? { language: 'es', label: 'En español', text: '¿Dónde está la estación?' }
    : { language: 'en', label: 'En inglés', text: 'It is two blocks away.' };

  return (
    <main className="ready-screen">
      <h1 className="wordmark">Bridge</h1>

      <div className="language-options" role="group" aria-labelledby="spoken-language-label">
        <p className="language-label" id="spoken-language-label">Idioma de quien habla</p>
        <button
          type="button"
          aria-pressed={spokenLanguage === 'en'}
          disabled={screen !== 'ready'}
          onClick={() => setSpokenLanguage('en')}
        >
          Habla inglés
        </button>
        <button
          type="button"
          aria-pressed={spokenLanguage === 'es'}
          disabled={screen !== 'ready'}
          onClick={() => setSpokenLanguage('es')}
        >
          Habla español
        </button>
      </div>

      <div className="speaking-area">
        {screen === 'recording' && (
          <>
            <button
              className="mic-button stop-button"
              type="button"
              aria-label="Detener grabación"
              onClick={() => setScreen('processing')}
            >
              <span className="stop-icon" aria-hidden="true" />
            </button>
            <p className="speaking-prompt">Toca para detener</p>
            <p className="recording-status" role="status">Grabando…</p>
          </>
        )}

        {screen === 'ready' && (
          <>
            <button
              className="mic-button"
              type="button"
              aria-label="Empezar a grabar"
              onClick={() => setScreen('recording')}
            >
              <span className="mic-icon" aria-hidden="true" />
            </button>
            <p className="speaking-prompt">Toca para hablar</p>
            <p className="spoken-language" aria-live="polite">
              {spokenLanguage === 'en' ? 'En inglés' : 'En español'}
            </p>
          </>
        )}

        {screen === 'processing' && (
          <p className="speaking-prompt" role="status">Traduciendo…</p>
        )}

        {screen === 'error' && (
          <>
            <p className="speaking-prompt" role="alert">No se pudo traducir.</p>
            <button
              type="button"
              className="retry-button"
              onClick={() => setScreen('processing')}
            >
              Intentar de nuevo
            </button>
          </>
        )}

        {screen === 'result' && (
          <>
            <section className="translation-result" aria-labelledby="result-language" aria-live="polite">
              <h2 id="result-language">{sampleTranslation.label}</h2>
              <p lang={sampleTranslation.language}>{sampleTranslation.text}</p>
            </section>
            <button
              type="button"
              className="reply-button"
              onClick={() => {
                setSpokenLanguage(sampleTranslation.language);
                setScreen('ready');
              }}
            >
              Responder
            </button>
          </>
        )}
      </div>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
