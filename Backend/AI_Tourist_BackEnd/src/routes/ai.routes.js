const express = require("express");
const router = express.Router();
const aiController = require("../controllers/ai.controller");
const authMiddleware = require("../middleware/auth.middleware");
const upload = require("../middleware/upload.middleware");

router.use(authMiddleware);
router.post("/recognize", upload.single("image"), aiController.recognize);
router.post("/summarize", aiController.summarize);
router.post("/translate", aiController.translate);
router.post("/tts", aiController.tts);

module.exports = router;
