import mongoose from 'mongoose';

const CacheSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    unique: true
  },
  value: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  expiresAt: {
    type: Date,
    required: true,
    index: { expires: 0 }
  }
});

const Cache = mongoose.model('Cache', CacheSchema);

export const cacheMiddleware = (duration = 300) => {
  return async (req, res, next) => {
    if (req.method !== 'GET') {
      return next();
    }

    const key = `cache:${req.originalUrl}`;

    try {
      const cachedData = await Cache.findOne({ key });
      
      if (cachedData) {
        return res.json(cachedData.value);
      }

      const originalJson = res.json;
      res.json = function(data) {
        const expiresAt = new Date(Date.now() + duration * 1000);
        Cache.create({ key, value: data, expiresAt })
          .catch(err => console.error('MongoDB cache error:', err));
        originalJson.call(this, data);
      };

      next();
    } catch (error) {
      console.error('Cache error:', error);
      next();
    }
  };
};

export const clearCache = async (pattern) => {
  try {
    await Cache.deleteMany({ key: new RegExp(pattern) });
  } catch (error) {
    console.error('Error clearing cache:', error);
    throw error;
  }
};

export const cacheStats = async () => {
  try {
    const stats = await Cache.aggregate([
      {
        $group: {
          _id: null,
          totalKeys: { $sum: 1 },
          avgValueSize: { $avg: { $bsonSize: '$value' } }
        }
      }
    ]);
    
    return {
      totalKeys: stats[0]?.totalKeys || 0,
      avgValueSize: Math.round(stats[0]?.avgValueSize || 0)
    };
  } catch (error) {
    console.error('Error getting cache stats:', error);
    throw error;
  }
};