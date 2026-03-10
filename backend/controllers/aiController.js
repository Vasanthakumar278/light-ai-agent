const audienceTargeting = require('../services/audienceTargeting');
const adGenerator = require('../services/adGenerator');
const platformAdapter = require('../services/platformAdapter');
const voiceNarration = require('../services/voiceNarration');
const performanceLearning = require('../services/performanceLearning');
const path = require('path');

const aiController = {
  async generateAd(req, res) {
    try {
      const result = adGenerator.generate(req.body);
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  async targetAudience(req, res) {
    try {
      const result = audienceTargeting.analyze(req.body);
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  async adaptPlatform(req, res) {
    try {
      const { ad_data, platform } = req.body;
      const result = platformAdapter.adapt(ad_data || {}, platform || 'instagram');
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  async generateVoice(req, res) {
    try {
      const { text, voice, tone } = req.body;
      const result = voiceNarration.generate(text || '', { voice, tone });
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  async posterToVideo(req, res) {
    try {
      const { poster_content, product_name } = req.body;
      const scenes = [
        { scene: 1, description: 'Brand logo and product name appear with fade-in', duration: '3s', animation: 'fadeIn' },
        { scene: 2, description: 'Key features slide in from left', duration: '4s', animation: 'slideLeft' },
        { scene: 3, description: 'Benefits displayed with zoom effect', duration: '4s', animation: 'zoomIn' },
        { scene: 4, description: 'Call-to-action with pulsing button', duration: '3s', animation: 'pulse' }
      ];
      res.json({
        product_name,
        total_duration: '14s',
        scenes,
        transitions: ['crossfade', 'slide', 'zoom'],
        status: 'simulated',
        message: 'Video ad sequence generated (simulated). In production, this would render a real video.'
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  async runSimulation(req, res) {
    try {
      const { product_name, product_description, target_goal, platforms, ads_per_day } = req.body;

      // Step 1: Generate ad content
      const adContent = adGenerator.generate({ product_name, product_description, target_goal });

      // Step 2: Target audience
      const audience = audienceTargeting.analyze({ product_name, product_description, target_goal, platform: platforms?.[0] || 'instagram' });

      // Step 3: Adapt for platforms
      const adaptations = (platforms || ['instagram']).map(p => platformAdapter.adapt(adContent.template_data, p));

      // Step 4: Generate performance prediction
      const perfData = performanceLearning.generateSimulatedData(1);
      const analysis = performanceLearning.analyze(perfData);

      // Step 5: Generate schedule
      const bestTimes = ['9:00 AM', '12:30 PM', '6:00 PM', '8:30 PM'];
      const schedule = [];
      for (let i = 0; i < (ads_per_day || 3); i++) {
        schedule.push({ time: bestTimes[i % bestTimes.length], platform: (platforms || ['instagram'])[i % (platforms || ['instagram']).length] });
      }

      res.json({
        steps: [
          { step: 1, name: 'Ad Created', status: 'completed', data: adContent },
          { step: 2, name: 'Audience Selected', status: 'completed', data: audience },
          { step: 3, name: 'Platform Adapted', status: 'completed', data: adaptations },
          { step: 4, name: 'Campaign Scheduled', status: 'completed', data: schedule },
          { step: 5, name: 'Performance Predicted', status: 'completed', data: analysis }
        ],
        summary: `AI generated ${adaptations.length} ad variant(s) targeting ${audience.age_group} audience with estimated reach of ${audience.estimated_reach} users.`
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async uploadImage(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No image file uploaded' });
      }

      // Create the image URL that will be accessible from the frontend
      const imageUrl = `/uploads/${req.file.filename}`;
      
      // Return success response with image info
      res.json({
        success: true,
        message: 'Image uploaded successfully',
        imageUrl: imageUrl,
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
};

module.exports = aiController;
