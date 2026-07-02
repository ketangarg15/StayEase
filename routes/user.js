import express from "express";
const router = express.Router();
import passport from "passport";
import wrapAsync from "../utils/wrapAsync.js";
import User from "../models/user.js";
import * as userController from "../controllers/users.js";
import { saveRedirectUrl, isLoggedIn } from "../middleware.js";

import Listing from "../models/listing.js";

// HOME ROUTE
router.get("/", wrapAsync(async (req, res) => {
  const featured = await Listing.find({ isAvailable: { $ne: false } }).limit(8).sort({ _id: -1 });
  res.render("home.ejs", { featured });
}));

// PROFILE ROUTE
router.get("/profile", isLoggedIn, wrapAsync(userController.showProfile));


// SIGNUP ROUTES
router
  .route("/signup")
  .get(userController.renderSignupForm)
  .post(wrapAsync(userController.signup));

// LOGIN ROUTES
router
  .route("/login")
  .get(userController.renderLoginForm)
  .post(
    saveRedirectUrl,
    passport.authenticate("local", {
      failureRedirect: "/login",
      failureFlash: true,
    }),
    userController.login
  );

// LOGOUT ROUTE
router.get("/logout", userController.logout);

// STATIC INFO PAGES
router.get("/help",    (req, res) => res.render("static/help.ejs"));
router.get("/contact", (req, res) => res.render("static/contact.ejs"));
router.get("/terms",   (req, res) => res.render("static/terms.ejs"));
router.get("/privacy", (req, res) => res.render("static/privacy.ejs"));

export default router;