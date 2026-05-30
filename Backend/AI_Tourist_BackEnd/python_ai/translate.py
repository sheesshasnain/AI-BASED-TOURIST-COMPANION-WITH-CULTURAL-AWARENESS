import json
import os
import sys

from transformers import MarianMTModel, MarianTokenizer

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))

language_map = {
    "es": "Helsinki-NLP/opus-mt-en-es",
    "fr": "Helsinki-NLP/opus-mt-en-fr",
    "de": "Helsinki-NLP/opus-mt-en-de",
    "it": "Helsinki-NLP/opus-mt-en-it",
    "pt": "Helsinki-NLP/opus-mt-en-pt",
    "ru": "Helsinki-NLP/opus-mt-en-ru",
    "zh": "Helsinki-NLP/opus-mt-en-zh",
    "ja": "Helsinki-NLP/opus-mt-en-ja",
}

_model_cache = {}
_tokenizer_cache = {}


def load_model_for_language(target_language):
    model_name = language_map.get(target_language.lower(), "Helsinki-NLP/opus-mt-en-es")
    if model_name in _model_cache and model_name in _tokenizer_cache:
        return _tokenizer_cache[model_name], _model_cache[model_name]

    tokenizer = MarianTokenizer.from_pretrained(model_name)
    model = MarianMTModel.from_pretrained(model_name)
    _tokenizer_cache[model_name] = tokenizer
    _model_cache[model_name] = model
    return tokenizer, model


def translate_text(text, target_language):
    tokenizer, model = load_model_for_language(target_language)
    inputs = tokenizer([text], return_tensors="pt", padding=True)
    translated = model.generate(**inputs, max_length=512)
    translated_text = tokenizer.batch_decode(translated, skip_special_tokens=True)[0]
    return translated_text.strip()


if __name__ == "__main__":
    payload = json.loads(sys.argv[1]) if len(sys.argv) > 1 else {}
    text = payload.get("text", "")
    target_language = payload.get("target_language", "es")
    if not text:
        print(json.dumps({"translation": ""}))
        sys.exit(0)

    translation = translate_text(text, target_language)
    print(json.dumps({"translation": translation}))
