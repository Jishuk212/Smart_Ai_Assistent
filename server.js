// server.js

const express = require("express");
const Chat = require("./models/Chat");
const app = express();
require("dotenv").config();
const mongoose = require("mongoose");
const aiRoutes = require("./routes/aiRoutes");
const session = require("express-session");
const QuizAttempt = require("./models/QuizAttempt");
const User = require("./models/User");
const authRoutes = require("./routes/auth");
const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;






mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Atlas Connected"))
  .catch(err => console.log("❌ DB Error:", err));

  
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: "secret123",
  resave: false,
  saveUninitialized: true
}));

function isAuth(req, res, next) {
  if (req.session.user) {
    next();
  } else {
    res.redirect("/login");
  }
}


app.get("/leaderboard", async (req, res) => {
  try {
    const data = await QuizAttempt.aggregate([
      {
        $group: {
          _id: "$userId",
          avgScore: { $avg: { $divide: ["$score", "$total"] } },
          totalQuizzes: { $sum: 1 }
        }
      },
      {
        $sort: { avgScore: -1 }
      },
      {
        $limit: 10
      }
    ]);

    // join user info
    const leaderboard = await Promise.all(
      data.map(async (d, index) => {
        const user = await User.findById(d._id);

        return {
          rank: index + 1,
          name: user?.name || "User",
          score: (d.avgScore * 100).toFixed(1),
          quizzes: d.totalQuizzes
        };
      })
    );

    res.json(leaderboard);

  } catch (err) {
    console.error(err);
    res.json({ error: "Leaderboard error" });
  }
});




app.get("/history", async (req, res) => {
  const userId = req.session.user._id;

  const chat = await Chat.findOne({ userId });

  res.json({ messages: chat?.messages || [] });
});


app.use(express.json());
app.set("view engine", "ejs");
app.set("views", "views");
app.use(express.static("public"));




app.use(passport.initialize());
app.use(passport.session());

passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((user, done) => done(null, user));

passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: "/auth/google/callback"
},
async (accessToken, refreshToken, profile, done) => {

  // You can store user in DB here if needed
  return done(null, profile);

}));

app.post("/save-quiz", async (req, res) => {
  const { topic, score, total, answers } = req.body;

  await QuizAttempt.create({
    userId: req.session.user._id,
    topic,
    score,
    total,
    answers
  });

  res.json({ success: true });
});

app.get("/performance", async (req, res) => {
  const data = await QuizAttempt.find({
    userId: req.session.user._id
  }).sort({ createdAt: 1 });

  res.json(data);
});

app.post("/save-quiz", async (req, res) => {
  const { topic, score, total, answers } = req.body;

  await QuizAttempt.create({
    userId: req.session.user._id,
    topic,
    score,
    total,
    answers
  });

  res.json({ success: true });
});


app.get("/analysis", async (req, res) => {
  const attempts = await QuizAttempt.find({
    userId: req.session.user._id
  });

  let topicStats = {};

  attempts.forEach(a => {
    const percent = (a.score / a.total) * 100;

    if (!topicStats[a.topic]) {
      topicStats[a.topic] = [];
    }

    topicStats[a.topic].push(percent);
  });

  let result = [];

  for (let topic in topicStats) {
    const avg = topicStats[topic].reduce((a, b) => a + b, 0) / topicStats[topic].length;

    result.push({
      topic,
      avg
    });
  }

  result.sort((a, b) => a.avg - b.avg);

  res.json({
    weakest: result[0],
    strongest: result[result.length - 1]
  });
});

app.get("/improve", async (req, res) => {
  const weakTopic = req.query.topic;

  const response = await openai.chat.completions.create({
    model: "openai/gpt-3.5-turbo",
    messages: [
      {
        role: "system",
        content: "Give simple improvement plan for a student"
      },
      {
        role: "user",
        content: `How to improve in ${weakTopic}?`
      }
    ]
  });

  res.json({
    tips: response.choices[0].message.content
  });
});


app.get("/", (req, res) => {
  if (!req.session.user) return res.redirect("/login");

  res.render("index", {
    user: req.session.user
  });
});

app.get("/", (req, res, next) => {
 res.render('index.ejs');
});

// redirect to google
app.get("/auth/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

// callback
app.get("/auth/google/callback",
  passport.authenticate("google", {
    failureRedirect: "/login"
  }),
  (req, res) => {
    req.session.user = req.user; // IMPORTANT
    res.redirect("/");
  }
);

app.get("/performance", async (req, res) => {
  try {
    const data = await QuizAttempt.find({
      userId: req.session.user.name
    });

    res.json(data);

  } catch (err) {
    console.error(err);
    res.json([]);
  }
});



app.use("/", authRoutes);
app.use("/", aiRoutes);

const PORT = process.env.PORT || 8080 ;

app.listen(PORT, () => {
  console.log("Server running on http://localhost:3000");
});




