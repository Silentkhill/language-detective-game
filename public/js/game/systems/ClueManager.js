/**
 * Clue Manager System
 * Tracks found clues, updates the notebook, and manages the suspect sketch.
 */

class ClueManager {
    constructor() {
        this.appearanceClues = {};  // { category: { text, city } }
        this.destinationClues = [];  // [{ text, city }]
        this.totalCluesFound = 0;
    }

    /**
     * Add an appearance clue
     * @returns {boolean} True if this is a new clue
     */
    addAppearanceClue(category, text, cityName) {
        if (this.appearanceClues[category]) return false; // Already have this category

        this.appearanceClues[category] = { text, city: cityName };
        this.totalCluesFound++;
        this._updateNotebookUI();
        return true;
    }

    /**
     * Add a destination clue
     * @returns {boolean} True if this is a new clue
     */
    addDestinationClue(text, cityName) {
        // Check for duplicates
        if (this.destinationClues.some(c => c.text === text)) return false;

        this.destinationClues.push({ text, city: cityName });
        this.totalCluesFound++;
        this._updateNotebookUI();
        return true;
    }

    /**
     * Get all clues as a flat array
     */
    getAllClues() {
        const clues = [];

        for (const [category, clue] of Object.entries(this.appearanceClues)) {
            clues.push({
                type: 'appearance',
                category,
                text: clue.text,
                city: clue.city
            });
        }

        for (const clue of this.destinationClues) {
            clues.push({
                type: 'destination',
                text: clue.text,
                city: clue.city
            });
        }

        return clues;
    }

    /**
     * Get the number of appearance trait categories discovered
     */
    getAppearanceProgress() {
        const total = 5; // hairColor, hairStyle, clothing, accessory, build
        const found = Object.keys(this.appearanceClues).length;
        return { found, total };
    }

    /**
     * Update the HTML notebook UI
     */
    _updateNotebookUI() {
        // Appearance clues list
        const appearanceList = document.getElementById('appearance-clues');
        if (appearanceList) {
            appearanceList.innerHTML = '';
            const categoryLabels = {
                hairColor: 'Hair Color',
                hairStyle: 'Hair Style',
                clothing: 'Clothing',
                accessory: 'Accessory',
                build: 'Build'
            };

            for (const [category, clue] of Object.entries(this.appearanceClues)) {
                const li = document.createElement('li');
                li.innerHTML = `
                    <span class="clue-category">${categoryLabels[category] || category}</span>
                    ${clue.text} <em>(from ${clue.city})</em>
                `;
                appearanceList.appendChild(li);
            }

            if (Object.keys(this.appearanceClues).length === 0) {
                const li = document.createElement('li');
                li.textContent = 'No appearance clues yet. Talk to NPCs in the correct cities!';
                li.style.color = 'var(--text-dim)';
                appearanceList.appendChild(li);
            }
        }

        // Destination clues list
        const destList = document.getElementById('destination-clues');
        if (destList) {
            destList.innerHTML = '';
            for (const clue of this.destinationClues) {
                const li = document.createElement('li');
                li.innerHTML = `
                    <span class="clue-category">Lead from ${clue.city}</span>
                    ${clue.text}
                `;
                destList.appendChild(li);
            }

            if (this.destinationClues.length === 0) {
                const li = document.createElement('li');
                li.textContent = 'No destination clues yet.';
                li.style.color = 'var(--text-dim)';
                destList.appendChild(li);
            }
        }

        // Update sketch
        this._updateSketch();
    }

    /**
     * Update suspect sketch visualization
     */
    _updateSketch() {
        const silhouette = document.getElementById('sketch-silhouette');
        const details = document.getElementById('sketch-details');
        if (!silhouette || !details) return;

        const progress = this.getAppearanceProgress();

        if (progress.found === 0) {
            silhouette.textContent = '? ? ?';
            details.innerHTML = '<p style="color: var(--text-dim);">No clues gathered yet...</p>';
            return;
        }

        // Build a text-based sketch (will be replaced with actual art later)
        const lines = [];
        if (this.appearanceClues.build) {
            lines.push(`Build: ${this.appearanceClues.build.text}`);
        }
        if (this.appearanceClues.hairColor || this.appearanceClues.hairStyle) {
            const hair = [];
            if (this.appearanceClues.hairStyle) hair.push(this.appearanceClues.hairStyle.text);
            if (this.appearanceClues.hairColor) hair.push(this.appearanceClues.hairColor.text);
            lines.push(`Hair: ${hair.join(' ')}`);
        }
        if (this.appearanceClues.clothing) {
            lines.push(`Clothing: ${this.appearanceClues.clothing.text}`);
        }
        if (this.appearanceClues.accessory) {
            lines.push(`Accessory: ${this.appearanceClues.accessory.text}`);
        }

        silhouette.textContent = `${progress.found}/${progress.total} traits`;
        details.innerHTML = lines.map(l => `<p style="margin-bottom: 6px; font-size: 13px;">${l}</p>`).join('');
    }

    /**
     * Reset for a new case
     */
    reset() {
        this.appearanceClues = {};
        this.destinationClues = [];
        this.totalCluesFound = 0;
        this._updateNotebookUI();
    }
}

// Global instance
window.clueManager = new ClueManager();
