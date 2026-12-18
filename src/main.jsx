import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './ready.css';

function App() {
  const [spokenLanguage, setSpokenLanguage] = useState('en');
  const [screen, setScreen] = useState('ready');

  return (
    <main className="ready-screen">
      <h1 className="wordmark">Bridge</h1>

      <div className="language-options" role="group" aria-label="Idioma para hablar">
        <button type="button" aria-pressed={spokenLanguage === 'en'} onClick={() => setSpokenLanguage('en')}>
          Habla inglés
        </button>
        <button type="button" aria-pressed={spokenLanguage === 'es'} onClick={() => setSpokenLanguage('es')}>
          Habla español
        </button>
      </div>

      <div className="speaking-area">
        {screen === 'recording' ? (
          <>
            <button
              className="mic-button"
              type="button"
              aria-label="Detener grabación"
              onClick={() => setScreen('ready')}
            >
              <span aria-hidden="true">■</span>
            </button>
            <p className="speaking-prompt">Grabando…</p>
          </>
        ) : (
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
      </div>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
