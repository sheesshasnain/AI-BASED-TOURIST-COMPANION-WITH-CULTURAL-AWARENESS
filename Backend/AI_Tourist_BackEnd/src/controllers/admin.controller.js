const db = require("../config/db");

exports.listUsers = async (req, res, next) => {
  try {
    const users = await db.User.findAll({
      attributes: ["id", "name", "email", "role", "is_verified", "blocked", "createdAt"],
      order: [["createdAt", "DESC"]],
    });
    res.json({ users });
  } catch (err) {
    next(err);
  }
};

exports.blockUser = async (req, res, next) => {
  try {
    const userId = parseInt(req.params.id, 10);
    if (req.user.id === userId) {
      return res.status(400).json({ error: "Admin cannot block themselves." });
    }
    const user = await db.User.findByPk(userId);
    if (!user) return res.status(404).json({ error: "User not found." });

    user.blocked = true;
    await user.save();
    res.json({ message: "User blocked successfully.", user: { id: user.id, blocked: user.blocked } });
  } catch (err) {
    next(err);
  }
};

exports.unblockUser = async (req, res, next) => {
  try {
    const userId = parseInt(req.params.id, 10);
    const user = await db.User.findByPk(userId);
    if (!user) return res.status(404).json({ error: "User not found." });

    user.blocked = false;
    await user.save();
    res.json({ message: "User unblocked successfully.", user: { id: user.id, blocked: user.blocked } });
  } catch (err) {
    next(err);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const userId = parseInt(req.params.id, 10);
    if (req.user.id === userId) {
      return res.status(400).json({ error: "Admin cannot delete themselves." });
    }

    const user = await db.User.findByPk(userId);
    if (!user) return res.status(404).json({ error: "User not found." });

    await user.destroy();
    res.json({ message: "User deleted successfully." });
  } catch (err) {
    next(err);
  }
};
