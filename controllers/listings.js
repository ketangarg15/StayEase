import Listing from "../models/listing.js";
import Booking from "../models/booking.js";
import { config, geocoding } from '@maptiler/sdk';
config.apiKey = process.env.MAP_TOKEN;

const ITEMS_PER_PAGE = 12;

export const index = async (req, res) => {
  const { category, q, minPrice, maxPrice, sortBy, page } = req.query;
  let filter = {};

  if (category) filter.category = category;

  if (q) {
    filter.$or = [
      { title: { $regex: q, $options: "i" } },
      { location: { $regex: q, $options: "i" } },
      { country: { $regex: q, $options: "i" } },
      { category: { $regex: q, $options: "i" } }
    ];
  }

  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  let sortOptions = {};
  if (sortBy === "price_asc") sortOptions = { price: 1 };
  else if (sortBy === "price_desc") sortOptions = { price: -1 };
  else if (sortBy === "newest") sortOptions = { _id: -1 };
  else sortOptions = { _id: -1 };

  const currentPage = parseInt(page) || 1;
  const totalCount = await Listing.countDocuments(filter);
  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  const allListings = await Listing.find(filter)
    .populate("reviews")
    .sort(sortOptions)
    .skip((currentPage - 1) * ITEMS_PER_PAGE)
    .limit(ITEMS_PER_PAGE);

  // Compute avg rating for each listing
  const listingsWithRating = allListings.map(l => {
    const lObj = l.toObject({ virtuals: true });
    if (l.reviews && l.reviews.length > 0) {
      const sum = l.reviews.reduce((acc, r) => acc + (r.rating || 0), 0);
      lObj.avgRating = Math.round((sum / l.reviews.length) * 10) / 10;
    } else {
      lObj.avgRating = 0;
    }
    return lObj;
  });

  res.render("listings/index.ejs", {
    allListings: listingsWithRating,
    activeCategory: category,
    currentPage,
    totalPages,
    q,
    minPrice,
    maxPrice,
    sortBy
  });
};

export const renderNewForm = (req, res) => {
  res.render("listings/new.ejs");
};

export const showListing = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id)
    .populate({ path: "reviews", populate: { path: "author" } })
    .populate("owner");

  if (!listing) {
    req.flash("error", "Listing you requested for does not exist!");
    return res.redirect("/listings");
  }

  // Fetch booked date ranges for this listing (only confirmed bookings)
  const bookedRanges = await Booking.find({
    listing: id,
    status: "confirmed",
    endDate: { $gte: new Date() }
  }).select("startDate endDate");

  // Format for Flatpickr disable array
  const bookedDates = bookedRanges.map(b => ({
    from: b.startDate.toISOString().split('T')[0],
    to: b.endDate.toISOString().split('T')[0]
  }));

  // Compute avg rating
  let avgRating = 0;
  if (listing.reviews && listing.reviews.length > 0) {
    const sum = listing.reviews.reduce((acc, r) => acc + (r.rating || 0), 0);
    avgRating = Math.round((sum / listing.reviews.length) * 10) / 10;
  }

  res.render("listings/show.ejs", {
    listing,
    mapToken: process.env.MAP_TOKEN,
    bookedDates,
    avgRating
  });
};

export const createListing = async (req, res, next) => {
  const geocodeResult = await geocoding.forward(req.body.listing.location, { limit: 1 });

  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id;
  newListing.image = {
    url: req.file.path,
    filename: req.file.filename
  };
  newListing.geometry = geocodeResult.features[0].geometry;

  await newListing.save();
  req.flash("success", "New Listing Created!");
  res.redirect("/listings");
};

export const renderEditForm = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Listing you requested for does not exist!");
    return res.redirect("/listings");
  }
  let originalImageUrl = listing.image.url;
  originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250");
  res.render("listings/edit.ejs", { listing, originalImageUrl });
};

export const updateListing = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

  if (typeof req.file !== "undefined") {
    listing.image = {
      url: req.file.path,
      filename: req.file.filename
    };
    await listing.save();
  }

  req.flash("success", "Listing Updated!");
  res.redirect(`/listings/${id}`);
};

export const destroyListing = async (req, res) => {
  let { id } = req.params;
  await Listing.findByIdAndDelete(id);
  req.flash("success", "Listing Deleted!");
  res.redirect("/listings");
};

export const toggleAvailability = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Listing not found!");
    return res.redirect("/profile");
  }
  listing.isAvailable = !listing.isAvailable;
  await listing.save();
  const msg = listing.isAvailable ? "Listing is now available for booking." : "Listing marked as unavailable.";
  req.flash("success", msg);
  res.redirect("/profile");
};