import Listing from "../models/listing.js";
import Booking from "../models/booking.js";
import QRCode from "qrcode";

export const renderCheckout = async (req, res) => {
  const { id } = req.params;
  const { startDate, endDate } = req.query;

  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Listing not found!");
    return res.redirect("/listings");
  }

  if (!listing.isAvailable) {
    req.flash("error", "This listing is currently unavailable for booking.");
    return res.redirect(`/listings/${id}`);
  }

  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end - start);
  const nights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  const basePrice = listing.price * nights;
  const gst = basePrice * 0.18;
  const totalPrice = basePrice + gst;

  res.render("bookings/checkout.ejs", {
    listing,
    startDate,
    endDate,
    nights,
    basePrice,
    gst,
    totalPrice
  });
};

export const processBooking = async (req, res) => {
  const { id } = req.params;
  const { startDate, endDate, totalPrice } = req.body;

  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Listing not found!");
    return res.redirect("/listings");
  }

  const start = new Date(startDate);
  const end = new Date(endDate);

  // Check for date overlap with existing confirmed bookings
  const overlap = await Booking.findOne({
    listing: id,
    status: "confirmed",
    startDate: { $lt: end },
    endDate: { $gt: start }
  });

  if (overlap) {
    req.flash("error", "Sorry! These dates are already booked. Please choose different dates.");
    return res.redirect(`/listings/${id}`);
  }

  const diffTime = Math.abs(end - start);
  const nights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  // Generate a mock payment ID
  const paymentId = "TXN_" + Math.random().toString(36).substr(2, 9).toUpperCase();

  const newBooking = new Booking({
    listing: id,
    guest: req.user._id,
    startDate: start,
    endDate: end,
    nights,
    totalPrice: parseFloat(totalPrice),
    paymentId,
    paymentStatus: "paid",
    status: "confirmed"
  });

  await newBooking.save();

  req.flash("success", "Booking confirmed! Your stay is all set.");
  res.redirect(`/listings/${id}/bookings/receipt/${newBooking._id}`);
};

export const renderReceipt = async (req, res) => {
  const { bookingId } = req.params;
  const booking = await Booking.findById(bookingId).populate("listing").populate("guest");

  if (!booking) {
    req.flash("error", "Booking not found!");
    return res.redirect("/listings");
  }

  // Generate QR code encoding key booking info
  const qrData = JSON.stringify({
    bookingId: booking._id.toString(),
    guest: booking.guest.username,
    listing: booking.listing.title,
    checkIn: booking.startDate.toISOString().split('T')[0],
    checkOut: booking.endDate.toISOString().split('T')[0],
    txn: booking.paymentId
  });
  const qrCodeDataUrl = await QRCode.toDataURL(qrData, { width: 180, margin: 1 });

  res.render("bookings/receipt.ejs", { booking, qrCodeDataUrl });
};

export const cancelBooking = async (req, res) => {
  const { id, bookingId } = req.params;

  const booking = await Booking.findById(bookingId).populate("listing");
  if (!booking) {
    req.flash("error", "Booking not found!");
    return res.redirect("/profile");
  }

  // Only guest who owns the booking can cancel
  if (!booking.guest.equals(req.user._id)) {
    req.flash("error", "Unauthorized action.");
    return res.redirect("/profile");
  }

  if (booking.status === "cancelled") {
    req.flash("error", "This booking is already cancelled.");
    return res.redirect("/profile");
  }

  booking.status = "cancelled";
  booking.cancelledAt = new Date();
  await booking.save();

  req.flash("success", "Your booking has been cancelled successfully.");
  res.redirect("/profile");
};
