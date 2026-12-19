import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './ready.css';

function releaseMicrophone(stream) {
  stream?.getTracks().forEach(track => track.stop());
}

function App() {
  const recordingRef = useRef(null);
  const playbackRef = useRef(null);
  const [startingRecording, setStartingRecording] = useState(false);
  const [recordingError, setRecordingError] = useState('');
  const [audioClip, setAudioClip] = useState(null);
  const [spokenLanguage, setSpokenLanguage] = useState('en');
  const [screen, setScreen] = useState('ready');
  const [failNextAttempt, setFailNextAttempt] = useState(() =>
    import.meta.env.DEV &&
    new URLSearchParams(window.location.search).get('simulateError') === '1'
  );

  useEffect(() => () => {
    const capture = recordingRef.current;
    recordingRef.current = null;
    releaseMicrophone(capture?.stream);
  }, []);

  useEffect(() => {
    const player = playbackRef.current;
    if (screen !== 'result' || !audioClip || !player) return;

    const url = URL.createObjectURL(audioClip);
    player.src = url;

    return () => {
      player.pause();
      player.removeAttribute('src');
      player.load();
      URL.revokeObjectURL(url);
    };
  }, [screen, audioClip]);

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

  async function startRecording() {
    if (recordingRef.current) return;

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder !== 'function') {
      setRecordingError('Abre Bridge en un navegador compatible con el micrófono y una conexión segura.');
      return;
    }

    const capture = { recorder: null, stream: null };
    recordingRef.current = capture;
    setStartingRecording(true);
    setRecordingError('');
    setAudioClip(null);

    function finishCapture() {
      if (recordingRef.current !== capture) return false;
      recordingRef.current = null;
      releaseMicrophone(capture.stream);
      setStartingRecording(false);
      return true;
    }

    function showRecordingError(message) {
      if (!finishCapture()) return;
      setRecordingError(message);
      setScreen('ready');
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (recordingRef.current !== capture) {
        releaseMicrophone(stream);
        return;
      }

      capture.stream = stream;
      const recorder = new MediaRecorder(stream);
      capture.recorder = recorder;
      const chunks = [];

      recorder.onstart = () => {
        if (recordingRef.current !== capture) return;
        setStartingRecording(false);
        setScreen('recording');
      };

      recorder.ondataavailable = ({ data }) => {
        if (data.size > 0) chunks.push(data);
      };

      recorder.onstop = () => {
        if (!finishCapture()) return;

        if (chunks.length === 0) {
          setRecordingError('No se grabó audio. Intenta de nuevo.');
          setScreen('ready');
          return;
        }

        setAudioClip(new Blob(chunks, { type: recorder.mimeType || chunks[0].type }));
        setScreen('processing');
      };

      recorder.onerror = () => showRecordingError('No se pudo grabar el audio. Intenta de nuevo.');
      recorder.start(1000);
    } catch (error) {
      showRecordingError(error.name === 'NotAllowedError'
        ? 'Permite el acceso al micrófono e intenta de nuevo.'
        : 'No se pudo iniciar el micrófono. Intenta de nuevo.');
    }
  }

  function stopRecording() {
    const recorder = recordingRef.current?.recorder;
    if (recorder?.state === 'recording') recorder.stop();
  }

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
          disabled={screen !== 'ready' || startingRecording}
          onClick={() => setSpokenLanguage('en')}
        >
          Habla inglés
        </button>
        <button
          type="button"
          aria-pressed={spokenLanguage === 'es'}
          disabled={screen !== 'ready' || startingRecording}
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
              onClick={stopRecording}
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
              disabled={startingRecording}
              onClick={startRecording}
            >
              <span className="mic-icon" aria-hidden="true" />
            </button>
            <p className="speaking-prompt" role="status">
              {startingRecording ? 'Activando micrófono…' : 'Toca para hablar'}
            </p>
            {recordingError && <p className="recording-error" role="alert">{recordingError}</p>}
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
            <div className="original-recording">
              <p id="original-recording-label">Grabación original</p>
              <audio ref={playbackRef} controls aria-labelledby="original-recording-label" />
            </div>
            <button
              type="button"
              className="reply-button"
              onClick={() => {
                setAudioClip(null);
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
