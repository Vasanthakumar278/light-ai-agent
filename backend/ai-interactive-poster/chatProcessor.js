/**
 * ai-interactive-poster/chatProcessor.js
 * Parses natural language input into structured design changes or initial generation parameters.
 */

class ChatProcessor {
    constructor() {
        this.defaultTheme = 'modern';
        this.defaultColors = ['#1a1a2e', '#16213e', '#0f3460'];
        this.defaultTypography = 'sans-serif';

        this.themeKeywords = ['wedding', 'corporate', 'party', 'birthday', 'festival', 'tech', 'business', 'modern', 'vintage'];
        this.colorKeywords = ['red', 'blue', 'green', 'gold', 'purple', 'black', 'white', 'yellow', 'pink', 'orange', 'silver'];
        this.elementKeywords = ['flowers', 'balloons', 'stars', 'lines', 'circles', 'icons', 'shapes', 'gradient', 'logo'];
    }

    /**
     * Parse a prompt for generating a new poster
     */
    parseGenerationPrompt(prompt) {
        const text = prompt.toLowerCase();

        // Fallback error check
        if (text.length < 3 || text.includes('djdfls')) {
            return { error: "I didn't fully understand that. Could you explain the kind of poster you want?" };
        }

        const theme = this.themeKeywords.find(t => text.includes(t)) || this.defaultTheme;
        const colors = this.colorKeywords.filter(c => text.includes(c));
        const decorations = this.elementKeywords.filter(e => text.includes(e));

        let typography = 'modern';
        if (text.includes('elegant') || text.includes('script') || text.includes('wedding')) typography = 'elegant';
        if (text.includes('bold') || text.includes('corporate')) typography = 'bold';

        return {
            action: 'generate',
            parameters: {
                theme,
                colors: colors.length ? colors : this._getColorsForTheme(theme),
                typography,
                decorations,
                layout: 'centered', // default layout
                title: this._extractTitle(text, theme)
            }
        };
    }

    /**
     * Parse a prompt for editing an existing poster
     */
    parseEditPrompt(prompt, posterState) {
        const text = prompt.toLowerCase();

        // 1. Image Replacement / Addition Logic
        // "add image of a dog", "add picture of car"
        const imageMatch = text.match(/(?:add|include|put|show)(?:\s+an?)?\s+(?:image|picture|photo)(?:\s+of)?\s+([a-zA-Z0-9\s]+)/i);
        if (imageMatch && imageMatch[1]) {
            return { action: 'edit', field: 'image', value: imageMatch[1].trim() };
        }

        // 2. Complex Text Replacement Logic
        // "delete XXX and replace YYY", "change XXX to YYY"
        const replaceMatch = text.match(/(?:change|replace|delete)((?:\s+the)?\s+(.+?))?(?:\s+(?:to|with|into|and replace))\s+(.+)/i);

        if (replaceMatch) {
            let targetContent = replaceMatch[2] ? replaceMatch[2].trim() : null; // Context target (e.g. "Save the Date")
            const newText = replaceMatch[3].replace(/['"]/g, '').trim();

            if (posterState) {
                // If the user didn't specify what to replace (e.g "change to Jaya Suriya"), safely assume "title" if it's the most prominent element.
                // However, they typed "delete the save the date and replace jaya suriya".
                // targetContent will be "save the date" slightly fuzzied. 
                const cleanTarget = targetContent ? targetContent.replace(/[^a-zA-Z0-9]/g, '') : '';
                const titleStr = posterState.content.title.toLowerCase().replace(/[^a-zA-Z0-9]/g, '');
                const subStr = posterState.content.subtitle.toLowerCase().replace(/[^a-zA-Z0-9]/g, '');

                if (cleanTarget && titleStr.includes(cleanTarget)) {
                    return { action: 'edit', field: 'titleText', value: newText };
                } else if (cleanTarget && subStr.includes(cleanTarget)) {
                    return { action: 'edit', field: 'subtitleText', value: newText };
                }

                // Fallback assuming title
                return { action: 'edit', field: 'titleText', value: newText };
            }
        }

        // 3. Exact Text Overrides (fallback for unparsed replace)
        if (text.includes('change text to') || text.includes('change title to')) {
            const newTitle = text.split(' to ')[1];
            if (newTitle) return { action: 'edit', field: 'titleText', value: newTitle.trim() };
        }

        // Standard Styles
        if (text.includes('bigger') || text.includes('larger')) {
            if (text.includes('text') || text.includes('title')) return { action: 'edit', field: 'typographySize', value: 'large' };
            if (text.includes('logo')) return { action: 'edit', field: 'logoSize', value: 'large' };
        }

        if (text.includes('smaller')) {
            if (text.includes('text') || text.includes('title')) return { action: 'edit', field: 'typographySize', value: 'small' };
        }

        if (text.includes('background') || text.includes('color')) {
            const newColor = this.colorKeywords.find(c => text.includes(c));
            if (newColor) return { action: 'edit', field: 'backgroundColor', value: newColor };
        }

        if (text.includes('add') || text.includes('include') || text.includes('more')) {
            const newElement = this.elementKeywords.find(e => text.includes(e));
            if (newElement) return { action: 'edit', field: 'addDecoration', value: newElement };
        }

        if (text.includes('font') || text.includes('text style')) {
            if (text.includes('elegant')) return { action: 'edit', field: 'typography', value: 'elegant' };
            if (text.includes('bold')) return { action: 'edit', field: 'typography', value: 'bold' };
            if (text.includes('modern')) return { action: 'edit', field: 'typography', value: 'modern' };
        }

        return { error: "I didn't fully understand that. Could you explain the change you want?" };
    }

    _getColorsForTheme(theme) {
        const themeColors = {
            'wedding': ['#fdfbfb', '#ebedee', '#d4af37'],
            'corporate': ['#ffffff', '#0052cc', '#172b4d'],
            'party': ['#ff007f', '#7928ca', '#ff4d4d'],
            'birthday': ['#ffecd2', '#fcb69f', '#ff9a9e'],
            'tech': ['#0f2027', '#203a43', '#2c5364'],
            'modern': this.defaultColors
        };
        return themeColors[theme] || this.defaultColors;
    }

    _extractTitle(text, theme) {
        if (text.includes("women's day")) return "Happy Women's Day";
        if (theme === 'wedding') return "Save the Date";
        if (theme === 'corporate') return "Business Conference 2026";
        if (theme === 'birthday') return "Happy Birthday!";
        if (theme === 'party') return "Summer Party";
        return "Special Event";
    }
}

module.exports = new ChatProcessor();
