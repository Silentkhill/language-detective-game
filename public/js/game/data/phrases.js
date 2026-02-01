/**
 * Language phrases organized by language and difficulty level.
 * Used for the Language Gate system — NPCs challenge players to speak these.
 *
 * Each phrase has:
 *   foreign: The phrase in the target language
 *   english: English translation
 *   phonetic: Simplified pronunciation guide
 *   difficulty: 'word' | 'phrase' | 'sentence'
 */

const PHRASES = {
    'fr-FR': {
        word: [
            { foreign: 'Bonjour', english: 'Hello', phonetic: 'bon-ZHOOR' },
            { foreign: 'Merci', english: 'Thank you', phonetic: 'mair-SEE' },
            { foreign: 'Oui', english: 'Yes', phonetic: 'WEE' },
            { foreign: 'Non', english: 'No', phonetic: 'NOH' },
            { foreign: 'S\'il vous plaît', english: 'Please', phonetic: 'seel-voo-PLEH' },
            { foreign: 'Au revoir', english: 'Goodbye', phonetic: 'oh-ruh-VWAHR' },
            { foreign: 'Excusez-moi', english: 'Excuse me', phonetic: 'ex-koo-zay-MWAH' },
            { foreign: 'Détective', english: 'Detective', phonetic: 'day-tek-TEEV' }
        ],
        phrase: [
            { foreign: 'Bonjour, je suis détective', english: 'Hello, I am a detective', phonetic: 'bon-ZHOOR, zhuh SWEE day-tek-TEEV' },
            { foreign: 'Merci beaucoup', english: 'Thank you very much', phonetic: 'mair-SEE boh-KOO' },
            { foreign: 'Comment allez-vous', english: 'How are you', phonetic: 'koh-MOH-tah-lay-VOO' },
            { foreign: 'Je cherche quelqu\'un', english: 'I am looking for someone', phonetic: 'zhuh SHAIRSH kel-KUHN' },
            { foreign: 'Avez-vous vu', english: 'Have you seen', phonetic: 'ah-vay-VOO voo' },
            { foreign: 'C\'est très important', english: 'It is very important', phonetic: 'say TREH zam-por-TOHN' }
        ],
        sentence: [
            { foreign: 'Bonjour, je cherche quelqu\'un', english: 'Hello, I am looking for someone', phonetic: 'bon-ZHOOR, zhuh SHAIRSH kel-KUHN' },
            { foreign: 'Avez-vous vu une personne suspecte', english: 'Have you seen a suspicious person', phonetic: 'ah-vay-VOO voo oon pair-SOHN soo-SPEKT' },
            { foreign: 'Pouvez-vous m\'aider s\'il vous plaît', english: 'Can you help me please', phonetic: 'poo-vay-VOO may-DAY seel-voo-PLEH' },
            { foreign: 'Je suis un détective et j\'ai besoin de votre aide', english: 'I am a detective and I need your help', phonetic: 'zhuh SWEE uhn day-tek-TEEV ay zhay buh-ZWAN duh VOH-truh ED' }
        ]
    },
    'ja-JP': {
        word: [
            { foreign: 'Konnichiwa', english: 'Hello', phonetic: 'koh-NEE-chee-wah' },
            { foreign: 'Arigatou', english: 'Thank you', phonetic: 'ah-ree-GAH-toh' },
            { foreign: 'Hai', english: 'Yes', phonetic: 'HIGH' },
            { foreign: 'Iie', english: 'No', phonetic: 'EE-eh' },
            { foreign: 'Sumimasen', english: 'Excuse me', phonetic: 'soo-mee-mah-SEN' },
            { foreign: 'Sayonara', english: 'Goodbye', phonetic: 'sah-yoh-NAH-rah' },
            { foreign: 'Onegaishimasu', english: 'Please', phonetic: 'oh-neh-GUY-shee-mahs' },
            { foreign: 'Tantei', english: 'Detective', phonetic: 'TAHN-tay' }
        ],
        phrase: [
            { foreign: 'Konnichiwa, watashi wa tantei desu', english: 'Hello, I am a detective', phonetic: 'koh-NEE-chee-wah, wah-TAH-shee wah TAHN-tay DES' },
            { foreign: 'Arigatou gozaimasu', english: 'Thank you very much', phonetic: 'ah-ree-GAH-toh goh-ZAI-mahs' },
            { foreign: 'Hito wo sagashite imasu', english: 'I am looking for someone', phonetic: 'hee-TOH woh sah-GAH-shee-teh ee-MAHS' },
            { foreign: 'Tasukete kudasai', english: 'Please help me', phonetic: 'tah-soo-KEH-teh koo-dah-SAI' }
        ],
        sentence: [
            { foreign: 'Ayashii hito wo mimashita ka', english: 'Have you seen a suspicious person', phonetic: 'ah-YAH-shee hee-TOH woh mee-MAH-shee-tah kah' },
            { foreign: 'Watashi wa tantei desu, tasukete kudasai', english: 'I am a detective, please help me', phonetic: 'wah-TAH-shee wah TAHN-tay DES, tah-soo-KEH-teh koo-dah-SAI' }
        ]
    },
    'es-MX': {
        word: [
            { foreign: 'Hola', english: 'Hello', phonetic: 'OH-lah' },
            { foreign: 'Gracias', english: 'Thank you', phonetic: 'GRAH-see-ahs' },
            { foreign: 'Sí', english: 'Yes', phonetic: 'SEE' },
            { foreign: 'No', english: 'No', phonetic: 'NOH' },
            { foreign: 'Por favor', english: 'Please', phonetic: 'por-fah-VOR' },
            { foreign: 'Adiós', english: 'Goodbye', phonetic: 'ah-dee-OHS' },
            { foreign: 'Disculpe', english: 'Excuse me', phonetic: 'dees-KOOL-peh' },
            { foreign: 'Detective', english: 'Detective', phonetic: 'deh-tek-TEE-veh' }
        ],
        phrase: [
            { foreign: 'Hola, soy detective', english: 'Hello, I am a detective', phonetic: 'OH-lah, soy deh-tek-TEE-veh' },
            { foreign: 'Muchas gracias', english: 'Thank you very much', phonetic: 'MOO-chahs GRAH-see-ahs' },
            { foreign: 'Busco a alguien', english: 'I am looking for someone', phonetic: 'BOOS-koh ah AHL-gee-en' },
            { foreign: '¿Puede ayudarme?', english: 'Can you help me?', phonetic: 'PWEH-deh ah-yoo-DAR-meh' },
            { foreign: '¿Ha visto a alguien?', english: 'Have you seen someone?', phonetic: 'ah VEES-toh ah AHL-gee-en' }
        ],
        sentence: [
            { foreign: 'Hola, soy detective y busco a alguien', english: 'Hello, I am a detective and I am looking for someone', phonetic: 'OH-lah, soy deh-tek-TEE-veh ee BOOS-koh ah AHL-gee-en' },
            { foreign: '¿Ha visto a una persona sospechosa?', english: 'Have you seen a suspicious person?', phonetic: 'ah VEES-toh ah OO-nah pair-SOH-nah sohs-peh-CHOH-sah' },
            { foreign: 'Necesito su ayuda, por favor', english: 'I need your help, please', phonetic: 'neh-seh-SEE-toh soo ah-YOO-dah, por-fah-VOR' }
        ]
    },
    'it-IT': {
        word: [
            { foreign: 'Buongiorno', english: 'Good morning', phonetic: 'bwon-JOOR-noh' },
            { foreign: 'Grazie', english: 'Thank you', phonetic: 'GRAH-tsee-eh' },
            { foreign: 'Sì', english: 'Yes', phonetic: 'SEE' },
            { foreign: 'No', english: 'No', phonetic: 'NOH' },
            { foreign: 'Per favore', english: 'Please', phonetic: 'pair-fah-VOH-reh' },
            { foreign: 'Arrivederci', english: 'Goodbye', phonetic: 'ah-ree-veh-DAIR-chee' },
            { foreign: 'Scusi', english: 'Excuse me', phonetic: 'SKOO-zee' },
            { foreign: 'Detective', english: 'Detective', phonetic: 'deh-TEK-tee-veh' }
        ],
        phrase: [
            { foreign: 'Buongiorno, sono un detective', english: 'Good morning, I am a detective', phonetic: 'bwon-JOOR-noh, SOH-noh oon deh-TEK-tee-veh' },
            { foreign: 'Grazie mille', english: 'Thank you very much', phonetic: 'GRAH-tsee-eh MEE-leh' },
            { foreign: 'Cerco qualcuno', english: 'I am looking for someone', phonetic: 'CHAIR-koh kwahl-KOO-noh' },
            { foreign: 'Può aiutarmi?', english: 'Can you help me?', phonetic: 'PWOH eye-oo-TAR-mee' }
        ],
        sentence: [
            { foreign: 'Buongiorno, cerco una persona sospetta', english: 'Good morning, I am looking for a suspicious person', phonetic: 'bwon-JOOR-noh, CHAIR-koh OO-nah pair-SOH-nah sohs-PET-tah' },
            { foreign: 'Ha visto qualcuno di sospetto?', english: 'Have you seen anyone suspicious?', phonetic: 'ah VEE-stoh kwahl-KOO-noh dee sohs-PET-toh' },
            { foreign: 'Sono un detective e ho bisogno del suo aiuto', english: 'I am a detective and I need your help', phonetic: 'SOH-noh oon deh-TEK-tee-veh eh oh bee-ZOH-nyoh del SOO-oh eye-OO-toh' }
        ]
    },
    'ar-SA': {
        word: [
            { foreign: 'Marhaba', english: 'Hello', phonetic: 'MAR-ha-bah' },
            { foreign: 'Shukran', english: 'Thank you', phonetic: 'SHOO-krahn' },
            { foreign: 'Na\'am', english: 'Yes', phonetic: 'NAH-ahm' },
            { foreign: 'La', english: 'No', phonetic: 'LAH' },
            { foreign: 'Min fadlak', english: 'Please', phonetic: 'min-FAHD-lahk' },
            { foreign: 'Ma\'a salama', english: 'Goodbye', phonetic: 'MAH-ah sah-LAH-mah' },
            { foreign: 'Afwan', english: 'Excuse me', phonetic: 'AHF-wahn' },
            { foreign: 'Muhariq', english: 'Detective', phonetic: 'moo-HAH-rik' }
        ],
        phrase: [
            { foreign: 'Marhaba, ana muhariq', english: 'Hello, I am a detective', phonetic: 'MAR-ha-bah, AH-nah moo-HAH-rik' },
            { foreign: 'Shukran jazilan', english: 'Thank you very much', phonetic: 'SHOO-krahn jah-ZEE-lahn' },
            { foreign: 'Abhath an shakhs', english: 'I am looking for someone', phonetic: 'AB-hath ahn SHAHKHS' },
            { foreign: 'Hal yumkinuk musa\'adati?', english: 'Can you help me?', phonetic: 'hal yoom-KEE-nook moo-SAH-ah-DAH-tee' }
        ],
        sentence: [
            { foreign: 'Marhaba, abhath an shakhs mashbuh', english: 'Hello, I am looking for a suspicious person', phonetic: 'MAR-ha-bah, AB-hath ahn SHAHKHS mash-BOOH' },
            { foreign: 'Hal ra\'ayta shakhsan mashbuhan?', english: 'Have you seen a suspicious person?', phonetic: 'hal rah-AY-tah SHAHK-sahn mash-BOO-hahn' }
        ]
    },
    'en-AU': {
        word: [
            { foreign: 'G\'day', english: 'Hello', phonetic: 'guh-DAY' },
            { foreign: 'Cheers', english: 'Thank you', phonetic: 'CHEERZ' },
            { foreign: 'Yeah', english: 'Yes', phonetic: 'YEH' },
            { foreign: 'Nah', english: 'No', phonetic: 'NAH' },
            { foreign: 'Mate', english: 'Friend', phonetic: 'MAYT' },
            { foreign: 'Hooroo', english: 'Goodbye', phonetic: 'hoo-ROO' },
            { foreign: 'Reckon', english: 'Think/believe', phonetic: 'REK-in' },
            { foreign: 'Arvo', english: 'Afternoon', phonetic: 'AR-voh' }
        ],
        phrase: [
            { foreign: 'G\'day mate, I\'m a detective', english: 'Hello friend, I am a detective', phonetic: 'guh-DAY MAYT, eyem a deh-TEK-tiv' },
            { foreign: 'Cheers mate', english: 'Thank you friend', phonetic: 'CHEERZ MAYT' },
            { foreign: 'I\'m looking for someone', english: 'I am looking for someone', phonetic: 'eyem LOOK-ing for SUM-wun' },
            { foreign: 'Can you give me a hand?', english: 'Can you help me?', phonetic: 'kan yoo giv mee a HAND' }
        ],
        sentence: [
            { foreign: 'G\'day, I reckon someone suss was around here', english: 'Hello, I think someone suspicious was around here', phonetic: 'guh-DAY, eye REK-in SUM-wun SUSS woz ah-ROUND heer' },
            { foreign: 'Have you seen anyone acting dodgy?', english: 'Have you seen anyone acting suspicious?', phonetic: 'hav yoo SEEN en-ee-wun AK-ting DOJ-ee' }
        ]
    },
    'de-DE': {
        word: [
            { foreign: 'Hallo', english: 'Hello', phonetic: 'HAH-loh' },
            { foreign: 'Danke', english: 'Thank you', phonetic: 'DAHN-keh' },
            { foreign: 'Ja', english: 'Yes', phonetic: 'YAH' },
            { foreign: 'Nein', english: 'No', phonetic: 'NINE' },
            { foreign: 'Bitte', english: 'Please', phonetic: 'BIT-teh' },
            { foreign: 'Auf Wiedersehen', english: 'Goodbye', phonetic: 'owf-VEE-der-zay-en' },
            { foreign: 'Entschuldigung', english: 'Excuse me', phonetic: 'ent-SHOOL-dee-goong' },
            { foreign: 'Detektiv', english: 'Detective', phonetic: 'deh-tek-TEEV' }
        ],
        phrase: [
            { foreign: 'Hallo, ich bin Detektiv', english: 'Hello, I am a detective', phonetic: 'HAH-loh, ikh bin deh-tek-TEEV' },
            { foreign: 'Vielen Dank', english: 'Thank you very much', phonetic: 'FEE-len DAHNK' },
            { foreign: 'Ich suche jemanden', english: 'I am looking for someone', phonetic: 'ikh ZOO-kheh YAY-mahn-den' },
            { foreign: 'Können Sie mir helfen?', english: 'Can you help me?', phonetic: 'KUH-nen zee meer HEL-fen' }
        ],
        sentence: [
            { foreign: 'Hallo, ich suche eine verdächtige Person', english: 'Hello, I am looking for a suspicious person', phonetic: 'HAH-loh, ikh ZOO-kheh EYE-neh fair-DEKH-tee-geh pair-ZOHN' },
            { foreign: 'Haben Sie jemanden Verdächtiges gesehen?', english: 'Have you seen anyone suspicious?', phonetic: 'HAH-ben zee YAY-mahn-den fair-DEKH-tee-ges geh-ZAY-en' }
        ]
    },
    'ko-KR': {
        word: [
            { foreign: 'Annyeonghaseyo', english: 'Hello', phonetic: 'ahn-nyong-hah-SAY-yoh' },
            { foreign: 'Gamsahamnida', english: 'Thank you', phonetic: 'gahm-sah-HAHM-nee-dah' },
            { foreign: 'Ne', english: 'Yes', phonetic: 'NEH' },
            { foreign: 'Aniyo', english: 'No', phonetic: 'ah-NEE-yoh' },
            { foreign: 'Juseyo', english: 'Please (give me)', phonetic: 'joo-SAY-yoh' },
            { foreign: 'Annyeonghi gaseyo', english: 'Goodbye', phonetic: 'ahn-nyong-hee gah-SAY-yoh' },
            { foreign: 'Sillyehamnida', english: 'Excuse me', phonetic: 'sheel-yeh-HAHM-nee-dah' },
            { foreign: 'Hyeongsa', english: 'Detective', phonetic: 'HYUNG-sah' }
        ],
        phrase: [
            { foreign: 'Annyeonghaseyo, jeoneun hyeongsa imnida', english: 'Hello, I am a detective', phonetic: 'ahn-nyong-hah-SAY-yoh, juh-NEUN HYUNG-sah eem-NEE-dah' },
            { foreign: 'Daedanhi gamsahamnida', english: 'Thank you very much', phonetic: 'day-DAHN-hee gahm-sah-HAHM-nee-dah' },
            { foreign: 'Nugungareul chatgo isseoyo', english: 'I am looking for someone', phonetic: 'noo-GOONG-ah-reul CHAHT-goh ee-SUH-yoh' }
        ],
        sentence: [
            { foreign: 'Susanghan saram eul bon jeok isseoyo?', english: 'Have you seen a suspicious person?', phonetic: 'soo-SAHNG-hahn SAH-rahm eul bohn juhk ee-SUH-yoh' },
            { foreign: 'Jeoneun hyeongsa imnida, dowajuseyo', english: 'I am a detective, please help me', phonetic: 'juh-NEUN HYUNG-sah eem-NEE-dah, DOH-wah-joo-SAY-yoh' }
        ]
    }
};

/**
 * Get a random phrase for a given language and difficulty.
 * @param {string} langCode - e.g. 'fr-FR'
 * @param {string} complexity - 'word', 'phrase', or 'sentence'
 * @returns {object} { foreign, english, phonetic, difficulty }
 */
function getRandomPhrase(langCode, complexity) {
    const langPhrases = PHRASES[langCode];
    if (!langPhrases) return null;

    // Fall back to simpler complexity if requested level doesn't exist
    let pool = langPhrases[complexity];
    if (!pool || pool.length === 0) {
        if (complexity === 'sentence') pool = langPhrases['phrase'];
        if (!pool || pool.length === 0) pool = langPhrases['word'];
    }

    const phrase = pool[Math.floor(Math.random() * pool.length)];
    return { ...phrase, difficulty: complexity };
}

/**
 * Get complexity based on case difficulty setting
 */
function getComplexityForDifficulty(difficulty) {
    switch (difficulty) {
        case 'tutorial': return 'word';
        case 'easy': return 'phrase';
        case 'medium': return 'sentence';
        case 'hard': return 'sentence';
        default: return 'word';
    }
}

/**
 * Get accuracy threshold for a given difficulty
 */
function getAccuracyThreshold(difficulty, teacherThreshold) {
    const base = teacherThreshold || 60;
    switch (difficulty) {
        case 'tutorial': return Math.max(base - 10, 30);
        case 'easy': return Math.max(base - 5, 35);
        case 'medium': return base;
        case 'hard': return Math.min(base + 10, 90);
        default: return base;
    }
}
