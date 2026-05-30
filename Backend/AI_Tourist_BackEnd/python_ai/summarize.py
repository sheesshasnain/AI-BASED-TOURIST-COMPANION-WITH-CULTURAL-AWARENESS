import json
import os
import sys

from transformers import pipeline

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))

summary_pipeline = None


def get_summary_pipeline():
    global summary_pipeline
    if summary_pipeline is None:
        summary_pipeline = pipeline("summarization", model="t5-small", tokenizer="t5-small")
    return summary_pipeline


def summarize_text(text):
    pipeline_instance = get_summary_pipeline()
    result = pipeline_instance(text, max_length=120, min_length=30, do_sample=False)
    return result[0]["summary_text"].strip()


if __name__ == "__main__":
    payload = json.loads(sys.argv[1]) if len(sys.argv) > 1 else {}
    text = payload.get("text", "")
    if not text:
        print(json.dumps({"summary": ""}))
        sys.exit(0)
    summary = summarize_text(text)
    print(json.dumps({"summary": summary}))
