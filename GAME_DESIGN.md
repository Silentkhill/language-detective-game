# Language Detective: Global Mystery — Game Design Document

## Overview

An educational 2D top-down adventure game where students play as a language detective chasing a criminal across the world. Students must speak foreign languages to interact with NPCs, gather clues about the criminal's appearance and destination, and ultimately identify and accuse the correct suspect before time runs out.

**Target audience:** Students in language-learning classrooms
**Platform:** Web browser (online access)
**Engine:** Phaser 3
**Backend:** Firebase (Auth, Firestore, Hosting)
**Speech:** Web Speech API (free) with upgrade path to Google Cloud Speech-to-Text

---

## Tech Stack

| Layer | Technology | Cost |
|---|---|---|
| Game Engine | Phaser 3 (via CDN/npm) | Free |
| Frontend UI | Vanilla JS + HTML/CSS (dashboards) | Free |
| Backend | Node.js + Express | Free |
| Database | Firebase Firestore | Free tier (50K reads/20K writes per day) |
| Auth | Firebase Auth (email/password) | Free tier (unlimited users) |
| Speech Recognition | Web Speech API → upgradable to Google Cloud Speech-to-Text | Free → $0.006/15sec |
| Multilingual Speech | Web Speech API lang param (fr-FR, ja-JP, es-ES, it-IT, ar-SA, en-AU) | Free |
| Hosting | Firebase Hosting | Free tier (10GB transfer/month) |
| Art Style | Pixel art (16-bit RPG style) | Free assets + generated |

---

## Core Gameplay Loop

```
CASE START
    ↓
INTRO CINEMATIC
  Detective Chief briefs player on stolen language artifact
  Gives 1 vague clue about criminal + hint toward first city
    ↓
WORLD MAP → Pick 1 of 3 cities
    ↓                    ↓
CORRECT CITY          WRONG CITY
  NPCs confirm         NPCs confused
  criminal sighting     no useful clues
  Give appearance +     Time wasted
  destination clues     Language practice
                        still happens
    ↓                    ↓
    ←←←←←←←←←←←←←←←←←←←
    ↓
WORLD MAP → Pick 1 of 3 cities (new set based on destination clue)
    ↓
... repeat 3-4 city hops per case ...
    ↓
FINAL LOCATION → Accusation Phase
  Suspect lineup (3-6 suspects)
  Player picks based on gathered clues
    ↓
WIN (correct ID + time remaining)
LOSE (wrong ID or timer expired)
```

---

## Intro Cinematic

- Detective Chief appears as animated pixel art portrait
- Typewriter-style text briefing
- Stolen artifact theme (e.g., "The Rosetta Stone replica", "The Universal Dictionary")
- Initial intel: 1 vague clue about criminal + hint toward first correct city
- Example: *"We received a tip — the suspect was spotted near a city famous for its pastries and a very tall iron structure."*
- Press ENTER or click to advance dialog

---

## World Map Phase

- Stylized pixel art world map (full screen)
- 3 city pins light up as selectable options
- 1 is correct (where criminal went), 2 are decoys
- Student clicks a city pin to travel
- Travel animation (plane/dotted line moving across map)
- Wrong choice costs time but student can still explore and learn language

---

## City Exploration (WASD Movement)

- Top-down pixel art city scene
- Player character moves with WASD keys
- Camera follows player
- Collision with walls, buildings, obstacles
- 2-3 NPCs placed at fixed positions with idle animations
- Proximity indicator appears when near an NPC (e.g., "Press E to talk")
- Environmental details matching the city (Eiffel Tower in Paris, etc.)

---

## NPC Interaction — Language Gate System

### Interaction Phases

**Phase 1 — NPC Greeting**
NPC speaks in local language with subtitles displayed:
> *"Bonjour! Comment puis-je vous aider?"* (Hello! How can I help you?)

**Phase 2 — Language Challenge**
A prompt appears asking the player to speak in the target language:

```
┌─────────────────────────────────────┐
│  Say: "Bonjour, je cherche quelqu'un"│
│  (Hello, I am looking for someone)   │
│                                      │
│  🎤 Hold SPACE to speak              │
│  Accuracy needed: ██████░░░░ 60%     │
└─────────────────────────────────────┘
```

**Phase 3 — Result**

| Accuracy | Outcome |
|---|---|
| Above threshold | NPC impressed, gives full clue + bonus detail |
| Close but below | NPC says "Almost! Try again" — retry with no penalty |
| Way below / skipped | NPC gives shrug, only vague hint, no real clue |

### Practice Mode (Press P)

- NPC says phrase slowly, word by word, highlighted as spoken
- Player can practice each word individually — no penalty, no timer drain
- Simplified phonetic pronunciation guide displayed
- Example: "Bonjour" → "bon-ZHOOR"
- Exit practice mode to do real attempt

### Difficulty Scaling

| Case Level | Phrase Type | Example | Accuracy Needed |
|---|---|---|---|
| Tutorial | Single word | "Bonjour" | 50% |
| Easy | 2-3 word greeting | "Bonjour, merci" | 55% |
| Medium | Short sentence | "Bonjour, je cherche quelqu'un" | 60% |
| Hard | Full question | "Avez-vous vu une personne suspecte?" | 70% |

---

## Correct City vs Wrong City

### Correct City NPCs
- Confirm they saw someone suspicious
- Provide **appearance clues**: "I saw someone with red curly hair and a long blue coat"
- Provide **destination clues**: "They mentioned catching a train heading east"
- Full clue only given if language challenge passed

### Wrong City NPCs
- Language challenge still happens (learning continues)
- But when asked about criminal: "A thief? I haven't seen anyone like that around here."
- No appearance or destination clues given
- Time still ticks down

---

## Criminal Identity System

### Trait Pool

| Category | Possible Traits |
|---|---|
| Hair Color | Black, Blonde, Red, Brown, White |
| Hair Style | Short, Long, Curly, Bald, Ponytail |
| Clothing | Blue coat, Red jacket, Green hoodie, Black suit, Yellow scarf |
| Accessory | Glasses, Hat, Scar, Earring, Tattoo, Eye patch |
| Build | Tall, Short, Thin, Heavy |

- Each case generates a criminal with a unique combination of traits
- NPCs at correct locations each reveal 1-2 traits
- Accusation lineup shows 4-6 suspects, only one matches all gathered clues

---

## Clue Notebook

- Accessible at any time via tab/button (press `N`)
- Organized sections:
  - **Appearance Clues**: Listed by trait category
  - **Destination Clues**: Trail of where criminal went
  - **Suspect Sketch**: Silhouette that fills in as clues are found
- Sketch starts as blank silhouette → hair fills in → clothing → accessories → full picture
- Helps player make the final accusation

---

## Timer System

- Starts when case begins
- Visible on screen as a clock/progress bar
- Wrong city travel costs wasted time
- Speaking correct foreign language gives **bonus time** (incentive to learn)
- Timer thresholds:
  - 75%+ remaining: calm music
  - 50-75%: slightly urgent
  - 25-50%: tense music, visual warning
  - <25%: alarm, red pulsing border
- Time expires = criminal escapes, case failed (can retry)

### Timer Values by Case Difficulty

| Case Level | Timer | City Hops |
|---|---|---|
| Tutorial (Case 1) | 12 minutes | 2 hops |
| Easy (Cases 2-3) | 10 minutes | 3 hops |
| Medium (Cases 4-6) | 8 minutes | 4 hops |
| Hard (Cases 7+) | 7 minutes | 4 hops |

---

## Scoring System

| Action | Points |
|---|---|
| Correct city choice | +20 |
| Pass language challenge (above threshold) | +15 |
| Get full clue from NPC | +10 |
| Use practice mode then pass | +5 |
| Correct accusation | +50 |
| Time bonus (per minute remaining) | +10/min |
| Wrong city | +0 |
| Failed accusation | -20 |

---

## Case Progression

| Case # | Difficulty | Cities in Chain | Suspects in Lineup | Timer |
|---|---|---|---|---|
| 1 | Tutorial | 2 hops | 3 suspects | 12 min |
| 2-3 | Easy | 3 hops | 4 suspects | 10 min |
| 4-6 | Medium | 4 hops | 5 suspects | 8 min |
| 7+ | Hard | 4 hops | 6 suspects | 7 min |

---

## Cities / Locations

| City | Country | Language | Speech Code |
|---|---|---|---|
| Paris | France | French | fr-FR |
| Tokyo | Japan | Japanese | ja-JP |
| Mexico City | Mexico | Spanish | es-MX |
| Rome | Italy | Italian | it-IT |
| Cairo | Egypt | Arabic | ar-SA |
| Sydney | Australia | English (AU) | en-AU |
| Berlin | Germany | German | de-DE |
| Seoul | South Korea | Korean | ko-KR |
| Lisbon | Portugal | Portuguese | pt-PT |
| Mumbai | India | Hindi | hi-IN |
| Beijing | China | Mandarin | zh-CN |
| Moscow | Russia | Russian | ru-RU |

(Teacher selects which language(s) to focus on when creating the class. Cases are generated using cities for the selected language(s).)

---

## Auth & User Roles

### Student
- Email/password login (or class code + username for younger students)
- Profile: name, class, current case, score, CEFR level per language
- Can play cases, view own clue notebook, see own progress

### Teacher
- Email/password login
- Creates classes, sets target language, adjusts difficulty settings
- Views teacher dashboard

---

## Teacher Dashboard

### Class Overview
- List of students with current CEFR level (color-coded)
- Cases completed / in-progress per student
- Average accuracy per language

### Per-Student Detail
- CEFR level per language with progression history
- Cases completed, time per case, score history
- Language challenge accuracy over time (graph)
- Words/phrases attempted and success rate

### Areas of Concern (Auto-flagged)
- Student accuracy dropping over last 3 sessions
- Student stuck on same case for multiple attempts
- Student skipping practice mode and failing challenges repeatedly
- Student not progressing in CEFR level after X cases
- Low engagement (short sessions, few interactions)

### Teacher Settings per Class
- Target language(s)
- Accuracy threshold (default 60%, adjustable 40%-80%)
- Allow practice mode (on/off — can disable for assessments)
- Phrase complexity cap (words only, short phrases, full sentences)
- Timer multiplier (give more/less time)

---

## CEFR Level Tracking

| CEFR Level | Criteria in Game |
|---|---|
| Pre-A1 | Recognizes basic greetings, attempts single words, <40% accuracy |
| A1 | Can produce basic words, understands simple phrases, 40-55% accuracy, score < 100 |
| A2 | Uses vocabulary in context, completes cases with practice mode, 55-70% accuracy, score 100-300 |
| B1 | Completes cases independently, uses short sentences, 70-80% accuracy, score 300-600 |
| B2 | Rapid word recall, minimal practice mode use, full sentences, 80%+ accuracy, score 600+ |

CEFR is calculated as a rolling average of:
- Speech accuracy (40% weight)
- Phrase complexity successfully spoken (30% weight)
- Practice mode reliance — less = higher level (15% weight)
- Response speed (15% weight)

---

## Project Structure

```
language-detective-game/
├── public/                     # Static files served by Firebase Hosting
│   ├── index.html              # Main game page
│   ├── login.html              # Auth page (student/teacher)
│   ├── dashboard.html          # Teacher dashboard
│   ├── css/
│   │   ├── game.css            # Game UI styles
│   │   ├── login.css           # Auth page styles
│   │   └── dashboard.css       # Dashboard styles
│   ├── js/
│   │   ├── game/
│   │   │   ├── main.js         # Phaser game config & boot
│   │   │   ├── scenes/
│   │   │   │   ├── BootScene.js        # Asset loading
│   │   │   │   ├── IntroScene.js       # Cinematic intro
│   │   │   │   ├── MapScene.js         # World map & city selection
│   │   │   │   ├── CityScene.js        # City exploration (WASD)
│   │   │   │   ├── DialogScene.js      # NPC dialog overlay
│   │   │   │   ├── NotebookScene.js    # Clue notebook overlay
│   │   │   │   ├── AccusationScene.js  # Suspect lineup
│   │   │   │   └── ResultScene.js      # Win/lose screen
│   │   │   ├── systems/
│   │   │   │   ├── SpeechSystem.js     # Speech recognition abstraction
│   │   │   │   ├── CaseGenerator.js    # Generates cases, criminals, city chains
│   │   │   │   ├── ClueManager.js      # Tracks clues, builds suspect sketch
│   │   │   │   ├── TimerSystem.js      # Game timer with urgency states
│   │   │   │   ├── ScoreSystem.js      # Points and leveling
│   │   │   │   └── CEFRTracker.js      # CEFR level calculation
│   │   │   ├── data/
│   │   │   │   ├── cities.js           # City definitions, NPC data, phrases
│   │   │   │   ├── criminals.js        # Trait pools, suspect generation
│   │   │   │   └── phrases.js          # Language phrases by difficulty
│   │   │   └── entities/
│   │   │       ├── Player.js           # Player character (movement, animation)
│   │   │       └── NPC.js              # NPC entity (idle anim, interaction zone)
│   │   ├── auth.js             # Firebase auth logic
│   │   ├── dashboard.js        # Teacher dashboard logic
│   │   └── firebase-config.js  # Firebase initialization
│   └── assets/
│       ├── sprites/            # Character sprite sheets
│       ├── tilesets/           # Map tilesets
│       ├── maps/               # Tiled map JSON files
│       ├── portraits/          # NPC portrait art for dialog
│       ├── ui/                 # UI elements (buttons, frames, icons)
│       └── audio/              # Music and SFX
├── firebase.json               # Firebase hosting config
├── firestore.rules             # Firestore security rules
├── package.json                # Dependencies
├── GAME_DESIGN.md              # This file
└── README.md                   # Setup instructions
```

---

## Firestore Schema

### Collections

```
users/
  {userId}/
    role: "student" | "teacher"
    email: string
    displayName: string
    classId: string (for students)
    createdAt: timestamp

classes/
  {classId}/
    teacherId: string
    name: string
    targetLanguages: ["fr-FR", "es-MX"]
    settings:
      accuracyThreshold: 60
      allowPracticeMode: true
      phraseComplexity: "sentences"  // "words" | "phrases" | "sentences"
      timerMultiplier: 1.0
    createdAt: timestamp

students/
  {userId}/
    classId: string
    currentCase: number
    totalScore: number
    casesCompleted: number
    cefrLevels:
      "fr-FR": { level: "A1", score: 0.45, history: [...] }
      "es-MX": { level: "Pre-A1", score: 0.2, history: [...] }
    lastActive: timestamp

caseHistory/
  {caseId}/
    studentId: string
    caseNumber: number
    difficulty: string
    result: "win" | "lose"
    score: number
    timeRemaining: number
    citiesVisited: [{ city, correct, cluesFound }]
    languageChallenges: [{ phrase, accuracy, language, usedPractice, timestamp }]
    accusation: { suspectChosen, correct }
    startedAt: timestamp
    completedAt: timestamp

concerns/
  {concernId}/
    studentId: string
    classId: string
    type: "accuracy_drop" | "stuck" | "skipping_practice" | "no_progression" | "low_engagement"
    details: string
    detectedAt: timestamp
    resolved: boolean
```

---

## Build & Development Status

### Completed
- [x] Game design document (this file)

### In Progress
- [ ] Project scaffolding

### TODO
- [ ] Firebase config (Auth, Firestore schema)
- [ ] Core game engine (player movement, camera, collision)
- [ ] Intro cinematic system
- [ ] World map with city selection
- [ ] City scene with NPC placement
- [ ] NPC interaction and language gate system
- [ ] Speech recognition abstraction layer (multilingual)
- [ ] Clue notebook and suspect sketch
- [ ] Case generation system
- [ ] Timer and scoring
- [ ] Student auth and login flow
- [ ] Teacher dashboard (CEFR tracking, class management, concerns)
- [ ] First complete playable city (Paris)
- [ ] Art assets (sprites, tilesets, portraits)
- [ ] Audio (music, SFX)
- [ ] Testing and polish
