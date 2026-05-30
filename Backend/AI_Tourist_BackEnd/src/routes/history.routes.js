const express = require("express");
const router = express.Router();
const historyController = require("../controllers/history.controller");
const authMiddleware = require("../middleware/auth.middleware");

router.use(authMiddleware);
router.post("/", historyController.createHistory);
router.get("/:userId", historyController.getHistoryByUser);

module.exports = router;
