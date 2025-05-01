const express = require('express');
const router = express.Router();

// Test route to verify server functionality
router.get('/', (req, res) => {
    res.json({ message: 'Test route is working!' });
});

module.exports = router;