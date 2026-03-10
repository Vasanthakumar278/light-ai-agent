/**
 * ai-interactive-poster/posterEditor.js
 * Modifies an existing poster structure based on edit commands.
 */

class PosterEditor {
    /**
     * Apply an edit command to the current poster state
     */
    applyEdit(currentPoster, editCommand) {
        // Deep clone to avoid mutating the original directly (for history tracking)
        const newPoster = JSON.parse(JSON.stringify(currentPoster));

        switch (editCommand.field) {
            case 'typographySize':
                newPoster.typography.titleSize = editCommand.value === 'large' ? '4.5rem' : '2rem';
                newPoster.typography.subtitleSize = editCommand.value === 'large' ? '1.8rem' : '1rem';
                break;

            case 'backgroundColor':
                const colorMap = {
                    'red': '#e74c3c', 'blue': '#3498db', 'green': '#2ecc71',
                    'gold': '#f1c40f', 'purple': '#9b59b6', 'black': '#2c3e50',
                    'white': '#ffffff', 'yellow': '#f39c12', 'pink': '#fd79a8',
                    'orange': '#e67e22', 'silver': '#bdc3c7'
                };
                const hex = colorMap[editCommand.value] || editCommand.value;
                newPoster.background.colors = [hex, '#ffffff']; // Simple solid->white gradient
                newPoster.typography.textColor = this._getContrastColor(hex);
                break;

            case 'addDecoration':
                newPoster.decorations.push({
                    type: editCommand.value,
                    position: this._getRandomPosition(),
                    opacity: 0.8
                });
                break;

            case 'typography':
                newPoster.typography.fontFamily = editCommand.value === 'elegant' ? 'Playfair Display, serif' :
                    editCommand.value === 'bold' ? 'Impact, sans-serif' : 'Inter, sans-serif';
                break;

            case 'titleText':
                newPoster.content.title = editCommand.value;
                break;

            case 'subtitleText':
                newPoster.content.subtitle = editCommand.value;
                break;

            case 'image':
                // Use a placeholder image service for dynamic searches
                newPoster.image = `https://loremflickr.com/400/300/${encodeURIComponent(editCommand.value)}?random=${Date.now()}`;
                break;

            case 'theme':
                newPoster.theme = editCommand.value;
                break;

            default:
                console.warn(`Unhandled edit field: ${editCommand.field}`);
        }

        newPoster.version = (newPoster.version || 1) + 1;
        return newPoster;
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
        const positions = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
        return positions[Math.floor(Math.random() * positions.length)];
    }
}

module.exports = new PosterEditor();
