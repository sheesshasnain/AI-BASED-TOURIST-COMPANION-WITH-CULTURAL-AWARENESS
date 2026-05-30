import json
import os
import sys

# Suppress noisy TensorFlow logs before any TF import happens in child modules.
os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "2")
os.environ.setdefault("TF_ENABLE_ONEDNN_OPTS", "0")


def write_response(response):
    print(json.dumps(response), flush=True)


def write_fatal_error(message):
    write_response({"requestId": None, "error": message})


def run_predict(image_path):
    try:
        from predict import predict_landmark
    except Exception as err:
        raise RuntimeError(f"Predict module error: {err}")
    return predict_landmark(image_path)


def run_summarize(text):
    try:
        from summarize import summarize_text
    except Exception as err:
        raise RuntimeError(f"Summarize module error: {err}")
    return summarize_text(text)


def run_translate(text, target_language):
    try:
        from translate import translate_text
    except Exception as err:
        raise RuntimeError(f"Translate module error: {err}")
    return translate_text(text, target_language)


def run_tts(text, filename):
    try:
        from tts import generate_tts
    except Exception as err:
        raise RuntimeError(f"TTS module error: {err}")
    return generate_tts(text, filename)


def warmup_summary_pipeline():
    try:
        from summarize import get_summary_pipeline
        get_summary_pipeline()
    except Exception:
        pass


def handle_request(message):
    request_id = message.get("requestId")
    command = message.get("command")
    payload = message.get("payload") or {}

    if command == "predict":
        image_path = payload.get("image_path")
        if not image_path:
            return {"requestId": request_id, "error": "image_path is required"}
        result = run_predict(image_path)
        return {"requestId": request_id, **result}

    if command == "summarize":
        text = payload.get("text", "")
        if not text:
            return {"requestId": request_id, "error": "text is required"}
        return {"requestId": request_id, "summary": run_summarize(text)}

    if command == "translate":
        text = payload.get("text", "")
        target_language = payload.get("target_language", "es")
        if not text:
            return {"requestId": request_id, "error": "text is required"}
        return {"requestId": request_id, "translation": run_translate(text, target_language)}

    if command == "tts":
        text = payload.get("text", "")
        filename = payload.get("filename", "tts.mp3")
        if not text:
            return {"requestId": request_id, "error": "text is required"}
        return {"requestId": request_id, "audio_path": run_tts(text, filename)}

    return {"requestId": request_id, "error": f"Unknown command: {command}"}


def main():
    try:
        from predict import load_resources

        load_resources()
    except Exception as err:
        write_fatal_error(f"AI server startup failed: {err}")
        sys.exit(1)

    warmup_summary_pipeline()

    for raw_line in sys.stdin:
        line = raw_line.strip()
        if not line:
            continue

        try:
            message = json.loads(line)
        except json.JSONDecodeError:
            write_response({"requestId": None, "error": "Invalid JSON request"})
            continue

        try:
            response = handle_request(message)
        except Exception as err:
            response = {"requestId": message.get("requestId"), "error": str(err)}

        write_response(response)


if __name__ == "__main__":
    main()
