const OpenAI = require("openai");
const { marked } = require("marked");

const openai = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
});

// Common system prompt
const systemPrompt = `
You are an expert teacher.

Rules:
- Use clear headings (##)
- Use bullet points
- Keep explanations simple
- Add examples if needed
- Make content easy to read for students
`;


// 💬 CHAT WITH MEMORY
exports.askAI = async (req, res) => {
  try {
    const userId = req.session?.user?._id;

    if (!userId) {
      return res.json({ data: "⚠️ Please login first" });
    }

    const messages = req.body.messages || [];

    // Inject system prompt at start
    const finalMessages = [
      { role: "system", content: systemPrompt },
      ...messages
    ];

    const response = await openai.chat.completions.create({
      model: "openai/gpt-3.5-turbo",
      messages: finalMessages
    });

    const raw = response.choices[0].message.content;
    res.json({ data: marked(raw) });

  } catch (err) {
    console.error("CHAT ERROR:", err.message);
    res.json({ data: "⚠️ AI error. Try again." });
  }
};


// 📚 NOTES
exports.notes = async (req, res) => {
  try {
    const { topic } = req.body;

    const response = await openai.chat.completions.create({
      model: "openai/gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: systemPrompt + "\nGenerate short notes."
        },
        { role: "user", content: topic }
      ]
    });

    const raw = response.choices[0].message.content;
    res.json({ data: marked(raw) });

  } catch (err) {
    console.error("NOTES ERROR:", err.message);
    res.json({ data: "⚠️ Notes unavailable." });
  }
};


// 📝 QUIZ (IMPORTANT FIX)
exports.quiz = async (req, res) => {
  try {
    const { topic } = req.body;

    const response = await openai.chat.completions.create({
      model: "openai/gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: `
          Generate 10 MCQs in STRICT JSON format only.

          Rules:
          - No explanation
          - No text outside JSON
          - Format must be valid JSON

          Example:
          [
            {
              "question": "What is Java?",
              "options": ["Language", "OS", "Browser", "Database"],
              "answer": "Language"
            }
          ]
          `
        },
        { role: "user", content: topic }
      ]
    });

    const raw = response.choices[0].message.content;

    let quizData;
    try {
      quizData = JSON.parse(raw);
    } catch (parseErr) {
      console.error("JSON PARSE ERROR:", raw);

      return res.json({
        quiz: [
          {
            question: "Demo Question (AI failed)",
            options: ["A", "B", "C", "D"],
            answer: "A"
          }
        ]
      });
    }

    res.json({ quiz: quizData });

  } catch (err) {
    console.error("QUIZ ERROR:", err.message);
    res.json({
      quiz: [
        {
          question: "Fallback Question",
          options: ["A", "B", "C", "D"],
          answer: "A"
        }
      ]
    });
  }
};


// 🎯 RECOMMENDATION
exports.recommend = async (req, res) => {
  try {
    const { interest } = req.body;

    const response = await openai.chat.completions.create({
      model: "openai/gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: systemPrompt + `
          Create a roadmap with:
          1. Skills to learn
          2. Projects to build
          3. Free resources
          4. Timeline
          `
        },
        { role: "user", content: interest }
      ]
    });

    const raw = response.choices[0].message.content;
    res.json({ data: marked(raw) });

  } catch (err) {
    console.error("RECOMMEND ERROR:", err.message);
    res.json({ data: "⚠️ Recommendation unavailable." });
  }
};

const Chat = require("../models/Chat");

exports.askAI = async (req, res) => {
  try {
    const messages = req.body.messages;
    const userId = req.session.user._id;

    const response = await openai.chat.completions.create({
      model: "openai/gpt-3.5-turbo",
      messages: messages
    });

    const aiReply = response.choices[0].message.content;

    // 💾 SAVE CHAT
    let chat = await Chat.findOne({ userId });

    if (!chat) {
      chat = new Chat({
        userId,
        messages: []
      });
    }

    chat.messages.push(...messages.slice(-1)); // user msg
    chat.messages.push({ role: "assistant", content: aiReply });

    await chat.save();

    res.json({ data: aiReply });

  } catch (err) {
    console.error(err);
    res.json({ data: "⚠️ AI error" });
  }
};