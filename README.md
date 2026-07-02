# StayEase 🏡

StayEase is a full-stack property listing and booking web application inspired by platforms like Airbnb. Users can browse stays, view them on an interactive map, sign up/log in, create their own listings with images, and leave reviews — all through a clean, server-rendered EJS interface.

## Features

- 🔐 **User Authentication** – Secure signup/login/logout using Passport.js (local strategy)
- 🏠 **Listings CRUD** – Create, view, edit, and delete property listings
- 🖼️ **Image Uploads** – Listing images hosted via Cloudinary
- 🗺️ **Interactive Maps** – Location display for each listing powered by MapTiler SDK
- ⭐ **Reviews & Ratings** – Add and manage reviews for listings
- 🔒 **Security Hardening** – Helmet, Mongo sanitization, and rate limiting baked in
- ✅ **Input Validation** – Schema validation using Joi
- 💬 **Flash Messages** – User feedback via express-flash
- 📱 **QR Code Support** – Generate QR codes with the `qrcode` package

## Tech Stack

| Layer          | Technology                                      |
|----------------|--------------------------------------------------|
| Backend        | Node.js, Express 5                               |
| Templating     | EJS, EJS-Mate                                    |
| Database       | MongoDB with Mongoose                            |
| Auth           | Passport.js, Passport-Local, Passport-Local-Mongoose |
| File Storage   | Cloudinary, Multer, Multer-Storage-Cloudinary    |
| Maps           | MapTiler SDK                                     |
| Session Store  | express-session, connect-mongo                   |
| Security       | Helmet, express-mongo-sanitize, express-rate-limit |
| Validation     | Joi                                              |
| Styling        | CSS                                              |

## Project Structure

```
StayEase/
├── controllers/     # Route handler logic
├── init/             # Database/app initialization scripts
├── models/           # Mongoose schemas/models
├── public/            # Static assets (CSS, client-side JS, images)
├── routes/            # Express route definitions
├── utils/             # Helper utilities
├── views/              # EJS templates
├── app.js              # Application entry point
├── middleware.js       # Custom Express middleware
├── CloudConfig.js       # Cloudinary configuration
├── schema.js            # Joi validation schemas
├── package.json
└── .gitignore
```

## Prerequisites

- Node.js `23.8.0` (see `engines` in `package.json`)
- MongoDB instance (local or Atlas)
- A [Cloudinary](https://cloudinary.com/) account for image storage
- A [MapTiler](https://www.maptiler.com/) API key for maps

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/ketangarg15/StayEase.git
cd StayEase
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the root directory and add the following:

```env
MONGO_URI=your_mongodb_connection_string
CLOUD_NAME=your_cloudinary_cloud_name
CLOUD_API_KEY=your_cloudinary_api_key
CLOUD_API_SECRET=your_cloudinary_api_secret
MAP_TOKEN=your_maptiler_api_key
SESSION_SECRET=your_session_secret
```

> Adjust variable names as needed to match what's referenced in `CloudConfig.js`, `init/`, and `app.js`.

### 4. Run the application

```bash
node app.js
```

The app should now be running at `http://localhost:3000` (or whichever port is configured in `app.js`).

## Usage

1. Sign up for a new account or log in.
2. Browse available listings on the home page.
3. Click into a listing to view details, images, location on the map, and reviews.
4. Create your own listing by uploading images and providing details.
5. Leave a review on listings you've visited.

## Live Demo

Check out the live deployment: [stayease-2frv.onrender.com](https://stayease-2frv.onrender.com/)

## Contributing

Contributions are welcome! To contribute:

1. Fork the repository
2. Create a new branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m 'Add some feature'`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

## License

This project is licensed under the ISC License.

## Author

**Ketan Garg**
[GitHub](https://github.com/ketangarg15)
