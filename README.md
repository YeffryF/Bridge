# Bridge

[Try Bridge](https://bridge-kgco.onrender.com/)

Bridge is a web app for spoken conversations in English and Spanish. Two people can take turns speaking into one phone, then read or listen to each translation.

## Why I built Bridge

I built Bridge for a family member who speaks Spanish and sometimes needs to speak with people who only speak English. I wanted both people to be able to take turns on one phone and hear what the other person said in their own language.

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

### What I learned

1. **Keep tickets small.** Breaking recording, translation, and playback into separate tasks made each change easier to understand and test.
2. **Review the approach before applying the code.** Asking Codex to show and explain its changes helped me understand the code and make my own decisions.
3. **Test on the device and browser people will use.** Automated checks verified the playback language. Listening in different browsers helped me catch pronunciation problems the tests missed.

## Challenges

- **Recording on iPhone.** Browser speech recognition struggled to detect Spanish on the phone. I switched to recording the audio in the browser and sending it to Whisper for transcription.
- **Testing away from my Mac.** My iPhone needed a reachable HTTPS address for microphone access. I used a temporary Cloudflare tunnel to test the app on my phone before deploying to Render.

## Future improvements

- **Understand usage.** Track total visits and completed translations to guide engineering decisions. Consider sign-in if users need account features.
- **Support more languages.** Expand beyond English and Spanish and test recording, translation, and playback for each new language.
- **Refine the mobile design.** Make recording and translation controls easier to scan on small screens.
- **Improve accessibility.** Check keyboard navigation, screen reader announcements, and color contrast.
