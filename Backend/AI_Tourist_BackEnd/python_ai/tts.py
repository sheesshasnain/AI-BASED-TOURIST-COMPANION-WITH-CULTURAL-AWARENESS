import json
import os
import sys

from gtts import gTTS

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
OUTPUT_DIR = os.path.join(SCRIPT_DIR, "output")
if not os.path.exists(OUTPUT_DIR):
    os.makedirs(OUTPUT_DIR, exist_ok=True)


def generate_tts(text, filename):
    if not filename.endswith(".mp3"):
        filename = f"{filename}.mp3"
    output_path = os.path.join(OUTPUT_DIR, filename)
    tts = gTTS(text=text, lang="en")
    tts.save(output_path)
    return output_path


if __name__ == "__main__":
    payload = json.loads(sys.argv[1]) if len(sys.argv) > 1 else {}
    text = payload.get("text", "")
    filename = payload.get("filename", f"tts-{int(os.times()[4])}.mp3")
    if not text:
        print(json.dumps({"audio_path": ""}))
        sys.exit(0)

    output_path = generate_tts(text, filename)
    print(json.dumps({"audio_path": output_path}))
