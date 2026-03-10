const axios = require('axios');

// Trusted image CDN hostnames that reliably serve images without errors
const TRUSTED_IMAGE_HOSTS = [
    'images.unsplash.com', 'plus.unsplash.com',
    'picsum.photos', 'loremflickr.com',
    'images.pexels.com',
    'img.youtube.com', 'i.ytimg.com',
    'static.india.com', 'timesofindia.indiatimes.com',
    'bsmedia.business-standard.com',
];

const FALLBACK_IMAGES = [
    'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&q=80',
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80',
    'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&q=80',
    'https://images.unsplash.com/photo-1507608616759-54f48f0af0ee?w=800&q=80',
    'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=800&q=80',
];

/**
 * Returns a safe image URL — if the given URL is from an untrusted CDN
 * (like cdn77.org, etc.) that often cause HTTP/2 errors, we replace it
 * with a reliable Unsplash fallback instead.
 */
function safeImageUrl(rawUrl, index) {
    if (!rawUrl) return FALLBACK_IMAGES[index % FALLBACK_IMAGES.length];
    try {
        const host = new URL(rawUrl).hostname;
        const trusted = TRUSTED_IMAGE_HOSTS.some(
            h => host === h || host.endsWith('.' + h)
        );
        return trusted ? rawUrl : FALLBACK_IMAGES[index % FALLBACK_IMAGES.length];
    } catch {
        return FALLBACK_IMAGES[index % FALLBACK_IMAGES.length];
    }
}

class TrendService {
    constructor() {
        this.fallbackNews = [
            {
                id: 'fb1',
                category: 'Movies',
                headline: 'Superhero Epic: "Galaxy Guards" Shatters Records',
                summary: 'The latest space opera has grossed $250M globally in 48 hours.',
                aiSummary: 'Record-breaking box office start. Perfect for cinema snack brands.',
                image: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=800',
                source: 'FilmInsider',
                url: '#',
                trendScore: 98,
                hashtags: ['#GalaxyGuards', '#BoxOffice'],
                adCategory: 'film/streaming',
                timestamp: new Date().toISOString()
            }
        ];

        this.liveScores = [
            { id: 'sc1', league: 'T20 World Cup 2026', teams: 'IND vs NZ', score: 'IND won the World Cup', status: 'Champions', sentiment: 'Highly Celebratory' },
            { id: 'sc2', league: 'Premier League', teams: 'LIV vs ARS', score: '2 - 1', status: '75th Min', sentiment: 'Aggressive' }
        ];

        this.upcomingLaunches = [
            { id: 101, title: 'iPhone 18 Pro Launch', date: '2026-03-24T10:00:00', type: 'Tech', description: 'Apple\'s next flagship with integrated neural glass.', suggestion: 'Premium tech accessories.' }
        ];
    }

    async getTrendingNews(category = 'All') {
        try {
            const apiCategory = this._mapCategory(category);
            const response = await axios.get(`https://saurav.tech/NewsAPI/top-headlines/category/${apiCategory}/in.json`);

            if (response.data && response.data.articles) {
                return response.data.articles.slice(0, 10).map((art, index) => ({
                    id: `live_${index}`,
                    category: category === 'All' ? 'Latest' : category,
                    headline: art.title,
                    summary: art.description || art.content || 'Real-time update from the field.',
                    aiSummary: this._generateAiSummary(art.title),
                    // Use safeImageUrl to avoid broken CDN image errors (e.g., cdn77.org)
                    image: safeImageUrl(art.urlToImage, index),
                    source: art.source?.name || 'NewsAPI',
                    url: art.url,
                    trendScore: Math.floor(Math.random() * (99 - 85 + 1)) + 85,
                    hashtags: this._extractHashtags(art.title),
                    adCategory: this._detectAdCategory(art.title),
                    timestamp: art.publishedAt
                }));
            }
            return this.fallbackNews;
        } catch (error) {
            console.error('Error fetching real news:', error.message);
            return this.fallbackNews;
        }
    }

    _mapCategory(cat) {
        const map = {
            'All': 'general',
            'Movies': 'entertainment',
            'OTT': 'entertainment',
            'Celebrity': 'entertainment',
            'Sports': 'sports',
            'Technology': 'technology',
            'Marketing': 'business'
        };
        return map[cat] || 'general';
    }

    _generateAiSummary(title) {
        return `AI INSIGHT: Trending topic detected in ${title.slice(0, 20)}... High engagement predicted for contextual ad placements.`;
    }

    _extractHashtags(title) {
        const words = title.split(' ').filter(w => w.length > 4).slice(0, 3);
        return words.map(w => `#${w.replace(/[^a-zA-Z]/g, '')}`);
    }

    _detectAdCategory(title) {
        const t = title.toLowerCase();
        if (t.includes('movie') || t.includes('film') || t.includes('netflix')) return 'film/streaming';
        if (t.includes('cricket') || t.includes('match') || t.includes('score')) return 'sports/apparel';
        if (t.includes('ai') || t.includes('tech') || t.includes('phone')) return 'tech/gadget';
        return 'general/lifestyle';
    }

    async getLiveScores() {
        return this.liveScores;
    }

    async analyzeTrends() {
        return {
            trendingKeywords: ['IPL Finals', 'AI Ethics', 'Summer Style'],
            trendScores: { 'Sports': 98, 'Tech': 94 },
            predictions: [{ topic: 'Sustainable Gear', engagementRate: '15.5%', trend: 'Up', adCat: 'fashion' }]
        };
    }

    async getLaunchRadar() {
        return this.upcomingLaunches;
    }

    async getAdOpportunities() {
        const news = await this.getTrendingNews('All');
        return news.slice(0, 5).map(item => ({
            id: `opp_${item.id}`,
            concept: `Ad campaign targeting: ${item.source} readers`,
            category: item.adCategory,
            potentialReach: '500K+',
            urgency: 'High',
            summary: `Leverage ${item.source} trend for maximum ROI.`
        }));
    }

    async getSocialTrends() {
        return {
            instagram: ['#LiveNow', '#TrendingIndia'],
            twitter: ['#Breaking', '#NewsUpdate'],
            youtube: ['Live Stream', 'Highlights']
        };
    }
}

module.exports = new TrendService();
