import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './ready.css';

function releaseMicrophone(stream) {
  stream?.getTracks().forEach(track => track.stop());
}

function speakTranslation({ text, language }) {
  const synthesis = window.speechSynthesis;
  const matchingVoices = synthesis.getVoices().filter(
    voice => voice.lang.toLowerCase().split('-')[0] === language
  );
  const voice = language === 'es'
    ? matchingVoices.find(voice => voice.name === 'Paulina') ?? matchingVoices[0]
    : matchingVoices[0];

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = voice?.lang ?? language;
  if (voice) utterance.voice = voice;

  synthesis.cancel();
  synthesis.speak(utterance);
}

function App() {
  const recordingRef = useRef(null);
  const playbackRef = useRef(null);
  const [startingRecording, setStartingRecording] = useState(false);
  const [recordingError, setRecordingError] = useState('');
  const [audioClip, setAudioClip] = useState(null);
  const [translationResult, setTranslationResult] = useState(null);
  const [spokenLanguage, setSpokenLanguage] = useState('en');
  const [screen, setScreen] = useState('ready');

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
    if (screen !== 'processing' || !audioClip) return;

    const controller = new AbortController();

    async function uploadRecording() {
      const form = new FormData();
      form.append('audio', audioClip, 'recording');
      form.append('source_language', spokenLanguage);

      try {
        const response = await fetch('/api/translate-speech', {
          method: 'POST',
          body: form,
          signal: controller.signal,
        });

        if (!response.ok) throw new Error('Upload failed');

        const receipt = await response.json();
        const { status, translation, target_language } = receipt;

        if (
          status !== 'received' ||
          typeof translation !== 'string' ||
          !translation.trim() ||
          !['en', 'es'].includes(target_language)
        ) {
          throw new Error('Unexpected translation response');
        }

        if (!controller.signal.aborted) {
          setTranslationResult({ text: translation.trim(), language: target_language });
          setScreen('result');
        }
      } catch {
        if (!controller.signal.aborted) setScreen('error');
      }
    }

    uploadRecording();
    return () => controller.abort();
  }, [screen, audioClip, spokenLanguage]);

  const canPlayTranslation = 'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance === 'function';

  useEffect(() => {
    if (!canPlayTranslation || !translationResult) return;

    speakTranslation(translationResult);

    return () => window.speechSynthesis.cancel();
  }, [canPlayTranslation, translationResult]);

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

  const statusMessage = {
    ready: startingRecording ? 'Activando micrófono…' : '',
    recording: 'Grabando…',
    processing: 'Traduciendo…',
    result: 'Traducción lista.',
  }[screen] ?? '';
  const resultLanguage = translationResult?.language === 'es' ? 'español' : 'inglés';

  return (
    <main className="ready-screen">
      <h1 className="wordmark">
        <span className="brand-mark" aria-hidden="true" />
        Bridge
      </h1>

      <div className="language-options" role="group" aria-labelledby="spoken-language-label">
        <p className="language-label" id="spoken-language-label">Dirección de la traducción</p>
        <div className="language-choices">
          <button
            type="button"
            aria-label="De inglés a español"
            aria-pressed={spokenLanguage === 'en'}
            disabled={screen !== 'ready' || startingRecording}
            onClick={() => setSpokenLanguage('en')}
          >
            Inglés <span aria-hidden="true">→</span> Español
          </button>
          <button
            type="button"
            aria-label="De español a inglés"
            aria-pressed={spokenLanguage === 'es'}
            disabled={screen !== 'ready' || startingRecording}
            onClick={() => setSpokenLanguage('es')}
          >
            Español <span aria-hidden="true">→</span> Inglés
          </button>
        </div>
      </div>

      <p className="visually-hidden" role="status">{statusMessage}</p>

      <div className="speaking-area">
        {screen === 'ready' && (
          <div className="capture-panel">
            <button
              className="mic-button"
              type="button"
              aria-label="Empezar a grabar"
              disabled={startingRecording}
              onClick={startRecording}
            >
              <span className="mic-icon" aria-hidden="true" />
            </button>
            <p className="capture-title">{statusMessage || 'Toca para hablar'}</p>
            {recordingError && <p className="recording-error" role="alert">{recordingError}</p>}
          </div>
        )}

        {screen === 'recording' && (
          <div className="capture-panel">
            <button
              className="mic-button stop-button"
              type="button"
              aria-label="Detener grabación"
              onClick={stopRecording}
            >
              <span className="stop-icon" aria-hidden="true" />
            </button>
            <p className="capture-title">Detener</p>
            <p className="recording-status">{statusMessage}</p>
          </div>
        )}

        {screen === 'processing' && (
          <div className="capture-panel">
            <div className="processing-indicator" aria-hidden="true" />
            <p className="capture-title">{statusMessage}</p>
          </div>
        )}

        {screen === 'error' && (
          <div className="capture-panel error-panel">
            <p className="capture-title" role="alert">No se pudo traducir el audio.</p>
            <button
              type="button"
              className="retry-button"
              onClick={() => setScreen('processing')}
            >
              Intentar de nuevo
            </button>
          </div>
        )}

        {screen === 'result' && translationResult && (
          <div className="result-area">
            <section className="translation-result" aria-labelledby="result-language">
              <div className="translation-header">
                <h2 id="result-language">Traducción al {resultLanguage}</h2>
                {canPlayTranslation && (
                  <button
                    type="button"
                    className="listen-button"
                    aria-label="Escuchar traducción"
                    onClick={() => speakTranslation(translationResult)}
                  >
                    Escuchar
                  </button>
                )}
              </div>
              <p className="translated-text" lang={translationResult.language}>{translationResult.text}</p>
            </section>
            <button
              type="button"
              className="reply-button"
              onClick={() => {
                setAudioClip(null);
                setSpokenLanguage(translationResult.language);
                setTranslationResult(null);
                setScreen('ready');
              }}
            >
              Responder en {resultLanguage}
            </button>
            <details
              className="original-recording"
              onToggle={event => {
                if (!event.currentTarget.open) playbackRef.current?.pause();
              }}
            >
              <summary>Grabación original</summary>
              <audio ref={playbackRef} controls aria-label="Grabación original" />
            </details>
          </div>
        )}
      </div>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
