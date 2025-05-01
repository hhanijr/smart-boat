import express from 'express';
import { getFileById } from '../middleware/upload.js';
import axios from 'axios';

const router = express.Router();

// Get file by ID
router.get('/:id', async (req, res) => {
  try {
    const fileStream = await getFileById(req.params.id);
    fileStream.pipe(res);
  } catch (error) {
    res.status(404).json({ message: 'File not found' });
  }
});

// Proxy route for external images
router.get('/proxy-image', async (req, res) => {
  try {
    const { url } = req.query;
    
    if (!url) {
      return res.status(400).json({ message: 'URL parameter is required' });
    }

    // Validate URL
    try {
      new URL(url);
    } catch (e) {
      return res.status(400).json({ message: 'Invalid URL' });
    }

    // Get image from external source
    const response = await axios({
      method: 'get',
      url: url,
      responseType: 'stream',
      timeout: 5000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });

    // Set appropriate headers
    res.setHeader('Content-Type', response.headers['content-type']);
    res.setHeader('Cache-Control', 'public, max-age=31536000'); // Cache for 1 year
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    
    // Pipe the image stream to response
    response.data.pipe(res);
  } catch (error) {
    console.error('Error proxying image:', error);
    res.status(500).json({ 
      message: 'Failed to fetch image',
      error: error.message 
    });
  }
});

export default router;