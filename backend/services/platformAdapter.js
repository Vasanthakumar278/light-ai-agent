// Multi-Platform Ad Adapter Service
const platformAdapter = {
  adapt(adData, platform) {
    const formats = {
      instagram: {
        aspect_ratio: '1:1',
        dimensions: { width: 1080, height: 1080 },
        format_type: 'square',
        max_caption_length: 2200,
        hashtag_limit: 30,
        recommendations: ['Use vibrant visuals', 'Include hashtags', 'Add story version']
      },
      'instagram-story': {
        aspect_ratio: '9:16',
        dimensions: { width: 1080, height: 1920 },
        format_type: 'vertical',
        max_caption_length: 0,
        recommendations: ['Add swipe-up CTA', 'Use full-screen visuals', 'Keep text minimal']
      },
      youtube: {
        aspect_ratio: '16:9',
        dimensions: { width: 1920, height: 1080 },
        format_type: 'landscape-video',
        max_caption_length: 5000,
        recommendations: ['Include thumbnail', 'Add end screen', 'First 5 seconds are critical']
      },
      facebook: {
        aspect_ratio: '1.91:1',
        dimensions: { width: 1200, height: 628 },
        format_type: 'banner',
        max_caption_length: 63206,
        recommendations: ['Less text on image', 'Clear CTA button', 'Use carousel for multiple products']
      }
    };

    const fmt = formats[platform] || formats.instagram;

    return {
      platform,
      ...fmt,
      adapted_content: {
        headline: adData.headline || adData.title,
        caption: (adData.caption || adData.description || '').slice(0, fmt.max_caption_length),
        visual_layout: fmt.format_type,
        cta: adData.cta || 'Learn More'
      }
    };
  }
};

module.exports = platformAdapter;
