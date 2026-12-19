from fastapi import FastAPI

app = FastAPI(title="Bridge API")


@app.get("/health")
def health():
    return {"status": "ok"}
