const express = require("express");
const router = express.Router();
const auth = require("../controllers/authController");


// router.get("/login", (req, res) => {
//   res.render("login"); // login.ejs
// });

router.get("/login", (req, res) => {
  res.render("login", { error: null });
});

router.get("/signup", (req, res) => {
  res.render("signup"); // signup.ejs
});
router.post("/signup", auth.signup);
router.post("/login", auth.login);
router.get("/logout", auth.logout);

module.exports = router;