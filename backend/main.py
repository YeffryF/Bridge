from fastapi import FastAPI, File, Form, HTTPException, UploadFile

app = FastAPI(title="Bridge API")


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/api/translate-speech")
async def upload_audio(
    audio: UploadFile = File(...),
    source_language: str = Form(...),
):
    if source_language not in ("en", "es"):
        raise HTTPException(400, "Source language must be en or es.")

    first_byte = await audio.read(1)
    if not first_byte:
        raise HTTPException(400, "Audio file is empty.")

    return {"status": "received", "source_language": source_language}
