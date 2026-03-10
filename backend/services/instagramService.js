// Instagram Basic Display API Service
const axios = require('axios');

class InstagramService {
  constructor() {
    // Instagram App Configuration (you need to register these at developers.facebook.com)
    console.log('Environment variables loading:');
    console.log('INSTAGRAM_APP_ID:', process.env.INSTAGRAM_APP_ID);
    console.log('INSTAGRAM_APP_SECRET:', process.env.INSTAGRAM_APP_SECRET ? '***' : 'undefined');
    
    this.appId = process.env.INSTAGRAM_APP_ID;
    this.appSecret = process.env.INSTAGRAM_APP_SECRET;
    this.redirectUri = process.env.INSTAGRAM_REDIRECT_URI || 'http://localhost:5173/auth/instagram/callback';
    this.baseURL = 'https://graph.instagram.com';
    
    console.log('Final appId:', this.appId);
  }

  // Step 1: Get Instagram OAuth URL
  getAuthUrl() {
    const scopes = ['instagram_basic', 'pages_show_list', 'instagram_content_publish'];
    const state = Math.random().toString(36).substring(7); // CSRF protection
    
    const authUrl = `https://www.facebook.com/v19.0/dialog/oauth` +
      `?client_id=${this.appId}` +
      `&redirect_uri=${encodeURIComponent(this.redirectUri)}` +
      `&scope=${scopes.join(',')}` +
      `&response_type=code` +
      `&state=${state}`;
    
    return {
      authUrl,
      state
    };
  }

  // Step 2: Exchange authorization code for access token
  async exchangeCodeForToken(code) {
    try {
      const response = await axios.post('https://api.instagram.com/oauth/access_token', {
        client_id: this.appId,
        client_secret: this.appSecret,
        grant_type: 'authorization_code',
        redirect_uri: this.redirectUri,
        code: code
      });

      const { access_token, user_id } = response.data;
      
      // Get long-lived access token (valid for 60 days)
      const longLivedToken = await this.getLongLivedToken(access_token);
      
      return {
        success: true,
        access_token: longLivedToken,
        user_id,
        expires_in: 60 * 24 * 60 * 60 // 60 days in seconds
      };
    } catch (error) {
      console.error('Instagram token exchange error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.error_message || 'Failed to exchange code for token'
      };
    }
  }

  // Step 3: Get long-lived access token
  async getLongLivedToken(shortLivedToken) {
    try {
      const response = await axios.get(`${this.baseURL}/access_token`, {
        params: {
          grant_type: 'ig_exchange_token',
          client_secret: this.appSecret,
          access_token: shortLivedToken
        }
      });

      return response.data.access_token;
    } catch (error) {
      console.error('Error getting long-lived token:', error.response?.data || error.message);
      throw error;
    }
  }

  // Step 4: Get user profile
  async getUserProfile(accessToken) {
    try {
      const response = await axios.get(`${this.baseURL}/me`, {
        params: {
          fields: 'id,username,account_type,media_count',
          access_token: accessToken
        }
      });

      return {
        success: true,
        profile: response.data
      };
    } catch (error) {
      console.error('Error getting user profile:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.error_message || 'Failed to get user profile'
      };
    }
  }

  // Step 5: Get user's media
  async getUserMedia(accessToken, limit = 10) {
    try {
      const response = await axios.get(`${this.baseURL}/me/media`, {
        params: {
          fields: 'id,caption,media_type,media_url,permalink,timestamp',
          access_token: accessToken,
          limit: limit
        }
      });

      return {
        success: true,
        media: response.data.data
      };
    } catch (error) {
      console.error('Error getting user media:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.error_message || 'Failed to get user media'
      };
    }
  }

  // Step 6: Create media container (prepare for posting)
  async createMediaContainer(accessToken, imageUrl, caption) {
    try {
      const response = await axios.post(`${this.baseURL}/me/media`, {
        image_url: imageUrl,
        caption: caption,
        access_token: accessToken
      });

      return {
        success: true,
        container_id: response.data.id
      };
    } catch (error) {
      console.error('Error creating media container:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.error_message || 'Failed to create media container'
      };
    }
  }

  // Step 7: Publish media
  async publishMedia(accessToken, containerId) {
    try {
      const response = await axios.post(`${this.baseURL}/me/media_publish`, {
        creation_id: containerId,
        access_token: accessToken
      });

      return {
        success: true,
        media_id: response.data.id
      };
    } catch (error) {
      console.error('Error publishing media:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.error_message || 'Failed to publish media'
      };
    }
  }

  // Complete flow: Post image to Instagram
  async postToInstagram(accessToken, imageUrl, caption) {
    try {
      // Step 1: Create media container
      const containerResult = await this.createMediaContainer(accessToken, imageUrl, caption);
      if (!containerResult.success) {
        return containerResult;
      }

      // Step 2: Publish the media
      const publishResult = await this.publishMedia(accessToken, containerResult.container_id);
      if (!publishResult.success) {
        return publishResult;
      }

      return {
        success: true,
        media_id: publishResult.media_id,
        message: 'Successfully posted to Instagram'
      };
    } catch (error) {
      console.error('Error in complete Instagram post flow:', error);
      return {
        success: false,
        error: 'Failed to post to Instagram'
      };
    }
  }

  // Validate access token
  async validateToken(accessToken) {
    try {
      const response = await axios.get(`${this.baseURL}/me`, {
        params: {
          fields: 'id',
          access_token: accessToken
        }
      });

      return {
        success: true,
        valid: true
      };
    } catch (error) {
      return {
        success: false,
        valid: false,
        error: error.response?.data?.error_message || 'Invalid token'
      };
    }
  }
}

module.exports = new InstagramService();
