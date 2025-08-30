import cloudinaryPackage from 'cloudinary';
const cloudinary = cloudinaryPackage.v2;
import { CloudinaryStorage } from 'multer-storage-cloudinary';

cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.CLOUD_API_SECRET
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'stayease_DEV',
    allowedFormats: ["png", "jpg", "jpeg"]
  },
});

export {
    cloudinary,
    storage,
};