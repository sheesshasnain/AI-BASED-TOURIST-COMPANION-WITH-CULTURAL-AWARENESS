const Joi = require("joi");
const db = require("../config/db");

const historySchema = Joi.object({
  landmarkId: Joi.number().integer().required(),
});

exports.createHistory = async (req, res, next) => {
  try {
    const { error, value } = historySchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });

    const landmark = await db.Landmark.findByPk(value.landmarkId);
    if (!landmark) return res.status(404).json({ error: "Landmark not found." });

    const history = await db.History.create({
      user_id: req.user.id,
      landmark_id: landmark.id,
    });

    res.status(201).json({ message: "History record created.", history });
  } catch (err) {
    next(err);
  }
};

exports.getHistoryByUser = async (req, res, next) => {
  try {
    const userId = parseInt(req.params.userId, 10);
    if (req.user.id !== userId) return res.status(403).json({ error: "Unauthorized access to history." });

    const history = await db.History.findAll({
      where: { user_id: userId },
      include: [
        {
          model: db.Landmark,
          attributes: ["id", "name", "description", "image_path", "latitude", "longitude"],
        },
      ],
      order: [["timestamp", "DESC"]],
    });

    res.json({ history });
  } catch (err) {
    next(err);
  }
};
