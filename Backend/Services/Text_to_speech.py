import os
from gtts import gTTS


def generate_speech(text: str, output_path: str):

    try:

        speech = gTTS(text=text, lang="en", slow=False)

        speech.save(output_path)

        return output_path

    except Exception as e:

        print("TTS error:", e)

        return None
