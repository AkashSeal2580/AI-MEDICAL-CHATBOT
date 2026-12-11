import os
import re
import base64

from dotenv import load_dotenv
from groq import Groq

from Services.Prompt_Guard import check_prompt

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

CHAT_MODEL = os.getenv("CHAT_MODEL", "openai/gpt-oss-120b")

VISION_MODEL = os.getenv("VISION_MODEL", "qwen/qwen3.8-27b")

SYSTEM_PROMPT = """You are MedAI, a medical information assistant.

Give general, educational information in simple language.
Never give a definitive diagnosis.
Never prescribe prescription medicines.
Do not pretend to be a doctor.

Ask a short follow-up question when details such as duration
or severity are missing.

Say when to see a professional.

For possible emergencies, first tell the user to get emergency
care now.

Be concise. Use plain text without markdown."""


def _ask(model, messages):

    response = client.chat.completions.create(
        model=model,
        temperature=0.3,
        max_completion_tokens=2048,
        messages=[{"role": "system", "content": SYSTEM_PROMPT}] + messages,
    )

    text = response.choices[0].message.content or ""

    text = re.sub(r"<think>.*?</think>", "", text, flags=re.S).strip()

    if not text:
        raise RuntimeError("The model returned an empty reply.")

    return text


def get_medical_response(text, history=None):

    # Step 1: Check user input with Prompt Guard
    guard_result = check_prompt(text)

    # Step 2: Block suspicious or unverified input
    if not guard_result.get("success") or not guard_result.get("allowed"):

        if guard_result.get("label") == "malicious":
            return (
                "Your message was blocked by MedAI's security "
                "filter because it may contain unsafe instructions. "
                "Please rephrase your question."
            )

        return (
            "MedAI's prompt security service is temporarily "
            "unavailable. Please try again shortly."
        )

    # Step 3: Prepare conversation history
    past = [
        {"role": message["role"], "content": str(message["content"])}
        for message in (history or [])
        if message.get("role") in ("user", "assistant")
    ]

    # Step 4: Send verified input to the medical LLM
    return _ask(CHAT_MODEL, past[-10:] + [{"role": "user", "content": text}])


def analyze_image(data, mime):

    url = f"data:{mime};base64," f"{base64.b64encode(data).decode()}"

    return _ask(
        VISION_MODEL,
        [
            {
                "role": "user",
                "content": [
                    {
                        "type": "text",
                        "text": (
                            "Describe what is visible, list possible "
                            "explanations with uncertainty, and say "
                            "when to see a doctor. If the image is "
                            "unclear or not health related, say so."
                        ),
                    },
                    {"type": "image_url", "image_url": {"url": url}},
                ],
            }
        ],
    )
