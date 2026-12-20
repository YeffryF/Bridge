# Bridge

## Run locally

Install the dependencies and start the development server from this folder.

```sh
npm ci
npm run dev
```

Open the local URL printed in the terminal. Run `npm run build` to verify the production build.

## Run the backend locally

From the repository root, use Python 3.12 to create a virtual environment and start the API.

```sh
python3.12 -m venv .venv
.venv/bin/python -m pip install -r backend/requirements.txt
.venv/bin/python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

Open http://127.0.0.1:8000/health. The response should be HTTP 200 with `{"status":"ok"}`.

### Try speech transcription

Set `GROQ_API_KEY` in the backend process's environment before starting Uvicorn.
In `/docs`, upload a short practice clip to `POST /api/translate-speech` with
`en` or `es` as its source language. The response includes `transcription`
in the language spoken. Bridge sends the clip to Groq for transcription.
