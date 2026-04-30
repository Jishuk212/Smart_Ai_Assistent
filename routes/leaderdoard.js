// routes/leaderboard.js
const express = require("express");
const router = express.Router();
const QuizAttempt = require("../models/QuizAttempt");

router.get("/", async (req, res) => {
  try {
    const users = await QuizAttempt.aggregate([
      {
        $group: {
          _id: "$userId",
          totalScore: { $sum: "$score" },
          totalQuestions: { $sum: "$total" },
          quizzes: { $sum: 1 }
        }
      },
      {
        $project: {
          name: "$_id",
          score: {
            $multiply: [
              { $divide: ["$totalScore", "$totalQuestions"] },
              100
            ]
          },
          quizzes: 1
        }
      },
      { $sort: { score: -1 } }
    ]);

    const ranked = users.map((u, i) => ({
      rank: i + 1,
      name: u.name,
      score: u.score.toFixed(1),
      quizzes: u.quizzes
    }));

    res.json(ranked);

  } catch (err) {
    console.error(err);
    res.json([]);
  }
});

module.exports = router;