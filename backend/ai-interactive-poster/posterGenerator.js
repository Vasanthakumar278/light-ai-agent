/**
 * ai-interactive-poster/posterGenerator.js
 * Generates the initial poster structured representation based on AI parameters.
 */

class PosterGenerator {
    /**
     * Create a new poster structure
     * @param {Object} params - structured parameters from chatProcessor
     */
    generate(params) {
        // Generate a structured representation of a poster that the React frontend can render.

        // Map elegant colors based on basic names if provided by user
        const colorMap = {
            'red': '#e74c3c',
            'blue': '#3498db',
            'green': '#2ecc71',
            'gold': '#f1c40f',
            'purple': '#9b59b6',
            'black': '#2c3e50',
            'white': '#ffffff',
            'yellow': '#f39c12',
            'pink': '#fd79a8',
            'orange': '#e67e22',
            'silver': '#bdc3c7'
        };

        const backgroundColors = params.colors.map(c => colorMap[c] || c);

        // Ensure we have at least 2 colors for a gradient background if none provided
        if (backgroundColors.length === 1) {
            backgroundColors.push('#ffffff'); // Default fade
        }

        const poster = {
            id: `poster_${Date.now()}`,
            theme: params.theme,
            layout: params.layout,
            background: {
                type: backgroundColors.length > 1 ? 'gradient' : 'solid',
                colors: backgroundColors,
                angle: '135deg'
            },
            typography: {
                fontFamily: params.typography === 'elegant' ? 'Playfair Display, serif' :
                    params.typography === 'bold' ? 'Impact, sans-serif' : 'Inter, sans-serif',
                titleSize: '3rem',
                subtitleSize: '1.2rem',
                textColor: this._getContrastColor(backgroundColors[0])
            },
            content: {
                title: params.title || 'Incredible Event',
                subtitle: params.theme.charAt(0).toUpperCase() + params.theme.slice(1) + ' Celebration',
                date: 'March 24, 2026',
                time: '18:00 PM',
                location: 'Grand Convention Center'
            },
            decorations: params.decorations.map(dec => ({
                type: dec,
                position: this._getRandomPosition(),
                opacity: 0.6
            }))
        };

        return poster;
    }

    _getContrastColor(hexcolor) {
        if (!hexcolor || !hexcolor.startsWith('#')) return '#ffffff';
        const r = parseInt(hexcolor.substring(1, 3), 16);
        const g = parseInt(hexcolor.substring(3, 5), 16);
        const b = parseInt(hexcolor.substring(5, 7), 16);
        const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
        return (yiq >= 128) ? '#111111' : '#ffffff';
    }

    _getRandomPosition() {
        const positions = ['top-left', 'top-right', 'bottom-left', 'bottom-right', 'center-left', 'center-right'];
        return positions[Math.floor(Math.random() * positions.length)];
    }
}

module.exports = new PosterGenerator();
