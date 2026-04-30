const mongoose = require("mongoose");

const quizSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  topic: String,
  score: Number,
  total: Number,
  answers: [
    {
      question: String,
      selected: String,
      correct: String,
      isCorrect: Boolean
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model("QuizAttempt", quizSchema);