const db = require("../config/db");

exports.getAll = async (req, res, next) => {
  try {
    const landmarks = await db.Landmark.findAll({
      attributes: ["id", "name", "description", "image_path", "latitude", "longitude"],
    });
    res.json({ landmarks });
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const landmark = await db.Landmark.findByPk(id, {
      attributes: ["id", "name", "description", "image_path", "latitude", "longitude"],
    });
    if (!landmark) return res.status(404).json({ error: "Landmark not found." });
    res.json({ landmark });
  } catch (err) {
    next(err);
  }
};
