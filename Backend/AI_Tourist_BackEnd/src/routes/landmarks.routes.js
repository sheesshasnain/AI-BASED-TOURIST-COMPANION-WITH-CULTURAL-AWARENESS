const express = require("express");
const router = express.Router();
const landmarkController = require("../controllers/landmark.controller");

router.get("/", landmarkController.getAll);
router.get("/:id", landmarkController.getById);

module.exports = router;
