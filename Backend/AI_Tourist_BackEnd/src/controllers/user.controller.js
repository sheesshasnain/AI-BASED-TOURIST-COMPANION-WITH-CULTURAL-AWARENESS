const Joi = require("joi");
const db = require("../config/db");

const updateSchema = Joi.object({
  name: Joi.string().min(2).optional(),
  email: Joi.string().email().optional(),
});

exports.getProfile = async (req, res, next) => {
  try {
    const user = await db.User.findByPk(req.user.id, {
      attributes: ["id", "name", "email", "is_verified", "role", "blocked", "createdAt"],
    });
    if (!user) return res.status(404).json({ error: "User not found." });
    res.json({ user });
  } catch (err) {
    next(err);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { error, value } = updateSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });

    const user = await db.User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found." });

    if (value.email && value.email !== user.email) {
      const existing = await db.User.findOne({ where: { email: value.email } });
      if (existing) return res.status(409).json({ error: "Email already in use." });
    }

    await user.update(value);
    res.json({ message: "Profile updated successfully.", user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    next(err);
  }
};
