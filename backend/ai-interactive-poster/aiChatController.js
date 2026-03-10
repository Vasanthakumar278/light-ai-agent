const express = require('express');
const router = express.Router();
const chatProcessor = require('./chatProcessor');
const posterGenerator = require('./posterGenerator');
const posterEditor = require('./posterEditor');
const historyManager = require('./posterHistory');

// Generate unique session ID middleware
const getSessionId = (req) => {
    return req.headers['x-session-id'] || 'default_session_1'; // Ideally passed from frontend
};

/**
 * Handle a chat prompt from the user
 * POST /api/interactive-poster/chat
 */
router.post('/chat', (req, res) => {
    try {
        const { message, isGeneratingNew } = req.body;
        const sessionId = getSessionId(req);

        let posterState = historyManager.getCurrentPoster(sessionId);
        let currentNeedNew = isGeneratingNew || !posterState;

        console.log(`[AI Chat] Session: ${sessionId} | Msg: "${message}" | Generating New: ${currentNeedNew}`);

        // 1. Parse the natural language prompt
        let instruction;
        if (currentNeedNew) {
            instruction = chatProcessor.parseGenerationPrompt(message);
        } else {
            instruction = chatProcessor.parseEditPrompt(message, posterState);
        }

        // Handle unparsed errors
        if (instruction.error) {
            return res.status(200).json({
                success: false,
                aiResponse: instruction.error,
                poster: posterState || null,
                suggestions: ["Try explaining colors?", "Want to change the theme?"]
            });
        }

        // 2. Generate or Edit 
        let updatedPoster;
        let aiMessage = "";

        if (instruction.action === 'generate') {
            updatedPoster = posterGenerator.generate(instruction.parameters);
            aiMessage = `I've created a new ${instruction.parameters.theme} poster for you! How does the layout and color scheme look?`;
        } else if (instruction.action === 'edit') {
            updatedPoster = posterEditor.applyEdit(posterState, instruction);
            aiMessage = `I updated the ${instruction.field}. What would you like to tweak next?`;
        }

        // 3. Save to history
        historyManager.pushState(sessionId, updatedPoster);

        // 4. Determine Smart Suggestions
        const suggestions = [];
        if (!updatedPoster.decorations || updatedPoster.decorations.length === 0) suggestions.push("Add some flowers?");
        if (updatedPoster.background.type === 'solid') suggestions.push("Try a gradient background?");
        suggestions.push("Make the text bigger?");

        return res.status(200).json({
            success: true,
            aiResponse: aiMessage,
            poster: updatedPoster,
            suggestions: suggestions
        });

    } catch (error) {
        console.error('Error processing AI chat:', error);
        return res.status(500).json({ error: 'Failed to process AI request', message: error.message });
    }
});

/**
 * Handle Undo command
 * POST /api/interactive-poster/undo
 */
router.post('/undo', (req, res) => {
    const sessionId = getSessionId(req);
    const previousState = historyManager.undo(sessionId);

    if (previousState) {
        res.status(200).json({ success: true, aiResponse: "Reverted to the previous version.", poster: previousState });
    } else {
        // Find current state to just return without undoing further if at 0
        const current = historyManager.getCurrentPoster(sessionId);
        res.status(400).json({ success: false, aiResponse: "Can't undo any further.", poster: current || null });
    }
});

/**
 * Mock Export / Save
 * POST /api/interactive-poster/export
 */
router.post('/export', (req, res) => {
    const sessionId = getSessionId(req);
    const posterState = historyManager.getCurrentPoster(sessionId);

    if (!posterState) {
        return res.status(400).json({ error: 'No active poster to export' });
    }

    // Usually you would convert to image here via Puppeteer or Canvas, 
    // for this feature we will return a success state to complete the flow.
    res.status(200).json({ success: true, message: 'Poster successfully exported!', exportedData: posterState });
});

module.exports = router;
