/**
 * City definitions — locations, NPCs, and language data
 * Each city has: name, country, language code, scene background info,
 * NPCs with dialog and phrases, and map coordinates.
 */

const CITIES = {
    paris: {
        name: 'Paris',
        country: 'France',
        language: 'French',
        speechCode: 'fr-FR',
        mapX: 370,
        mapY: 195,
        description: 'The City of Light, famous for its iron tower and bakeries.',
        hint: 'a city famous for its pastries and a very tall iron structure',
        tileColor: 0x8B7355,
        npcs: [
            {
                id: 'pierre',
                name: 'Pierre',
                role: 'Baker',
                x: 200,
                y: 300,
                portrait: 'npc_baker',
                dialog: {
                    greeting: 'Bonjour! Welcome to my bakery!',
                    noInfo: 'A criminal? Non, I have not seen anyone suspicious here.',
                    hasClue: 'Oui! I saw someone suspicious buying croissants early this morning.',
                    clueAppearance: null, // Set dynamically by CaseGenerator
                    clueDestination: null,
                    farewell: 'Au revoir! Bonne chance, detective!'
                }
            },
            {
                id: 'sophie',
                name: 'Sophie',
                role: 'Artist',
                x: 500,
                y: 200,
                portrait: 'npc_artist',
                dialog: {
                    greeting: 'Bonjour! I am painting the beautiful Seine today.',
                    noInfo: 'A thief? I was too focused on my painting to notice anyone.',
                    hasClue: 'I remember someone running past my easel near the river!',
                    clueAppearance: null,
                    clueDestination: null,
                    farewell: 'Au revoir! I hope you catch them!'
                }
            },
            {
                id: 'marie',
                name: 'Marie',
                role: 'Museum Guide',
                x: 350,
                y: 420,
                portrait: 'npc_guide',
                dialog: {
                    greeting: 'Bienvenue au musée! Welcome to the museum!',
                    noInfo: 'Hmm, I have not noticed anyone unusual at the museum today.',
                    hasClue: 'Yes! Someone was asking very strange questions about valuable artifacts!',
                    clueAppearance: null,
                    clueDestination: null,
                    farewell: 'Bonne chance! Good luck, detective!'
                }
            }
        ]
    },
    tokyo: {
        name: 'Tokyo',
        country: 'Japan',
        language: 'Japanese',
        speechCode: 'ja-JP',
        mapX: 680,
        mapY: 210,
        description: 'A vibrant city where ancient temples meet modern technology.',
        hint: 'a city where ancient temples stand beside neon-lit skyscrapers',
        tileColor: 0xCC4444,
        npcs: [
            {
                id: 'hiroshi',
                name: 'Hiroshi',
                role: 'Sushi Chef',
                x: 180,
                y: 280,
                portrait: 'npc_chef',
                dialog: {
                    greeting: 'Irasshaimase! Welcome to my sushi restaurant!',
                    noInfo: 'A criminal? I have been busy preparing sushi all day.',
                    hasClue: 'Someone came in and ate very quickly, like they were in a hurry to leave the city!',
                    clueAppearance: null,
                    clueDestination: null,
                    farewell: 'Sayonara! Be careful out there!'
                }
            },
            {
                id: 'yuki',
                name: 'Yuki',
                role: 'Temple Keeper',
                x: 520,
                y: 350,
                portrait: 'npc_temple',
                dialog: {
                    greeting: 'Konnichiwa! This temple is over 500 years old.',
                    noInfo: 'I spend my days in quiet meditation. I did not see anyone unusual.',
                    hasClue: 'A suspicious person was hiding near the temple garden this morning!',
                    clueAppearance: null,
                    clueDestination: null,
                    farewell: 'Sayonara! May peace guide your journey.'
                }
            },
            {
                id: 'akira',
                name: 'Akira',
                role: 'Tech Shop Owner',
                x: 380,
                y: 180,
                portrait: 'npc_tech',
                dialog: {
                    greeting: 'Konnichiwa! Looking for the latest gadgets?',
                    noInfo: 'Sorry, I was focused on my electronics. Did not notice anyone.',
                    hasClue: 'Someone tried to sell me a very expensive-looking item. It seemed stolen!',
                    clueAppearance: null,
                    clueDestination: null,
                    farewell: 'Ja ne! Good luck catching them!'
                }
            }
        ]
    },
    mexico_city: {
        name: 'Mexico City',
        country: 'Mexico',
        language: 'Spanish',
        speechCode: 'es-MX',
        mapX: 160,
        mapY: 270,
        description: 'A colorful city rich with Aztec history and amazing food.',
        hint: 'a colorful city built on ancient Aztec ruins',
        tileColor: 0xCC8844,
        npcs: [
            {
                id: 'elena',
                name: 'Elena',
                role: 'Street Chef',
                x: 220,
                y: 310,
                portrait: 'npc_street_chef',
                dialog: {
                    greeting: '¡Hola amigo! Would you like to try my tacos?',
                    noInfo: 'A thief? No, I have been cooking all day and did not notice anyone.',
                    hasClue: 'Someone bought many tacos and was asking about the fastest way out of the city!',
                    clueAppearance: null,
                    clueDestination: null,
                    farewell: '¡Adiós! ¡Buena suerte, detective!'
                }
            },
            {
                id: 'carlos',
                name: 'Carlos',
                role: 'Musician',
                x: 480,
                y: 240,
                portrait: 'npc_musician',
                dialog: {
                    greeting: '¡Hola! I play music here in the plaza every day.',
                    noInfo: 'I was playing my guitar with my eyes closed. I did not see anyone suspicious.',
                    hasClue: 'I saw someone drop something while running through the plaza!',
                    clueAppearance: null,
                    clueDestination: null,
                    farewell: '¡Hasta luego! May the music guide you!'
                }
            },
            {
                id: 'lucia',
                name: 'Lucia',
                role: 'Market Vendor',
                x: 350,
                y: 430,
                portrait: 'npc_vendor',
                dialog: {
                    greeting: '¡Buenos días! Welcome to my market stall!',
                    noInfo: 'I have been selling my crafts all morning. I did not notice anyone unusual.',
                    hasClue: 'A person was trying to buy a disguise from me — a hat and sunglasses!',
                    clueAppearance: null,
                    clueDestination: null,
                    farewell: '¡Adiós! I hope you find who you are looking for!'
                }
            }
        ]
    },
    rome: {
        name: 'Rome',
        country: 'Italy',
        language: 'Italian',
        speechCode: 'it-IT',
        mapX: 400,
        mapY: 215,
        description: 'The Eternal City, home to ancient ruins and the best gelato.',
        hint: 'an ancient city where gladiators once fought in a great arena',
        tileColor: 0xAA6633,
        npcs: [
            {
                id: 'marco',
                name: 'Marco',
                role: 'Gelato Maker',
                x: 190,
                y: 260,
                portrait: 'npc_gelato',
                dialog: {
                    greeting: 'Buongiorno! Would you like to try my famous gelato?',
                    noInfo: 'A criminal? No no, I have been making gelato all morning.',
                    hasClue: 'Someone bought three gelatos and kept looking over their shoulder nervously!',
                    clueAppearance: null,
                    clueDestination: null,
                    farewell: 'Arrivederci! Buona fortuna!'
                }
            },
            {
                id: 'giulia',
                name: 'Giulia',
                role: 'Tour Guide',
                x: 530,
                y: 330,
                portrait: 'npc_tour_guide',
                dialog: {
                    greeting: 'Ciao! I give tours of the Colosseum every day.',
                    noInfo: 'I was leading a tour group. I did not notice anyone suspicious.',
                    hasClue: 'I saw someone trying to sneak into the Colosseum without a ticket!',
                    clueAppearance: null,
                    clueDestination: null,
                    farewell: 'Ciao ciao! In bocca al lupo!'
                }
            },
            {
                id: 'lorenzo',
                name: 'Lorenzo',
                role: 'Taxi Driver',
                x: 360,
                y: 440,
                portrait: 'npc_taxi',
                dialog: {
                    greeting: 'Buongiorno! Need a ride somewhere?',
                    noInfo: 'I have been driving all day but nobody suspicious got in my taxi.',
                    hasClue: 'I drove someone to the airport who was acting very nervous and kept checking a map!',
                    clueAppearance: null,
                    clueDestination: null,
                    farewell: 'Arrivederci! Drive safe... well, walk safe!'
                }
            }
        ]
    },
    cairo: {
        name: 'Cairo',
        country: 'Egypt',
        language: 'Arabic',
        speechCode: 'ar-SA',
        mapX: 430,
        mapY: 260,
        description: 'An ancient city in the shadow of the Great Pyramids.',
        hint: 'a city near great ancient pyramids in the desert',
        tileColor: 0xDDCC88,
        npcs: [
            {
                id: 'ahmed',
                name: 'Ahmed',
                role: 'Market Vendor',
                x: 200,
                y: 290,
                portrait: 'npc_market',
                dialog: {
                    greeting: 'Ahlan wa sahlan! Welcome to the bazaar!',
                    noInfo: 'A thief? The bazaar is always busy, I did not notice anyone unusual.',
                    hasClue: 'Someone was trying to sell something very valuable at a very low price. Suspicious!',
                    clueAppearance: null,
                    clueDestination: null,
                    farewell: 'Ma\'a salama! Good luck, detective!'
                }
            },
            {
                id: 'fatima',
                name: 'Fatima',
                role: 'Archaeologist',
                x: 500,
                y: 210,
                portrait: 'npc_archaeologist',
                dialog: {
                    greeting: 'Ahlan! I study the ancient pyramids here.',
                    noInfo: 'I have been at the dig site all day. I did not see anyone suspicious.',
                    hasClue: 'Someone was seen near the pyramid entrance trying to hide something!',
                    clueAppearance: null,
                    clueDestination: null,
                    farewell: 'Ma\'a salama! The pyramids wish you luck!'
                }
            },
            {
                id: 'omar',
                name: 'Omar',
                role: 'Tour Boat Captain',
                x: 370,
                y: 420,
                portrait: 'npc_boat',
                dialog: {
                    greeting: 'Ahlan! Would you like a boat ride on the Nile?',
                    noInfo: 'I was on the river all day. I did not see anyone on the shore.',
                    hasClue: 'I saw someone jump off a boat and run toward the train station!',
                    clueAppearance: null,
                    clueDestination: null,
                    farewell: 'Ma\'a salama! May the Nile carry you to justice!'
                }
            }
        ]
    },
    sydney: {
        name: 'Sydney',
        country: 'Australia',
        language: 'English (AU)',
        speechCode: 'en-AU',
        mapX: 720,
        mapY: 400,
        description: 'A sunny harbor city with the iconic Opera House and beautiful beaches.',
        hint: 'a sunny city with a famous sail-shaped opera house by the harbor',
        tileColor: 0x4488CC,
        npcs: [
            {
                id: 'jack',
                name: 'Jack',
                role: 'Lifeguard',
                x: 210,
                y: 300,
                portrait: 'npc_lifeguard',
                dialog: {
                    greeting: 'G\'day mate! Beautiful day at the beach!',
                    noInfo: 'A crook? Nah mate, I\'ve been watching the waves all arvo.',
                    hasClue: 'I saw someone legging it across the beach with a suspicious bag!',
                    clueAppearance: null,
                    clueDestination: null,
                    farewell: 'See ya later! Hope you catch the drongo!'
                }
            },
            {
                id: 'emma',
                name: 'Emma',
                role: 'Harbor Guide',
                x: 500,
                y: 220,
                portrait: 'npc_harbor',
                dialog: {
                    greeting: 'G\'day! Welcome to Sydney Harbor!',
                    noInfo: 'Sorry mate, I was busy with the tourists. Didn\'t notice anyone suss.',
                    hasClue: 'Someone was asking about boats leaving the harbor in a real hurry!',
                    clueAppearance: null,
                    clueDestination: null,
                    farewell: 'Hooroo! Good luck out there!'
                }
            },
            {
                id: 'ben',
                name: 'Ben',
                role: 'Zoo Keeper',
                x: 350,
                y: 430,
                portrait: 'npc_zookeeper',
                dialog: {
                    greeting: 'G\'day! The koalas are extra cute today!',
                    noInfo: 'Nah mate, I\'ve been feeding the animals. Didn\'t see anyone dodgy.',
                    hasClue: 'Someone was hiding behind the kangaroo enclosure acting real suspicious!',
                    clueAppearance: null,
                    clueDestination: null,
                    farewell: 'Catch ya later! Don\'t let the crook escape!'
                }
            }
        ]
    },
    berlin: {
        name: 'Berlin',
        country: 'Germany',
        language: 'German',
        speechCode: 'de-DE',
        mapX: 395,
        mapY: 180,
        description: 'A city of history, art, and incredible engineering.',
        hint: 'a city once divided by a famous wall',
        tileColor: 0x666677,
        npcs: [
            {
                id: 'hans',
                name: 'Hans',
                role: 'Pretzel Vendor',
                x: 200,
                y: 290,
                portrait: 'npc_pretzel',
                dialog: {
                    greeting: 'Guten Tag! Would you like a fresh pretzel?',
                    noInfo: 'A criminal? Nein, I have been selling pretzels all day.',
                    hasClue: 'Someone bought five pretzels and ran off without waiting for change!',
                    clueAppearance: null,
                    clueDestination: null,
                    farewell: 'Auf Wiedersehen! Viel Glück!'
                }
            },
            {
                id: 'anna',
                name: 'Anna',
                role: 'Street Artist',
                x: 490,
                y: 340,
                portrait: 'npc_street_artist',
                dialog: {
                    greeting: 'Hallo! I paint murals on what remains of the wall.',
                    noInfo: 'I was focused on my painting. I did not notice anyone suspicious.',
                    hasClue: 'Someone tried to hide behind my mural! I got a good look at them!',
                    clueAppearance: null,
                    clueDestination: null,
                    farewell: 'Tschüss! I hope my art brings you luck!'
                }
            },
            {
                id: 'fritz',
                name: 'Fritz',
                role: 'Train Conductor',
                x: 360,
                y: 440,
                portrait: 'npc_conductor',
                dialog: {
                    greeting: 'Guten Tag! The trains in Berlin are always on time!',
                    noInfo: 'I have been on the train all day. I did not see anyone unusual at the station.',
                    hasClue: 'Someone bought a one-way ticket and seemed very eager to leave quickly!',
                    clueAppearance: null,
                    clueDestination: null,
                    farewell: 'Auf Wiedersehen! The next train to justice is departing!'
                }
            }
        ]
    },
    seoul: {
        name: 'Seoul',
        country: 'South Korea',
        language: 'Korean',
        speechCode: 'ko-KR',
        mapX: 670,
        mapY: 210,
        description: 'A dynamic city blending K-pop culture with ancient palaces.',
        hint: 'a city known for K-pop, kimchi, and grand palaces',
        tileColor: 0x5577AA,
        npcs: [
            {
                id: 'jimin',
                name: 'Ji-min',
                role: 'Street Food Vendor',
                x: 190,
                y: 280,
                portrait: 'npc_street_food',
                dialog: {
                    greeting: 'Annyeonghaseyo! Try my delicious tteokbokki!',
                    noInfo: 'A criminal? I was too busy cooking to notice anyone.',
                    hasClue: 'Someone was eating very fast and kept looking around nervously!',
                    clueAppearance: null,
                    clueDestination: null,
                    farewell: 'Annyeonghi gaseyo! Good luck!'
                }
            },
            {
                id: 'soo_yeon',
                name: 'Soo-yeon',
                role: 'Palace Guard',
                x: 510,
                y: 220,
                portrait: 'npc_palace_guard',
                dialog: {
                    greeting: 'Annyeonghaseyo! Welcome to Gyeongbokgung Palace.',
                    noInfo: 'The palace has been peaceful today. I did not notice anyone suspicious.',
                    hasClue: 'Someone was trying to sneak into the palace through a side entrance!',
                    clueAppearance: null,
                    clueDestination: null,
                    farewell: 'Annyeonghi gaseyo! The palace guards are with you!'
                }
            },
            {
                id: 'min_ho',
                name: 'Min-ho',
                role: 'K-pop Dance Teacher',
                x: 360,
                y: 430,
                portrait: 'npc_dance',
                dialog: {
                    greeting: 'Annyeonghaseyo! Want to learn some K-pop dance moves?',
                    noInfo: 'I was teaching a dance class all morning. Did not see anyone suspicious.',
                    hasClue: 'Someone ran through my dance class and knocked over all our speakers!',
                    clueAppearance: null,
                    clueDestination: null,
                    farewell: 'Fighting! You can catch them!'
                }
            }
        ]
    }
};

// City keys for easy iteration
const CITY_KEYS = Object.keys(CITIES);
