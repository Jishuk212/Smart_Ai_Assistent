
// SIGNUP
const User = require("../models/User");
const bcrypt = require("bcrypt");

exports.signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // 🔴 Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.render("signup", { error: "User already exists" });
    }

    // 🔐 Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 💾 Save user
    await User.create({
      name,
      email,
      password: hashedPassword
    });

    console.log("✅ User saved:", email);

    res.redirect("/login");

  } catch (err) {
    console.error(err);
    res.render("signup", { error: "Something went wrong" });
  }
};

// LOGIN
exports.login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    return res.render("login", { error: "User not found" });
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    return res.render("login", { error: "Incorrect password" });
  }

  req.session.user = user;
  res.redirect("/");
};

// LOGOUT
exports.logout = (req, res) => {
  req.session.destroy();
  res.redirect("/login");
};