import multer from 'multer';
import multerGridfsStorage from 'multer-gridfs-storage';
import crypto from 'crypto';
import path from 'path';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://medo:mohammed@medo.9ft6qlh.mongodb.net/smartBoatDB?retryWrites=true&w=majority';

// Create storage engine
const storage = multerGridfsStorage({
  url: MONGODB_URI,
  file: (req, file) => {
    return new Promise((resolve, reject) => {
      crypto.randomBytes(16, (err, buf) => {
        if (err) {
          return reject(err);
        }
        const filename = buf.toString('hex') + path.extname(file.originalname);
        const fileInfo = {
          filename: filename,
          bucketName: 'uploads'
        };
        resolve(fileInfo);
      });
    });
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.mimetype)) {
    cb(new Error('Invalid file type. Only JPEG, PNG and WebP images are allowed.'), false);
    return;
  }

  cb(null, true);
};

// Export configured multer instance
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  }
});

// Get file by ID
export const getFileById = async (fileId) => {
  if (!mongoose.connection.readyState) {
    throw new Error('MongoDB connection not established');
  }
  
  const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: 'uploads'
  });
  
  return bucket.openDownloadStream(new mongoose.Types.ObjectId(fileId));
};

// Handle file upload
export const handleFileUpload = async (req, res, next) => {
  try {
    if (!req.file) {
      return next();
    }

    if (!mongoose.connection.readyState) {
      throw new Error('MongoDB connection not established');
    }

    const fileId = req.file.id;
    const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
      bucketName: 'uploads'
    });

    // Generate URL for the uploaded file
    const fileUrl = `/api/files/${fileId}`;
    req.fileUrl = fileUrl;
    next();
  } catch (error) {
    next(error);
  }
};

// Delete file by ID
export const deleteFileById = async (id) => {
  const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: 'uploads'
  });
  
  await bucket.delete(new mongoose.Types.ObjectId(id));
};