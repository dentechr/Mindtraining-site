// Scriptteksten voor de Mind Moment.
// Een regel die eindigt op ~ krijgt daarna een stilte. De lengte regelt de app op basis van de gekozen duur.
// Tot de opnames er zijn leest een computerstem deze teksten voor.

export type SessionLang = 'nl' | 'en';
export type GoalId = 'werk' | 'balans' | 'toekomst';
export type TypeId = 'ochtend' | 'meditatie';

export interface ScriptSet {
  opening: Record<TypeId, string[]>;
  doel: Record<GoalId, string[]>;
  kern: Record<TypeId, Record<GoalId, string[]>>;
  instructies: string[];
  mantra: Record<GoalId, string[]>;
  afsluiting: Record<TypeId, string[]>;
}

export const SCRIPTS: Record<SessionLang, ScriptSet> = {
  "nl": {
    "opening": {
      "ochtend": [
        "Goedemorgen. Een prachtige goede morgen.",
        "Neem even een moment voor jezelf, voordat de dag begint.",
        "Adem diep in door je neus. En blaas alles uit door je mond. ~",
        "Nog een keer. In. En uit. ~",
        "Zeg het met me mee, hardop of in jezelf.",
        "Bedankt voor deze mooie nieuwe dag. Een compleet nieuwe, frisse start voor mij."
      ],
      "meditatie": [
        "Ga lekker zitten of liggen, zoals het voor jou goed voelt.",
        "Sluit je ogen. Leg je hand op je hart. ~",
        "Adem diep in. En langzaam weer uit. ~",
        "Voel hoe je lichaam bij elke uitademing een beetje zwaarder wordt. ~",
        "Je hoeft nu niets. Je hoeft niemand te overtuigen, ook jezelf niet.",
        "Je mag er gewoon zijn. ~"
      ]
    },
    "doel": {
      "werk": [
        "Vandaag richten we ons op werk en passie. Op doen wat je echt leuk vindt, en daar stappen in zetten."
      ],
      "balans": [
        "Vandaag richten we ons op balans. Op rust in jezelf, wat er vandaag ook op je pad komt."
      ],
      "toekomst": [
        "Vandaag richten we ons op de toekomst. Op het leven dat je al voor je ziet, en het gevoel dat het er al is."
      ]
    },
    "kern": {
      "ochtend": {
        "werk": [
          "Wauw. Mijn leven is aan het veranderen, omdat ik zelf aan het veranderen ben.",
          "Ik heb de wind in mijn rug.",
          "Ik volg mijn passie en ik zet stappen.",
          "Ik ben blij met alle ideeën die ik ontvang. Ze geven me energie en blijdschap.",
          "Ik weet wie ik ben. Ik mag een voorbeeld zijn voor anderen, in hoe ik omga met uitdagingen.",
          "Ik ga mijn angsten niet uit de weg. Ik overwin ze, en bewijs dat ik alles kan wat ik wil.",
          "Het gaat niet om de bestemming. Het is de reis. En die reis is prachtig."
        ],
        "balans": [
          "Ik hoef niemand te overtuigen, ook mezelf niet, waarom ik gelukkig, blij en dankbaar ben.",
          "Dit is mijn natuurlijke staat van zijn.",
          "Ik accepteer volledig wie ik ben en waar ik nu ben.",
          "Situaties zijn niet goed of slecht. Ik geef ze betekenis. En vandaag kies ik bewust een positieve betekenis.",
          "Wat er vandaag ook gebeurt, ik blijf in balans. Dan komt mijn intuïtie vanzelf.",
          "Ik ontspan. Ik lach meer.",
          "Ik voel me goed, en ik straal vrede uit."
        ],
        "toekomst": [
          "Er is een versie van mij die al leeft zoals ik het altijd wilde.",
          "De een na de andere mooie manifestatie verschijnt in mijn leven.",
          "Alles werkt altijd in mijn voordeel.",
          "Ik zie het voor me: mijn leven over tien jaar. Waar ben ik? Wie is er bij me? Hoe voelt het? ~",
          "Ik voel het nu al. Ik ruik het, ik proef het, ik ervaar het.",
          "Het is al gedaan. Ik heb het werk gedaan, en nu laat ik het binnen."
        ]
      },
      "meditatie": {
        "werk": [
          "Breng je aandacht naar je hart. ~",
          "Denk aan iets wat je met plezier doet. Iets waarbij je de tijd vergeet. ~",
          "Waar in je lichaam voel je dat plezier? ~",
          "Stel je voor dat je dat gevoel meeneemt in je werk. In alles wat je vandaag doet. ~",
          "Zie jezelf een stap zetten. Een kleine stap, in de richting van wat je echt wilt. ~",
          "Je hoeft niet alles te begrijpen. Je hoeft alleen de volgende stap te zien. ~"
        ],
        "balans": [
          "Adem in, en voel rust binnenkomen. Adem uit, en laat los wat je niet nodig hebt. ~",
          "Merk op welke gedachten er zijn. Je hoeft er niets mee. Laat ze voorbijdrijven, als wolken. ~",
          "Je bent niet je gedachten. Je bent degene die ze ziet. ~",
          "Voel compassie. Voor jezelf, en voor iedereen die je vandaag tegenkomt. ~",
          "Alles is goed. Precies zoals het nu is. ~"
        ],
        "toekomst": [
          "Stel je voor dat het tien jaar later is. ~",
          "Je wordt wakker in het leven dat je altijd wilde. Kijk om je heen. Wat zie je? ~",
          "Wat hoor je? Wie is er bij je? ~",
          "Voel hoe het is om daar te zijn. De rust, de blijdschap, de dankbaarheid. ~",
          "Adem dat gevoel in. Het hoort bij jou. ~",
          "Neem het mee, terug naar vandaag. ~"
        ]
      }
    },
    "instructies": [
      "Dit zijn mijn instructies voor vandaag.",
      "Breng me nieuwe ideeën.",
      "Breng me in contact met mensen die bij me passen.",
      "Geef me de juiste woorden, in elke situatie.",
      "Laat me zien dat toeval geen toeval is.",
      "Help me te voelen hoe krachtig ik al ben.",
      "Dankjewel."
    ],
    "mantra": {
      "werk": [
        "Ik volg mijn passie en zet stappen.",
        "Ik kan alles bereiken wat ik wil.",
        "Het is de reis, en die is prachtig."
      ],
      "balans": [
        "Dit is mijn natuurlijke staat van zijn.",
        "Ik ben in balans en voel vrede.",
        "Alles is goed."
      ],
      "toekomst": [
        "Alles werkt altijd in mijn voordeel.",
        "Het is al gedaan.",
        "Ik heb vertrouwen."
      ]
    },
    "afsluiting": {
      "ochtend": [
        "Ik voel me goed. Ik ben klaar voor deze dag.",
        "Ik houd van mezelf, en ik houd van mijn leven.",
        "Wheeee hooo!",
        "Een prachtige dag gewenst."
      ],
      "meditatie": [
        "Breng je aandacht langzaam terug naar je adem. ~",
        "Voel je lichaam weer. Beweeg je vingers en je tenen.",
        "Neem dit gevoel van rust met je mee.",
        "En lig je in bed, dan mag je nu ook gewoon wegzakken. ~",
        "Dankjewel."
      ]
    }
  },
  "en": {
    "opening": {
      "ochtend": [
        "Good morning. A beautiful good morning.",
        "Take a moment for yourself, before the day begins.",
        "Breathe in deeply through your nose. And blow it all out through your mouth. ~",
        "Once more. In. And out. ~",
        "Say it with me, out loud or to yourself.",
        "Thank you for this beautiful new day. A completely new, fresh start for me."
      ],
      "meditatie": [
        "Sit or lie down, whatever feels right for you.",
        "Close your eyes. Place your hand on your heart. ~",
        "Breathe in deeply. And slowly out again. ~",
        "Feel your body grow a little heavier with every out-breath. ~",
        "You don't have to do anything now. You don't have to convince anyone, not even yourself.",
        "You can simply be here. ~"
      ]
    },
    "doel": {
      "werk": [
        "Today we focus on work and passion. On doing what you truly love, and taking steps towards it."
      ],
      "balans": [
        "Today we focus on balance. On calm within yourself, whatever comes your way today."
      ],
      "toekomst": [
        "Today we focus on the future. On the life you already see before you, and the feeling that it is already here."
      ]
    },
    "kern": {
      "ochtend": {
        "werk": [
          "Wow. My life is changing, because I am changing.",
          "I have the wind at my back.",
          "I follow my passion and I take steps.",
          "I am happy with every idea I receive. They give me energy and joy.",
          "I know who I am. I get to be an example for others, in how I handle challenges.",
          "I don't avoid my fears. I overcome them, and prove that I can do anything I want.",
          "It's not about the destination. It's the journey. And this journey is beautiful."
        ],
        "balans": [
          "I don't need to convince anyone, not even myself, why I am happy, joyful and grateful.",
          "This is my natural state of being.",
          "I fully accept who I am and where I am right now.",
          "Situations are not good or bad. I give them meaning. And today I consciously choose a positive meaning.",
          "Whatever happens today, I stay in balance. Then my intuition comes naturally.",
          "I relax. I laugh more.",
          "I feel good, and I radiate peace."
        ],
        "toekomst": [
          "There is a version of me already living the life I always wanted.",
          "One beautiful manifestation after another appears in my life.",
          "Everything always works out in my favour.",
          "I picture it: my life ten years from now. Where am I? Who is with me? How does it feel? ~",
          "I can feel it already. I smell it, I taste it, I experience it.",
          "It is already done. I have done the work, and now I let it in."
        ]
      },
      "meditatie": {
        "werk": [
          "Bring your attention to your heart. ~",
          "Think of something you love doing. Something that makes you lose track of time. ~",
          "Where in your body do you feel that joy? ~",
          "Imagine taking that feeling into your work. Into everything you do today. ~",
          "See yourself taking a step. A small step, towards what you truly want. ~",
          "You don't need to understand everything. You only need to see the next step. ~"
        ],
        "balans": [
          "Breathe in, and feel calm coming in. Breathe out, and let go of what you don't need. ~",
          "Notice the thoughts that are here. You don't have to do anything with them. Let them drift by, like clouds. ~",
          "You are not your thoughts. You are the one who sees them. ~",
          "Feel compassion. For yourself, and for everyone you meet today. ~",
          "All is well. Exactly as it is now. ~"
        ],
        "toekomst": [
          "Imagine it is ten years from now. ~",
          "You wake up in the life you always wanted. Look around. What do you see? ~",
          "What do you hear? Who is with you? ~",
          "Feel what it is like to be there. The calm, the joy, the gratitude. ~",
          "Breathe that feeling in. It belongs to you. ~",
          "Take it with you, back to today. ~"
        ]
      }
    },
    "instructies": [
      "These are my instructions for today.",
      "Bring me new ideas.",
      "Connect me with people who are a match for me.",
      "Give me the right words, in every situation.",
      "Show me that coincidence is no coincidence.",
      "Help me feel how powerful I already am.",
      "Thank you."
    ],
    "mantra": {
      "werk": [
        "I follow my passion and take steps.",
        "I can achieve anything I want.",
        "It's the journey, and it is beautiful."
      ],
      "balans": [
        "This is my natural state of being.",
        "I am in balance and I feel peace.",
        "All is well."
      ],
      "toekomst": [
        "Everything always works out in my favour.",
        "It is already done.",
        "I trust."
      ]
    },
    "afsluiting": {
      "ochtend": [
        "I feel good. I am ready for this day.",
        "I love myself, and I love my life.",
        "Wheeee hooo!",
        "Have a beautiful day."
      ],
      "meditatie": [
        "Slowly bring your attention back to your breath. ~",
        "Feel your body again. Move your fingers and toes.",
        "Take this feeling of calm with you.",
        "And if you're lying in bed, you can simply drift off now. ~",
        "Thank you."
      ]
    }
  }
};
