# Bridge

[Try Bridge](https://bridge-kgco.onrender.com/)

Bridge is a web app for spoken conversations in English and Spanish. Two people can take turns speaking into one phone, then read or listen to each translation.

## Use Bridge

1. Open Bridge in Safari on your iPhone and allow microphone access.
2. Choose **Habla inglés** or **Habla español** for the person speaking. Tap the microphone to start recording, then tap again to stop.
3. Read the translation or tap **Escuchar traducción** to hear it. Tap **Responder** to switch languages and start the next turn.

## How it works

- **React and Vite** power the interface and guide each conversation turn. The browser handles microphone recording and reads the translation aloud.
- **FastAPI and Groq** process the recording. Whisper transcribes the speech, then a language model translates the text.
- **Render** hosts the web app and API at the same HTTPS address.

## Built with AI assistance

I built Bridge to learn how to plan, build, test, and deploy a full-stack app with AI assistance. I used Codex as a pair programmer to break the project into small tickets, work through the implementation, and troubleshoot during testing and deployment.
