const express = require("express");
const router = express.Router();
const userController = require("../controllers/user.controller");
const authMiddleware = require("../middleware/auth.middleware");

router.use(authMiddleware);
router.get("/profile", userController.getProfile);
router.put("/update", userController.updateProfile);

module.exports = router;
