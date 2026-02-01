/**
 * Criminal trait system for generating unique suspects per case.
 * Each case generates one criminal with a unique combo of traits.
 * Suspects in the lineup share SOME traits but only one matches ALL clues.
 */

const CRIMINAL_TRAITS = {
    hairColor: [
        { value: 'black', label: 'black hair' },
        { value: 'blonde', label: 'blonde hair' },
        { value: 'red', label: 'red hair' },
        { value: 'brown', label: 'brown hair' },
        { value: 'white', label: 'white hair' },
        { value: 'blue', label: 'blue-dyed hair' }
    ],
    hairStyle: [
        { value: 'short', label: 'short' },
        { value: 'long', label: 'long' },
        { value: 'curly', label: 'curly' },
        { value: 'bald', label: 'bald' },
        { value: 'ponytail', label: 'in a ponytail' },
        { value: 'spiky', label: 'spiky' }
    ],
    clothing: [
        { value: 'blue_coat', label: 'a long blue coat' },
        { value: 'red_jacket', label: 'a red leather jacket' },
        { value: 'green_hoodie', label: 'a green hoodie' },
        { value: 'black_suit', label: 'a black suit' },
        { value: 'yellow_scarf', label: 'a bright yellow scarf' },
        { value: 'purple_cape', label: 'a purple cape' },
        { value: 'striped_shirt', label: 'a striped shirt' },
        { value: 'brown_trenchcoat', label: 'a brown trenchcoat' }
    ],
    accessory: [
        { value: 'glasses', label: 'thick glasses' },
        { value: 'hat', label: 'a wide-brimmed hat' },
        { value: 'scar', label: 'a scar on their left cheek' },
        { value: 'earring', label: 'a large gold earring' },
        { value: 'tattoo', label: 'a tattoo on their neck' },
        { value: 'eyepatch', label: 'an eye patch' },
        { value: 'monocle', label: 'a monocle' },
        { value: 'bandana', label: 'a colorful bandana' }
    ],
    build: [
        { value: 'tall', label: 'tall' },
        { value: 'short', label: 'short' },
        { value: 'thin', label: 'thin' },
        { value: 'heavy', label: 'heavy-set' },
        { value: 'muscular', label: 'muscular' },
        { value: 'average', label: 'average build' }
    ]
};

// Criminal aliases — randomly assigned for flavor
const CRIMINAL_ALIASES = [
    'The Shadow',
    'The Fox',
    'The Phantom',
    'The Whisper',
    'The Chameleon',
    'The Viper',
    'The Ghost',
    'The Raven',
    'Silver Tongue',
    'The Jackal',
    'Nightshade',
    'The Magpie',
    'Quickfingers',
    'The Sphinx',
    'The Cobra'
];

// Stolen artifact names — the crime for each case
const STOLEN_ARTIFACTS = [
    { name: 'The Rosetta Stone Replica', description: 'a priceless replica of the Rosetta Stone' },
    { name: 'The Universal Dictionary', description: 'an ancient dictionary containing every language ever spoken' },
    { name: 'The Babel Scroll', description: 'a mythical scroll said to grant the power of all languages' },
    { name: 'The Golden Tongue', description: 'a golden statue representing the gift of language' },
    { name: 'The Polyglot Crown', description: 'a crown worn by the legendary master of languages' },
    { name: 'The Translation Stone', description: 'a magical stone that translates any language instantly' },
    { name: 'The Voice Crystal', description: 'a crystal that records and replays any spoken language' },
    { name: 'The Alphabet Amulet', description: 'an amulet inscribed with the first letters of every alphabet' },
    { name: 'The Linguist\'s Compass', description: 'a compass that points toward any spoken language' },
    { name: 'The Whispering Map', description: 'an ancient map that speaks directions in forgotten tongues' }
];

/**
 * Pick a random item from an array
 */
function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Pick a random item from an array, excluding specified values
 */
function pickRandomExcluding(arr, excludeValues) {
    const filtered = arr.filter(item => !excludeValues.includes(item.value));
    if (filtered.length === 0) return pickRandom(arr);
    return filtered[Math.floor(Math.random() * filtered.length)];
}

/**
 * Generate a criminal profile with random traits
 */
function generateCriminal() {
    return {
        alias: pickRandom(CRIMINAL_ALIASES),
        traits: {
            hairColor: pickRandom(CRIMINAL_TRAITS.hairColor),
            hairStyle: pickRandom(CRIMINAL_TRAITS.hairStyle),
            clothing: pickRandom(CRIMINAL_TRAITS.clothing),
            accessory: pickRandom(CRIMINAL_TRAITS.accessory),
            build: pickRandom(CRIMINAL_TRAITS.build)
        }
    };
}

/**
 * Generate decoy suspects that share SOME traits with the criminal
 * but differ in at least one trait each.
 * @param {object} criminal - The real criminal profile
 * @param {number} count - Number of decoys to generate
 */
function generateDecoys(criminal, count) {
    const decoys = [];
    const traitCategories = Object.keys(CRIMINAL_TRAITS);

    for (let i = 0; i < count; i++) {
        const decoy = { traits: {} };

        // Each decoy differs in 1-2 random traits
        const numDifferences = 1 + Math.floor(Math.random() * 2);
        const diffCategories = [];

        // Pick which categories to differ in
        const shuffled = [...traitCategories].sort(() => Math.random() - 0.5);
        for (let j = 0; j < numDifferences && j < shuffled.length; j++) {
            diffCategories.push(shuffled[j]);
        }

        // Build decoy traits
        for (const category of traitCategories) {
            if (diffCategories.includes(category)) {
                decoy.traits[category] = pickRandomExcluding(
                    CRIMINAL_TRAITS[category],
                    [criminal.traits[category].value]
                );
            } else {
                decoy.traits[category] = { ...criminal.traits[category] };
            }
        }

        decoy.alias = pickRandom(CRIMINAL_ALIASES.filter(a => a !== criminal.alias));
        decoys.push(decoy);
    }

    return decoys;
}

/**
 * Generate clue text for a given trait category from a criminal
 * These are what NPCs say when revealing clues.
 */
function generateClueText(criminal, category) {
    const trait = criminal.traits[category];
    switch (category) {
        case 'hairColor':
            return `They had ${trait.label}.`;
        case 'hairStyle':
            if (trait.value === 'bald') return 'They were bald — no hair at all!';
            return `Their hair was ${trait.label}.`;
        case 'clothing':
            return `They were wearing ${trait.label}.`;
        case 'accessory':
            return `I noticed they had ${trait.label}.`;
        case 'build':
            return `They were ${trait.label}.`;
        default:
            return `I noticed something about their ${category}.`;
    }
}

/**
 * Get a description string for a suspect (used in lineup)
 */
function getSuspectDescription(suspect) {
    const t = suspect.traits;
    const parts = [];

    if (t.build) parts.push(t.build.label);
    if (t.hairStyle && t.hairStyle.value !== 'bald') {
        parts.push(`${t.hairStyle.label} ${t.hairColor.label}`);
    } else if (t.hairStyle && t.hairStyle.value === 'bald') {
        parts.push('bald');
    }

    if (t.clothing) parts.push(`wearing ${t.clothing.label}`);
    if (t.accessory) parts.push(`with ${t.accessory.label}`);

    return parts.join(', ');
}
