/**
 * Case Generator System
 * Creates cases with criminal profiles, city chains, and NPC clue assignments.
 */

class CaseGenerator {
    /**
     * Generate a complete case
     * @param {number} caseNumber - Case number (1-based)
     * @param {string[]} targetLanguages - e.g. ['fr-FR', 'es-MX']
     * @returns {object} Complete case definition
     */
    static generate(caseNumber, targetLanguages) {
        const difficulty = CaseGenerator.getDifficulty(caseNumber);
        const config = CaseGenerator.getDifficultyConfig(difficulty);

        // Generate criminal
        const criminal = generateCriminal();
        const artifact = pickRandom(STOLEN_ARTIFACTS);

        // Build city chain (correct path)
        const cityChain = CaseGenerator.buildCityChain(
            config.cityHops,
            targetLanguages
        );

        // Generate decoy cities for each hop
        const cityChoices = CaseGenerator.buildCityChoices(cityChain);

        // Assign clues to NPCs in correct cities
        CaseGenerator.assignClues(criminal, cityChain);

        // Generate suspect lineup for accusation
        const decoys = generateDecoys(criminal, config.suspectCount - 1);
        const suspects = CaseGenerator.shuffleSuspects(criminal, decoys);

        // Timer
        const baseTime = config.timerSeconds;
        const timerMultiplier = GameState.settings?.timerMultiplier || 1.0;
        const timeLimit = Math.round(baseTime * timerMultiplier);

        return {
            caseNumber,
            difficulty,
            criminal,
            artifact,
            cityChain,       // Array of city keys (correct path)
            cityChoices,      // Array of [correct, decoy1, decoy2] per hop
            suspects,         // Shuffled array, one is the real criminal
            criminalIndex: suspects.findIndex(s => s._isReal),
            timeLimit,
            config
        };
    }

    /**
     * Determine difficulty based on case number
     */
    static getDifficulty(caseNumber) {
        if (caseNumber <= 1) return 'tutorial';
        if (caseNumber <= 3) return 'easy';
        if (caseNumber <= 6) return 'medium';
        return 'hard';
    }

    /**
     * Get configuration for a difficulty level
     */
    static getDifficultyConfig(difficulty) {
        const configs = {
            tutorial: { cityHops: 2, suspectCount: 3, timerSeconds: 720 },  // 12 min
            easy:     { cityHops: 3, suspectCount: 4, timerSeconds: 600 },  // 10 min
            medium:   { cityHops: 4, suspectCount: 5, timerSeconds: 480 },  // 8 min
            hard:     { cityHops: 4, suspectCount: 6, timerSeconds: 420 }   // 7 min
        };
        return configs[difficulty] || configs.easy;
    }

    /**
     * Build a chain of cities the criminal travels through
     * Prioritizes cities matching the target languages
     */
    static buildCityChain(hops, targetLanguages) {
        const allCities = Object.keys(CITIES);

        // Separate cities into target-language and others
        const targetCities = allCities.filter(key =>
            targetLanguages.includes(CITIES[key].speechCode)
        );
        const otherCities = allCities.filter(key =>
            !targetLanguages.includes(CITIES[key].speechCode)
        );

        // Prioritize target language cities, fill with others if needed
        const shuffledTarget = [...targetCities].sort(() => Math.random() - 0.5);
        const shuffledOther = [...otherCities].sort(() => Math.random() - 0.5);
        const pool = [...shuffledTarget, ...shuffledOther];

        const chain = [];
        for (let i = 0; i < hops && i < pool.length; i++) {
            chain.push(pool[i]);
        }

        return chain;
    }

    /**
     * For each hop in the city chain, create an array of 3 choices
     * (1 correct + 2 decoys)
     */
    static buildCityChoices(cityChain) {
        const allCities = Object.keys(CITIES);
        const choices = [];

        for (const correctCity of cityChain) {
            // Pick 2 decoy cities not in the chain
            const decoys = allCities
                .filter(key => key !== correctCity && !cityChain.includes(key))
                .sort(() => Math.random() - 0.5)
                .slice(0, 2);

            // If not enough decoys, allow chain cities that aren't the current correct
            while (decoys.length < 2) {
                const fallback = allCities.find(key =>
                    key !== correctCity && !decoys.includes(key)
                );
                if (fallback) decoys.push(fallback);
                else break;
            }

            // Shuffle correct + decoys together
            const hopChoices = [correctCity, ...decoys].sort(() => Math.random() - 0.5);
            choices.push({
                correct: correctCity,
                options: hopChoices
            });
        }

        return choices;
    }

    /**
     * Assign appearance and destination clues to NPCs in correct cities
     */
    static assignClues(criminal, cityChain) {
        const traitCategories = Object.keys(criminal.traits);
        let traitIndex = 0;

        for (let i = 0; i < cityChain.length; i++) {
            const cityKey = cityChain[i];
            const city = CITIES[cityKey];
            const isLastCity = i === cityChain.length - 1;
            const nextCity = !isLastCity ? cityChain[i + 1] : null;

            // Assign clues to first 2 NPCs in the city
            for (let n = 0; n < Math.min(2, city.npcs.length); n++) {
                const npc = city.npcs[n];

                // Appearance clue
                if (traitIndex < traitCategories.length) {
                    const category = traitCategories[traitIndex];
                    npc.dialog.clueAppearance = {
                        category,
                        text: generateClueText(criminal, category)
                    };
                    traitIndex++;
                }

                // Destination clue (not on last city)
                if (!isLastCity && nextCity) {
                    const nextCityData = CITIES[nextCity];
                    npc.dialog.clueDestination = {
                        text: `They mentioned heading to ${nextCityData.hint}.`
                    };
                }
            }

            // Third NPC gets a secondary appearance clue if available
            if (city.npcs.length > 2 && traitIndex < traitCategories.length) {
                const category = traitCategories[traitIndex];
                city.npcs[2].dialog.clueAppearance = {
                    category,
                    text: generateClueText(criminal, category)
                };
                traitIndex++;
            }
        }
    }

    /**
     * Shuffle criminal into suspects array
     */
    static shuffleSuspects(criminal, decoys) {
        const criminalSuspect = {
            ...criminal,
            _isReal: true,
            description: getSuspectDescription(criminal)
        };

        const suspects = [
            criminalSuspect,
            ...decoys.map(d => ({
                ...d,
                _isReal: false,
                description: getSuspectDescription(d)
            }))
        ];

        // Shuffle
        for (let i = suspects.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [suspects[i], suspects[j]] = [suspects[j], suspects[i]];
        }

        return suspects;
    }
}
