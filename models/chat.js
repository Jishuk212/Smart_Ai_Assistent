const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  messages: [
    {
      role: String,   // "user" or "assistant"
      content: String
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model("Chat", chatSchema);