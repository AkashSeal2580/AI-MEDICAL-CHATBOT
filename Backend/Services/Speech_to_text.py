import os
from dotenv import load_dotenv
from groq import Groq

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

if not GROQ_API_KEY:
    raise ValueError("GROQ_API_KEY is missing. " 
                     "Please configure your .env file.")

client = Groq(api_key=GROQ_API_KEY)


def transcribe_audio(audio_path: str) -> str:

    try:

        with open(audio_path, "rb") as audio_file:

            transcription = client.audio.transcriptions.create(
                file=audio_file, model="whisper-large-v3-turbo",
                response_format="text"
            )

        return transcription.strip()

    except Exception as e:

        print("Speech-to-text error:", e)

        return ""
