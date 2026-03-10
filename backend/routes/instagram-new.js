const express = require('express');
const router = express.Router();

// Add console log to confirm environment variables are loaded
console.log("Instagram App ID:", process.env.INSTAGRAM_APP_ID);
console.log("Instagram App Secret:", process.env.INSTAGRAM_APP_SECRET ? 'Loaded' : 'Not loaded');
console.log("Instagram Redirect URI:", process.env.INSTAGRAM_REDIRECT_URI);

// Get Instagram OAuth URL
router.get('/auth-url', (req, res) => {
  try {
    // Use environment variables
    const clientId = process.env.INSTAGRAM_APP_ID;
    const redirectUri = process.env.INSTAGRAM_REDIRECT_URI;
    
    if (!clientId) {
      return res.status(500).json({
        success: false,
        error: 'Instagram App ID not configured'
      });
    }

    const scopes = ['instagram_basic', 'pages_show_list', 'instagram_content_publish'];
    const state = Math.random().toString(36).substring(7); // CSRF protection
    
    const authUrl = `https://www.facebook.com/v19.0/dialog/oauth` +
      `?client_id=${clientId}` +
      `&redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&scope=${scopes.join(',')}` +
      `&response_type=code` +
      `&state=${state}`;

    // Send response immediately for better performance
    res.json({
      success: true,
      authUrl,
      state
    });
  } catch (error) {
    console.error('Error generating auth URL:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate authorization URL'
    });
  }
});

module.exports = router;
