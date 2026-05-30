import json
import os
import sys

import cv2
import numpy as np
from tensorflow.keras.applications.mobilenet import preprocess_input
from tensorflow.keras.layers import DepthwiseConv2D as KDepthwiseConv2D
from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing.image import img_to_array

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(SCRIPT_DIR, "model", "lahore_places_model.h5")
LABELS_PATH = os.path.join(SCRIPT_DIR, "labels.txt")

model = None
labels = []


class DepthwiseConv2D(KDepthwiseConv2D):
    def __init__(self, *args, **kwargs):
        kwargs.pop("groups", None)
        super().__init__(*args, **kwargs)

    def get_config(self):
        config = super().get_config()
        config.pop("groups", None)
        return config


def load_resources():
    global model, labels
    if model is None:
        if not os.path.exists(MODEL_PATH):
            raise FileNotFoundError(f"Model not found at {MODEL_PATH}")
        model = load_model(MODEL_PATH, custom_objects={"DepthwiseConv2D": DepthwiseConv2D})
    if not labels:
        if not os.path.exists(LABELS_PATH):
            raise FileNotFoundError(f"Labels file not found at {LABELS_PATH}")
        with open(LABELS_PATH, "r", encoding="utf-8") as f:
            labels[:] = [line.strip() for line in f if line.strip()]


def preprocess_image(image_path):
    image = cv2.imread(image_path)
    if image is None:
        raise ValueError("Unable to read image file.")
    image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
    image = cv2.resize(image, (224, 224))
    image = img_to_array(image)
    image = np.expand_dims(image, axis=0)
    image = preprocess_input(image)
    return image


def predict_landmark(image_path):
    load_resources()
    input_tensor = preprocess_image(image_path)
    predictions = model.predict(input_tensor, verbose=0)
    if predictions is None or len(predictions[0]) == 0:
        return {"prediction": "unknown", "confidence": 0.0}

    probabilities = predictions[0]
    best_index = int(np.argmax(probabilities))
    confidence = float(probabilities[best_index])
    prediction = labels[best_index] if best_index < len(labels) else "unknown"

    if confidence < 0.80:
        prediction = "unknown"
    return {"prediction": prediction, "confidence": round(confidence, 4)}


if __name__ == "__main__":
    payload = json.loads(sys.argv[1]) if len(sys.argv) > 1 else {}
    image_path = payload.get("image_path")
    if not image_path:
        print(json.dumps({"prediction": "unknown", "confidence": 0.0}))
        sys.exit(0)

    result = predict_landmark(image_path)
    print(json.dumps(result))
