import Review from "../models/review.js";
import Listing from "../models/listing.js";
import User from "../models/user.js";

export const renderSignupForm = (req, res) => {
    res.render("users/signup.ejs");
};

export const signup = async (req, res, next) => {
    try {
        let { username, email, password } = req.body;
        const newUser = new User({ email, username });
        const registeredUser = await User.register(newUser, password);
        req.login(registeredUser, (err) => {
            if (err) {
                return next(err);
            }
            req.flash("success", "Welcome to StayEase");
            res.redirect("/listings");
        });
    }
    catch (e) {
        req.flash("error", e.message);
        res.redirect("/signup");
    }
};

export const renderLoginForm = (req, res) => {
    res.render("users/login.ejs");
};

export const login = async (req, res) => {
    req.flash("success", "Welcome back to StayEase! You are logged in!");
    let redirectUrl = res.locals.redirectUrl || "/listings";
    res.redirect(redirectUrl);
};

export const logout = (req, res, next) => {
    req.logOut((err) => {
        if (err) {
            return next(err);
        }
        req.flash("success", "You are logged Out!");
        res.redirect("/listings");
    });
};