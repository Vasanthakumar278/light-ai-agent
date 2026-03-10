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

// Handle OAuth callback
router.post('/callback', async (req, res) => {
  try {
    const { code, state } = req.body;
    
    if (!code) {
      return res.status(400).json({
        success: false,
        error: 'Authorization code is required'
      });
    }

    // For now, return success with mock data
    // In production, you would exchange the code for an access token
    res.json({
      success: true,
      access_token: 'mock_access_token_' + Date.now(),
      user_id: 'mock_user_id',
      profile: {
        id: 'mock_user_id',
        username: 'sivaharish318',
        account_type: 'BUSINESS',
        media_count: 42
      },
      expires_in: 60 * 24 * 60 * 60 // 60 days
    });
  } catch (error) {
    console.error('Error in Instagram callback:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to complete Instagram authentication'
    });
  }
});

// Get user profile
router.get('/profile', async (req, res) => {
  try {
    res.json({
      success: true,
      profile: {
        id: 'mock_user_id',
        username: 'sivaharish318',
        account_type: 'BUSINESS',
        media_count: 42
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get Instagram profile'
    });
  }
});

// Post to Instagram
router.post('/publish', async (req, res) => {
  try {
    const { access_token, image_url, caption } = req.body;
    
    if (!access_token || !image_url || !caption) {
      return res.status(400).json({
        success: false,
        error: 'Access token, image URL, and caption are required'
      });
    }

    res.json({
      success: true,
      media_id: 'mock_media_id_' + Date.now(),
      message: 'Successfully posted to Instagram'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to post to Instagram'
    });
  }
});

// Validate access token
router.post('/validate', async (req, res) => {
  try {
    res.json({
      success: true,
      valid: true
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to validate access token'
    });
  }
});

module.exports = router;
