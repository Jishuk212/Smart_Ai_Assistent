const express = require("express");
const router = express.Router();
const ai = require("../controllers/aiController");

router.post("/ask", ai.askAI);
router.post("/notes", ai.notes);
router.post("/quiz", ai.quiz);
router.post("/recommend", ai.recommend);

module.exports = router;