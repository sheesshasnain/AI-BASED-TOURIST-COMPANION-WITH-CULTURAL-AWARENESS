module.exports = (req, res, next) => {
  if (
    !req.user ||
    req.user.role?.toLowerCase() !== "admin"
  ) {
    return res.status(403).json({
      error: "Admin access required."
    });
  }

  next();
};