// AI Performance Learning Service - Simulated
const performanceLearning = {
  analyze(performanceData) {
    const totalViews = performanceData.reduce((sum, p) => sum + (p.views || 0), 0);
    const totalClicks = performanceData.reduce((sum, p) => sum + (p.clicks || 0), 0);
    const avgEngagement = performanceData.length > 0
      ? performanceData.reduce((sum, p) => sum + parseFloat(p.engagement_rate || 0), 0) / performanceData.length
      : 0;

    const bestTimes = ['6:00 PM - 8:00 PM', '12:00 PM - 1:00 PM', '9:00 AM - 10:00 AM'];
    const bestColors = ['Deep Purple & Gold', 'Ocean Blue & White', 'Coral & Teal'];
    const bestCaptionLengths = ['50-100 characters for Instagram', '150-200 characters for Facebook', '200-300 characters for YouTube descriptions'];

    return {
      summary: {
        total_views: totalViews,
        total_clicks: totalClicks,
        average_engagement: avgEngagement.toFixed(2) + '%',
        overall_ctr: totalViews > 0 ? ((totalClicks / totalViews) * 100).toFixed(2) + '%' : '0%'
      },
      insights: {
        best_posting_times: bestTimes,
        best_color_themes: bestColors,
        best_caption_lengths: bestCaptionLengths,
        top_performing_day: 'Wednesday',
        audience_peak_hours: '6 PM - 9 PM'
      },
      recommendations: [
        'Post more content during evening hours (6-9 PM) for maximum engagement',
        'Use warm color themes – they show 23% higher click-through rates',
        'Keep Instagram captions under 100 characters for best results',
        'Video content outperforms static images by 35% on average',
        'Add clear call-to-action buttons to increase conversion by 18%'
      ],
      predicted_improvement: (Math.random() * 15 + 10).toFixed(1) + '% increase in next campaign'
    };
  },

  generateSimulatedData(campaignId) {
    const days = 7;
    const data = [];
    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() - (days - i));
      data.push({
        campaign_id: campaignId,
        date: date.toISOString().split('T')[0],
        views: 0,
        clicks: 0,
        engagement_rate: '0',
        conversions: 0,
        impressions: 0,
        ctr: '0'
      });
    }
    return data;
  }
};

module.exports = performanceLearning;
