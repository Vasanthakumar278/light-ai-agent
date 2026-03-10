// AI Audience Targeting Service - Simulated
const audienceTargeting = {
  analyze(productInfo) {
    const { product_name, product_description, target_goal, platform } = productInfo;
    const desc = (product_description || '').toLowerCase();

    let ageGroup = '18-45';
    let interests = ['technology', 'innovation'];
    let occupation = ['professionals', 'students'];
    let behavior = 'moderate engagement';

    if (desc.includes('fitness') || desc.includes('gym') || desc.includes('health')) {
      ageGroup = '18-35';
      interests = ['fitness', 'health', 'wellness', 'sports'];
      occupation = ['fitness enthusiasts', 'athletes', 'health-conscious professionals'];
      behavior = 'high engagement during morning and evening';
    } else if (desc.includes('fashion') || desc.includes('clothing') || desc.includes('style')) {
      ageGroup = '16-35';
      interests = ['fashion', 'lifestyle', 'trends', 'shopping'];
      occupation = ['fashion enthusiasts', 'young professionals', 'influencers'];
      behavior = 'high engagement on weekends';
    } else if (desc.includes('food') || desc.includes('restaurant') || desc.includes('cook')) {
      ageGroup = '20-50';
      interests = ['food', 'cooking', 'dining', 'recipes'];
      occupation = ['food lovers', 'home cooks', 'restaurant goers'];
      behavior = 'peak engagement during meal times';
    } else if (desc.includes('tech') || desc.includes('software') || desc.includes('app')) {
      ageGroup = '20-40';
      interests = ['technology', 'gadgets', 'software', 'AI'];
      occupation = ['developers', 'tech professionals', 'early adopters'];
      behavior = 'consistent engagement throughout the day';
    } else if (desc.includes('education') || desc.includes('learn') || desc.includes('course')) {
      ageGroup = '16-30';
      interests = ['education', 'learning', 'career development', 'skills'];
      occupation = ['students', 'job seekers', 'lifelong learners'];
      behavior = 'high engagement in evenings';
    }

    const platformModifiers = {
      instagram: { skewYoung: true, visualFocus: true },
      youtube: { longForm: true, broadReach: true },
      facebook: { broadAge: true, communityFocus: true }
    };

    return {
      age_group: ageGroup,
      interests,
      occupation,
      engagement_behavior: behavior,
      platform_insights: platformModifiers[platform] || platformModifiers.instagram,
      estimated_reach: Math.floor(Math.random() * 50000) + 10000,
      confidence_score: (Math.random() * 20 + 78).toFixed(1) + '%'
    };
  }
};

module.exports = audienceTargeting;
