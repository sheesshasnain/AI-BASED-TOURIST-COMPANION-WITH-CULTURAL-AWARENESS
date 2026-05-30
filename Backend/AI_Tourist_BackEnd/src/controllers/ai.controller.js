const Joi = require("joi");
const path = require("path");
const aiService = require("../services/ai.service");
const db = require("../config/db");

const summarizeSchema = Joi.object({
  text: Joi.string().min(10).required(),
});

const translateSchema = Joi.object({
  text: Joi.string().min(1).required(),
  targetLanguage: Joi.string().min(2).required(),
});

const ttsSchema = Joi.object({
  text: Joi.string().min(4).required(),
  voice: Joi.string().optional(),
});

exports.recognize = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: "Image upload is required." });

    const imagePath = path.join(req.file.destination, req.file.filename);
    const prediction = await aiService.predictLandmark(imagePath);

    if (!prediction || prediction.prediction === "unknown") {
      return res.json({ prediction, landmark: null, message: "Landmark could not be recognized." });
    }

    const landmark = await db.Landmark.findOne({ where: { name: prediction.prediction } });
    if (!landmark) {
      return res.json({ prediction, landmark: null, message: "Landmark recognized, but no details are available in the database." });
    }

    await db.History.create({ user_id: req.user.id, landmark_id: landmark.id });

    res.json({
      prediction,
      landmark,
    });
  } catch (err) {
    next(err);
  }
};

exports.summarize = async (req, res, next) => {
  try {
    const { error, value } = summarizeSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });

    const summary = await aiService.summarizeText(value.text);
    res.json({ summary });
  } catch (err) {
    next(err);
  }
};

exports.translate = async (req, res, next) => {
  try {
    const { error, value } = translateSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });

    const translation = await aiService.translateText(value.text, value.targetLanguage);
    res.json({ translation });
  } catch (err) {
    next(err);
  }
};

exports.tts = async (req, res, next) => {
  try {
    const { error, value } = ttsSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });

    const fileName = `tour-guide-${Date.now()}.mp3`;
    const outputPath = await aiService.generateTts(value.text, fileName);
    const relativePath = `/audio/${fileName}`;
    res.json({ audioUrl: relativePath, outputPath });
  } catch (err) {
    next(err);
  }
};
