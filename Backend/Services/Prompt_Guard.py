import os
from dotenv import load_dotenv
from groq import Groq

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

PROMPT_GUARD_MODEL = os.getenv(
    "PROMPT_GUARD_MODEL", "meta-llama/llama-prompt-guard-2-86m"
)

# Initial conservative threshold.
# We will calibrate it using test prompts.
MALICIOUS_THRESHOLD = 0.5


def check_prompt(user_text: str):

    if not isinstance(user_text, str) or not user_text.strip():
        return {
            "success": False,
            "allowed": False,
            "label": "invalid_input",
            "message": "Input cannot be empty.",
        }

    try:
        response = client.chat.completions.create(
            model=PROMPT_GUARD_MODEL,
            messages=[{"role": "user", "content": user_text[:2000]}],
            temperature=0,
            max_completion_tokens=32,
        )

        raw_score = response.choices[0].message.content.strip()

        score = float(raw_score)

        if not 0 <= score <= 1:
            raise ValueError("Invalid Prompt Guard score.")

        is_malicious = score >= MALICIOUS_THRESHOLD

        return {
            "success": True,
            "allowed": not is_malicious,
            "label": "malicious" if is_malicious else "benign",
            "score": score,
        }

    except Exception as error:

        print("Prompt Guard error:", str(error))

        return {
            "success": False,
            "allowed": False,
            "label": "service_error",
            "message": "Prompt security service is unavailable.",
        }
