import os
import uuid
import shutil
import json

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from pydantic import BaseModel, Field
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

from Services.Speech_to_text import transcribe_audio
from Services.Medical_ai import get_medical_response, analyze_image
from Services.Text_to_speech import generate_speech
from Services.Prompt_Guard import PROMPT_GUARD_MODEL

# Machine Learning
from ML.predict import predict_example

# ============================================================
# MEDAI APPLICATION
# ============================================================

app = FastAPI(
    title="MedAI Hybrid AI API",
    version="3.3.0",
    description="Medical AI chatbot with Voice, Image Analysis and ML Demo.",
)


# ============================================================
# CORS CONFIGURATION
# ============================================================

# Optional Render environment variable:
# CORS_ALLOWED_ORIGINS
#
# Example:
# http://localhost:5173,https://medai-hybrid-ai.vercel.app

default_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://medai-hybrid-ai.vercel.app",
]

env_origins = os.getenv("CORS_ALLOWED_ORIGINS", "")

allowed_origins = default_origins + [
    origin.strip() for origin in env_origins.split(",") if origin.strip()
]

# Remove duplicate origins
allowed_origins = list(set(allowed_origins))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
    max_age=3600,
)


# ============================================================
# DIRECTORY CONFIGURATION
# ============================================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

AUDIO_DIR = os.path.join(BASE_DIR, "audio")

os.makedirs(AUDIO_DIR, exist_ok=True)

MAX_IMAGE_SIZE = 30 * 1024 * 1024

ALLOWED_IMAGE_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp",
}


# ============================================================
# HOME / HEALTH CHECK
# ============================================================


@app.get("/")
def home():
    return {
        "status": "online",
        "service": "MedAI Hybrid AI",
        "version": "3.3.0",
        "message": "MedAI API is running.",
        "ml_module": "enabled",
        "prompt_guard": "configured",
    }


@app.get("/health")
@app.get("/api/health")
def health_check():
    return {
        "success": True,
        "status": "healthy",
        "service": "MedAI FastAPI Backend",
    }


# ============================================================
# SECURITY STATUS
# ============================================================


@app.get("/api/security/status")
def security_status():
    return {
        "success": True,
        "security_module": "Prompt Guard",
        "provider": "Groq",
        "model": PROMPT_GUARD_MODEL,
        "status": "configured",
        "protection": {
            "text_chat": True,
            "voice_transcription": True,
            "image_analysis": False,
        },
        "notice": (
            "Prompt Guard checks text input for potential prompt "
            "injection. It does not guarantee complete protection."
        ),
    }


# ============================================================
# VOICE ASSISTANT
# ============================================================


@app.post("/api/voice-assistant")
async def voice_assistant(
    audio: UploadFile = File(...),
    history: str = Form("[]"),
):
    input_path = None

    try:
        if not audio.filename:
            raise HTTPException(
                status_code=400,
                detail="No audio file received.",
            )

        file_id = str(uuid.uuid4())

        extension = os.path.splitext(audio.filename)[1] or ".webm"

        input_filename = f"{file_id}{extension}"

        input_path = os.path.join(AUDIO_DIR, input_filename)

        with open(input_path, "wb") as buffer:
            shutil.copyfileobj(audio.file, buffer)

        print("Audio received:", input_path)

        # Speech to text
        transcript = transcribe_audio(input_path)

        print("Transcript:", transcript)

        if not transcript:
            return {
                "success": False,
                "error": "Could not understand audio.",
            }

        # Validate conversation history
        try:
            chat_history = json.loads(history)

            if not isinstance(chat_history, list):
                raise ValueError("History must be a list.")

        except (json.JSONDecodeError, ValueError):
            raise HTTPException(
                status_code=400,
                detail="Invalid conversation history.",
            )

        # Medical AI + Prompt Guard
        ai_response = get_medical_response(
            transcript,
            chat_history,
        )

        # Text to speech
        output_filename = f"{file_id}_response.mp3"

        output_path = os.path.join(AUDIO_DIR, output_filename)

        generate_speech(ai_response, output_path)

        if not os.path.exists(output_path):
            return {
                "success": True,
                "transcript": transcript,
                "response": ai_response,
                "audio_url": None,
            }

        return {
            "success": True,
            "transcript": transcript,
            "response": ai_response,
            "audio_url": f"/api/audio/{output_filename}",
        }

    except HTTPException:
        raise

    except Exception as error:
        print("VOICE ASSISTANT ERROR:", str(error))

        raise HTTPException(
            status_code=500,
            detail="Voice assistant service failed.",
        )

    finally:
        if input_path and os.path.exists(input_path):
            os.remove(input_path)

        await audio.close()


# ============================================================
# SERVE GENERATED AUDIO
# ============================================================


@app.get("/api/audio/{filename}")
def get_audio(filename: str):
    safe_filename = os.path.basename(filename)

    file_path = os.path.join(AUDIO_DIR, safe_filename)

    if not os.path.exists(file_path):
        raise HTTPException(
            status_code=404,
            detail="Audio file not found.",
        )

    return FileResponse(
        file_path,
        media_type="audio/mpeg",
    )


# ============================================================
# MEDICAL AI CHAT
# ============================================================


class ChatRequest(BaseModel):
    message: str

    history: list[dict] = Field(default_factory=list)


@app.post("/api/chat")
def chat(req: ChatRequest):
    try:
        if not req.message.strip():
            raise HTTPException(
                status_code=400,
                detail="Message cannot be empty.",
            )

        response = get_medical_response(
            req.message,
            req.history,
        )

        return {
            "success": True,
            "reply": response,
        }

    except HTTPException:
        raise

    except Exception as error:
        print("CHAT ERROR:", str(error))

        raise HTTPException(
            status_code=502,
            detail="AI service failed.",
        )


# ============================================================
# MEDICAL IMAGE ANALYSIS
# ============================================================


@app.post("/api/analyze-image")
async def analyze(
    image: UploadFile = File(None),
    file: UploadFile = File(None),
    photo: UploadFile = File(None),
):
    uploaded_image = image or file or photo

    if uploaded_image is None:
        raise HTTPException(
            status_code=400,
            detail="No image received. Upload using image, file or photo field.",
        )

    try:
        if not uploaded_image.filename:
            raise HTTPException(
                status_code=400,
                detail="Invalid image filename.",
            )

        if uploaded_image.content_type not in ALLOWED_IMAGE_TYPES:
            raise HTTPException(
                status_code=400,
                detail="Use a JPG, PNG or WEBP image.",
            )

        data = await uploaded_image.read()

        if not data:
            raise HTTPException(
                status_code=400,
                detail="Image file is empty.",
            )

        if len(data) > MAX_IMAGE_SIZE:
            raise HTTPException(
                status_code=400,
                detail="Image must be 30 MB or smaller.",
            )

        print(
            "IMAGE RECEIVED:",
            uploaded_image.filename,
            uploaded_image.content_type,
            len(data),
            "bytes",
        )

        result = analyze_image(
            data,
            uploaded_image.content_type,
        )

        return {
            "success": True,
            "result": result,
            "notice": (
                "AI image analysis is for educational information only. "
                "It is not a medical diagnosis."
            ),
        }

    except HTTPException:
        raise

    except Exception as error:
        print("IMAGE ANALYSIS ERROR:", str(error))

        raise HTTPException(
            status_code=502,
            detail="Image analysis failed.",
        )

    finally:
        await uploaded_image.close()


# ============================================================
# MACHINE LEARNING MODULE
# ============================================================


class MLPredictionRequest(BaseModel):
    fever: int
    cough: int
    headache: int
    fatigue: int


@app.post("/api/ml/predict")
def ml_predict(req: MLPredictionRequest):
    values = [
        req.fever,
        req.cough,
        req.headache,
        req.fatigue,
    ]

    if any(value not in (0, 1) for value in values):
        raise HTTPException(
            status_code=400,
            detail="Each symptom value must be 0 or 1.",
        )

    try:
        result = predict_example(
            req.fever,
            req.cough,
            req.headache,
            req.fatigue,
        )

        return result

    except Exception as error:
        print("ML PREDICTION ERROR:", str(error))

        raise HTTPException(
            status_code=500,
            detail="ML prediction service failed.",
        )


# ============================================================
# MACHINE LEARNING STATUS
# ============================================================


@app.get("/api/ml/status")
def ml_status():
    return {
        "success": True,
        "module": "Machine Learning",
        "status": "enabled",
        "model": "Random Forest",
        "dataset": "Synthetic demonstration dataset",
        "medical_use": False,
        "notice": (
            "Synthetic demonstration only. "
            "Not for diagnosis or medical decision-making."
        ),
    }
