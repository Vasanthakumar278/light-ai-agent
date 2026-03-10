/**
 * ai-interactive-poster/posterHistory.js
 * In-memory state manager for interactive poster sessions. Features history arrays for undo/redo per session.
 */

class PosterHistory {
    constructor() {
        this.sessions = new Map(); // sessionId -> { history: [posterStates], pointer: index }
    }

    /**
     * Initialize a new session
     */
    startSession(sessionId, initialPoster) {
        this.sessions.set(sessionId, {
            history: [initialPoster],
            pointer: 0
        });
    }

    /**
     * Save a new poster state to the session history
     */
    pushState(sessionId, newPoster) {
        if (!this.sessions.has(sessionId)) {
            this.startSession(sessionId, newPoster);
            return;
        }

        const session = this.sessions.get(sessionId);

        // If we've undone steps, trim the future history before pushing a new action
        if (session.pointer < session.history.length - 1) {
            session.history = session.history.slice(0, session.pointer + 1);
        }

        session.history.push(newPoster);

        // Cap memory to 30 histories per session
        if (session.history.length > 30) {
            session.history.shift();
        } else {
            session.pointer++;
        }
    }

    /**
     * Gets the current poster state for a session
     */
    getCurrentPoster(sessionId) {
        const session = this.sessions.get(sessionId);
        if (!session) return null;
        return session.history[session.pointer];
    }

    /**
     * Revert to immediately previous state
     */
    undo(sessionId) {
        const session = this.sessions.get(sessionId);
        if (!session || session.pointer === 0) return null; // Can't undo further

        session.pointer--;
        return session.history[session.pointer];
    }

    /**
     * Go forward to previously undone state
     */
    redo(sessionId) {
        const session = this.sessions.get(sessionId);
        if (!session || session.pointer >= session.history.length - 1) return null; // Can't redo further

        session.pointer++;
        return session.history[session.pointer];
    }
}

module.exports = new PosterHistory();
