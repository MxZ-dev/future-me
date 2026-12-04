import { mission } from './helpers'

export const EDUCATION_MISSIONS = [
  mission({
    id: 'edu-lesson', category: 'education', career: 'teacher', title: 'Teach a Lesson', role: 'Teacher', icon: 'Presentation', minutes: 5,
    start: 'Plan your lesson', skills: ['Communication', 'Creativity', 'Empathy', 'Planning'],
    did: ['Planned a lesson flow', 'Adapted to a class', 'Handled a classroom moment'],
    experienced: 'Teaching is planning, performing and reading the room all at once. Great teachers keep adjusting to the students in front of them.',
    cases: [{
      name: 'volcano',
      brief: 'You\'re teaching 28 eleven-year-olds about volcanoes for 45 minutes. It\'s Friday afternoon and they\'re a bit restless.',
      objective: 'Help everyone learn — and keep them engaged.',
      steps: [
        {
          type: 'rank', title: 'Plan the flow', prompt: 'Put your activities in the order you\'d use them.',
          items: [
            { id: 'hook', label: 'Show a 1-minute eruption video', note: 'A hook at the start grabs attention — a favourite teacher move.', tag: 'creative' },
            { id: 'explain', label: 'Explain how magma rises, with a diagram', note: 'Starting with explanation is clear and structured.', tag: 'careful' },
            { id: 'model', label: 'Groups build a mini baking-soda volcano', note: 'Hands-on first is bold — fun, but they may not know why it works yet.', tag: 'creative' },
            { id: 'quiz', label: 'Quick 3-question quiz to check learning', note: 'Checks are usually last — they show who needs more help.' },
          ],
        },
        {
          type: 'choose', title: 'Mid-lesson', prompt: '{A} keeps chatting and distracting their group. You…',
          options: [
            { label: 'Give {A} a role, like "group scientist" who records results', note: 'Channelling energy into a job often works better than telling off.', tag: 'creative' },
            { label: 'Calmly remind the class of the rules', note: 'Clear and fair — consistency matters.', tag: 'careful' },
            { label: 'Move {A} to sit alone', note: 'Sometimes needed, but it can feel like punishment in front of others.', tag: 'curious' },
          ],
        },
        {
          type: 'choose', title: 'Check-in', prompt: 'Half the class got question 2 wrong on the quiz. What does that tell you?',
          options: [
            { label: 'My explanation of that part wasn\'t clear — I\'ll reteach it differently on Monday', note: 'Reflective teachers see results as feedback on their teaching too.', tag: 'careful' },
            { label: 'Those students weren\'t listening', note: 'Possible, but when half the class struggles, the explanation might be the issue.', tag: 'curious' },
          ],
        },
      ],
    }],
  }),
  mission({
    id: 'edu-adapt', category: 'education', career: 'special-educator', title: 'Make It Work for Everyone', role: 'Special educator', icon: 'Accessibility', minutes: 4,
    start: 'Meet the student', skills: ['Empathy', 'Creativity', 'Problem solving', 'Communication'],
    did: ['Understood a student\'s needs', 'Adapted a task', 'Measured success fairly'],
    experienced: 'Special educators find the way each student learns best. It\'s creative and deeply people-focused.',
    cases: [{
      name: 'dyslexia',
      brief: '{A}, 12, has dyslexia (letters can seem to jumble when reading). The class has a worksheet with long paragraphs about the water cycle.',
      objective: 'Adapt the task so {A} can show what they know.',
      steps: [
        {
          type: 'sort', title: 'Helpful changes', prompt: 'Which changes would help {A}?', buckets: ['Likely helps', 'Probably not'],
          items: [
            { id: '1', label: 'Bigger, clear font with more spacing', best: 0, note: 'Many readers with dyslexia find this easier.' },
            { id: '2', label: 'A diagram with labels to fill in', best: 0, note: 'Shows understanding without lots of reading.' },
            { id: '3', label: 'Reading it aloud together first', best: 0, note: 'Hearing it removes the barrier.' },
            { id: '4', label: 'Telling {A} to read more slowly', best: 1, note: 'Doesn\'t address the actual challenge.' },
            { id: '5', label: 'Giving {A} an easier topic', best: 1, note: '{A} can understand the same science — the reading is the barrier, not the thinking.' },
          ],
        },
        {
          type: 'choose', title: 'Ask {A}', prompt: 'What\'s the best way to decide which changes to use?',
          options: [
            { label: 'Ask {A} what helps them most', note: 'Students often know what works for them. Including them builds confidence.', tag: 'careful' },
            { label: 'Use all of them, always', note: 'Generous, but some might feel unnecessary or singling-out.', tag: 'creative' },
          ],
        },
      ],
    }],
  }),
  mission({
    id: 'edu-coach', category: 'education', career: 'career-coach', title: 'Guide a Confused Student', role: 'Career counsellor', icon: 'Compass', minutes: 4,
    start: 'Start the session', skills: ['Empathy', 'Communication', 'Curiosity', 'Research'],
    did: ['Listened before advising', 'Asked open questions', 'Suggested exploring, not deciding'],
    experienced: 'Career counsellors don\'t tell people what to be. They ask good questions and help people explore — a lot like this website tries to do!',
    cases: [{
      name: 'torn',
      brief: '{A}, 16, says: "My parents want me to be a doctor. I like art. I have no idea what to do."',
      objective: 'Help {A} take a useful next step.',
      steps: [
        {
          type: 'rank', title: 'Best questions', prompt: 'Rank these questions from most to least helpful.',
          items: [
            { id: '1', label: '"What do you enjoy about art?"', note: 'Open questions reveal interests that could fit many careers.', tag: 'careful' },
            { id: '2', label: '"What do your parents hope a doctor\'s life would give you?"', note: 'Understanding the "why" behind parents\' wishes can unlock options.' },
            { id: '3', label: '"Have you ever tried anything medical?"', note: 'Useful, but a bit narrow early on.' },
            { id: '4', label: '"Why don\'t you just choose art?"', note: 'This skips understanding and puts pressure on.' },
          ],
        },
        {
          type: 'choose', title: 'Suggest', prompt: 'What would you suggest {A} does next?',
          options: [
            { label: 'Explore careers that mix art and health — medical illustration, art therapy, UX for health apps', note: 'You don\'t have to choose! Many careers combine interests.', tag: 'creative' },
            { label: 'Try a short taster of both — shadow a doctor, take an art course', note: 'Experiences help people decide more than thinking alone.', tag: 'careful' },
            { label: 'Tell the parents {A} should do art', note: 'Taking sides can make things harder. Helping {A} have that conversation is better.', tag: 'curious' },
          ],
        },
      ],
    }],
  }),
]

export const TRAVEL_MISSIONS = [
  mission({
    id: 'trav-preflight', category: 'travel', career: 'pilot', title: 'Pre-flight Check', role: 'First officer', icon: 'Plane', minutes: 5,
    start: 'Head to the cockpit', skills: ['Attention to detail', 'Teamwork', 'Problem solving', 'Resilience'],
    did: ['Followed a safety checklist', 'Read the weather', 'Made a safe go / no-go decision'],
    experienced: 'Pilots spend much of their time on checks and decisions on the ground. Flying is the reward — careful preparation is the job.',
    cases: [{
      name: 'storm',
      brief: 'You\'re first officer on a (fictional) 1-hour flight to {TOWN} with Captain {A}. Departure is in 40 minutes.',
      objective: 'Get the flight ready — safely.',
      steps: [
        {
          type: 'sort', title: 'Walk-round', prompt: 'You inspect the plane. Which findings need action before flight?', buckets: ['Fix before flight', 'OK to fly'],
          items: [
            { id: '1', label: 'Small dent on a tyre wall', best: 0, note: 'Tyres are critical — engineers must check.' },
            { id: '2', label: 'Coffee stain on a passenger seat', best: 1, note: 'Not a safety issue — tell cabin crew.' },
            { id: '3', label: 'Fuel is 200 kg less than planned', best: 0, note: 'Fuel must match the plan, plus reserves.' },
            { id: '4', label: 'One cabin reading light is broken', best: 1, note: 'Usually allowed to fly and fixed later.' },
          ],
        },
        {
          type: 'choose', title: 'Weather', prompt: 'Storms are forecast near {TOWN} at your arrival time. You…',
          options: [
            { label: 'Load extra fuel so you can wait or divert if needed', note: 'Exactly what pilots do — plan an escape route.', tag: 'careful' },
            { label: 'Delay departure by an hour until it passes', note: 'Also a safe and reasonable call.', tag: 'careful' },
            { label: 'Go as planned and see what happens', note: 'Pilots never "see what happens" — they plan for the worst.', tag: 'curious' },
          ],
        },
        {
          type: 'choose', title: 'Teamwork', prompt: 'Captain {A} skips a checklist item. You…',
          options: [
            { label: 'Politely point it out — "Captain, we missed the flaps check"', note: 'Speaking up is a key safety skill. Good crews welcome it.', tag: 'careful' },
            { label: 'Say nothing — they\'re the captain', note: 'Many accidents happened when junior crew didn\'t speak up. Modern training encourages it.', tag: 'curious' },
          ],
        },
      ],
    }],
  }),
  mission({
    id: 'trav-hotel', category: 'travel', career: 'hotel-manager', title: 'Full House', role: 'Hotel manager', icon: 'BedDouble', minutes: 4,
    start: 'Start your shift', skills: ['Problem solving', 'Communication', 'Empathy', 'Organisation'],
    did: ['Prioritised guest problems', 'Turned a complaint around', 'Kept the team organised'],
    experienced: 'Hotel managers solve problems all day while keeping guests happy and staff organised. Calm, kind communication is everything.',
    cases: [{
      name: 'wedding',
      brief: 'The {TOWN} Grand Hotel is fully booked for a wedding. It\'s 4 pm and problems are piling up.',
      objective: 'Keep things running smoothly.',
      steps: [
        {
          type: 'rank', title: 'What first?', prompt: 'Rank these problems.',
          items: [
            { id: 'lift', label: 'A guest is stuck in the lift', note: 'Safety first — always.', tag: 'careful' },
            { id: 'room', label: 'The bride\'s family room isn\'t ready', note: 'Important for the big event.' },
            { id: 'wifi', label: 'Wi-Fi is slow in the lobby', note: 'Annoying, but can wait.' },
            { id: 'flowers', label: 'Flowers arrived in the wrong colour', note: 'Fixable, and the florist can help.' },
          ],
        },
        {
          type: 'choose', title: 'Complaint', prompt: 'A guest, {B}, is angry their room faces the car park. The hotel is full. You…',
          options: [
            { label: 'Apologise, listen, and offer free breakfast or a late checkout', note: 'You can\'t change the room, but you can change how they feel.', tag: 'careful' },
            { label: 'Explain there\'s nothing you can do', note: 'Honest, but guests remember how you made them feel.', tag: 'curious' },
            { label: 'Ask another guest to swap', note: 'Creative, but awkward — it risks upsetting someone else.', tag: 'creative' },
          ],
        },
      ],
    }],
  }),
  mission({
    id: 'trav-coach', category: 'travel', career: 'sports-coach', title: 'Coach the Team', role: 'Sports coach', icon: 'Medal', minutes: 4,
    start: 'Blow the whistle', skills: ['Leadership', 'Planning', 'Empathy', 'Communication'],
    did: ['Planned training time', 'Picked a team fairly', 'Motivated players after a loss'],
    experienced: 'Coaches plan, teach and motivate. Being good at the sport helps — but understanding people matters just as much.',
    cases: [{
      name: 'basketball',
      brief: 'You coach the {TOWN} under-14 basketball team. You lost last week 40–22. Next game is in 5 days.',
      objective: 'Prepare the team — and lift their spirits.',
      steps: [
        {
          type: 'allocate', title: 'Training plan', prompt: 'Split 10 hours of practice.', budget: 10, unit: 'hours',
          items: [
            { id: 'shoot', label: 'Shooting practice', high: 'Your team will be sharper scoring.', low: 'You only scored 22 last week…', tag: 'efficient' },
            { id: 'def', label: 'Defence drills', high: 'They scored 40 — better defence would help a lot.', low: 'The other team might score freely again.', tag: 'careful' },
            { id: 'fit', label: 'Fitness', high: 'Players will last the whole game.', low: 'Tired legs in the last quarter.', tag: 'careful' },
            { id: 'fun', label: 'Fun team games', high: 'Morale and team bonding go up.', low: 'Training might feel like a grind after a loss.', tag: 'creative' },
          ],
        },
        {
          type: 'choose', title: 'Team selection', prompt: '{A} is your best scorer but skipped two practices. {B} trained hard but is less skilled. Who starts?',
          options: [
            { label: '{B} starts; {A} comes on later', note: 'Rewards effort and shows the team that practice matters.', tag: 'careful' },
            { label: '{A} starts — we need to win', note: 'Might win the game, but the team may feel effort doesn\'t count.', tag: 'efficient' },
            { label: 'Talk to {A} first about why they missed practice', note: 'Great instinct — there might be a reason you don\'t know.', tag: 'creative' },
          ],
        },
        {
          type: 'write', title: 'Team talk', prompt: 'Write one line to say to the team before the game.', placeholder: 'e.g. Last week is done. We\'ve trained hard — let\'s defend together and enjoy it.', min: 15,
          look: [{ words: ['together', 'team', 'we', 'us'], note: 'You made it about the team.' }, { words: ['train', 'work', 'practice', 'ready', 'enjoy', 'proud'], note: 'You gave them belief.' }],
        },
      ],
    }],
  }),
]
