import Review from "../models/review.js";
import Listing from "../models/listing.js";
import User from "../models/user.js";
import Booking from "../models/booking.js";

export const renderSignupForm = (req, res) => {
    res.render("users/signup.ejs");
};

export const signup = async (req, res, next) => {
    try {
        let { username, email, password, role } = req.body;
        const newUser = new User({ email, username, role });
        const registeredUser = await User.register(newUser, password);
        req.login(registeredUser, (err) => {
            if (err) {
                return next(err);
            }
            req.flash("success", "Welcome to StayEase!");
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
    req.flash("success", "Welcome back to StayEase!");
    let redirectUrl = res.locals.redirectUrl || "/listings";
    res.redirect(redirectUrl);
};

export const logout = (req, res, next) => {
    req.logOut((err) => {
        if (err) {
            return next(err);
        }
        req.flash("success", "You are logged out!");
        res.redirect("/listings");
    });
};

export const showProfile = async (req, res) => {
    const user = await User.findById(req.user._id).populate("wishlist");
    let listings = [];
    let bookings = [];
    let totalEarnings = 0;
    let bookingsReceived = 0;
    let monthlyEarnings = [];

    if (user.role === "host") {
        listings = await Listing.find({ owner: user._id });
        const listingIds = listings.map(l => l._id);
        const hostBookings = await Booking.find({
            listing: { $in: listingIds },
            status: "confirmed"
        }).populate("listing").populate("guest");

        bookingsReceived = hostBookings.length;
        totalEarnings = hostBookings.reduce((sum, b) => sum + b.totalPrice, 0);

        // Compute monthly earnings for last 6 months
        const months = [];
        for (let i = 5; i >= 0; i--) {
            const d = new Date();
            d.setDate(1);
            d.setMonth(d.getMonth() - i);
            months.push({
                label: d.toLocaleString('en-IN', { month: 'short', year: '2-digit' }),
                year: d.getFullYear(),
                month: d.getMonth(),
                total: 0
            });
        }

        for (const b of hostBookings) {
            const bMonth = b.createdAt.getMonth();
            const bYear = b.createdAt.getFullYear();
            const found = months.find(m => m.month === bMonth && m.year === bYear);
            if (found) found.total += b.totalPrice;
        }

        monthlyEarnings = months.map(m => ({ label: m.label, total: Math.round(m.total) }));

    } else {
        bookings = await Booking.find({ guest: user._id }).populate("listing").sort({ createdAt: -1 });
    }

    res.render("users/profile.ejs", {
        user,
        listings,
        bookings,
        totalEarnings,
        bookingsReceived,
        monthlyEarnings
    });
};