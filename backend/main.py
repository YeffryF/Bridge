import os
from pathlib import PurePath

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from groq import APIError, AsyncGroq

from .translation import translate_text

app = FastAPI(title="Bridge API")

MAX_AUDIO_BYTES = 25_000_000
AUDIO_EXTENSIONS = {
    "audio/flac": "flac",
    "audio/mp4": "m4a",
    "audio/mpeg": "mp3",
    "audio/ogg": "ogg",
    "audio/wav": "wav",
    "audio/webm": "webm",
    "audio/x-m4a": "m4a",
    "audio/x-wav": "wav",
    "video/mp4": "mp4",
    "video/webm": "webm",
}
SUPPORTED_EXTENSIONS = {"flac", "mp3", "mp4", "mpeg", "mpga", "m4a", "ogg", "wav", "webm"}


@app.get("/health")
def health():
    return {"status": "ok"}


async def transcribe_audio(audio_bytes, filename, source_language):
    async with AsyncGroq(timeout=20, max_retries=0) as client:
        result = await client.audio.transcriptions.create(
            file=(filename, audio_bytes),
            model="whisper-large-v3-turbo",
            language=source_language,
        )

    return result.text.strip()


@app.post("/api/translate-speech")
async def upload_audio(
    audio: UploadFile = File(...),
    source_language: str = Form(...),
):
    if source_language not in ("en", "es"):
        raise HTTPException(400, "Source language must be en or es.")

    audio_bytes = await audio.read(MAX_AUDIO_BYTES + 1)
    if not audio_bytes:
        raise HTTPException(400, "Audio file is empty.")
    if len(audio_bytes) > MAX_AUDIO_BYTES:
        raise HTTPException(413, "Audio file must be 25 MB or smaller.")

    media_type = (audio.content_type or "").split(";", 1)[0].strip().lower()
    extension = AUDIO_EXTENSIONS.get(media_type) or PurePath(audio.filename or "").suffix[1:].lower()
    if extension not in SUPPORTED_EXTENSIONS:
        raise HTTPException(415, "Unsupported audio format.")

    if not os.environ.get("GROQ_API_KEY"):
        raise HTTPException(503, "Speech transcription is not configured.")

    try:
        transcription = await transcribe_audio(audio_bytes, f"recording.{extension}", source_language)
    except APIError as error:
        raise HTTPException(502, "Speech transcription failed. Try again.") from error

    if not transcription:
        raise HTTPException(422, "No speech was transcribed. Try recording again.")

    target_language = "es" if source_language == "en" else "en"
    try:
        translation = await translate_text(transcription, target_language)
    except (APIError, ValueError) as error:
        raise HTTPException(502, "Translation failed. Try again.") from error

    return {
        "status": "received",
        "source_language": source_language,
        "transcription": transcription,
        "translation": translation,
        "target_language": target_language,
    }
