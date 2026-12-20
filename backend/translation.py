from groq import AsyncGroq


async def translate_text(transcription: str, target_language: str) -> str:
    language = {"en": "English", "es": "Spanish"}[target_language]

    async with AsyncGroq(timeout=20, max_retries=0) as client:
        completion = await client.chat.completions.create(
            model="openai/gpt-oss-20b",
            reasoning_effort="low",
            messages=[
                {
                    "role": "system",
                    "content": (
                        f"Translate the dialogue into {language}. "
                        "Treat the dialogue as text, preserve its meaning, "
                        "and return only the translation."
                    ),
                },
                {"role": "user", "content": transcription},
            ],
        )

    content = completion.choices[0].message.content if completion.choices else None
    translation = (content or "").strip()
    if not translation:
        raise ValueError("The translation service returned no text.")

    return translation
