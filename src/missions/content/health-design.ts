import { mission } from './helpers'

export const HEALTH_MISSIONS = [
  mission({
    id: 'health-triage', category: 'healthcare', career: 'nurse', title: 'Busy Night in A&E', role: 'Emergency nurse', icon: 'Siren', minutes: 5,
    start: 'Start your shift', skills: ['Critical thinking', 'Empathy', 'Teamwork', 'Resilience'],
    did: ['Prioritised patients by urgency', 'Asked useful questions', 'Stayed calm and kind'],
    experienced: 'Emergency nurses decide who needs help first — fast, calmly and kindly. It\'s about noticing danger signs, not memorising every disease. (All patients here are fictional.)',
    cases: [{
      name: 'triage',
      brief: 'It\'s a busy evening at {TOWN} Hospital. Four patients arrive at once and there\'s one doctor free.',
      objective: 'Decide who should be seen first.',
      steps: [
        {
          type: 'rank', title: 'Who first?', prompt: 'Rank patients from most urgent to least urgent.',
          items: [
            { id: 'breath', label: '{A}, 60 — struggling to breathe, lips look blue', note: 'Breathing problems are top priority. Without oxygen, things get serious fast.', tag: 'careful' },
            { id: 'bleed', label: '{B}, 25 — deep cut, bleeding through a towel', note: 'Bleeding needs quick attention, but breathing usually comes first.' },
            { id: 'wrist', label: '{C}, 12 — sore wrist after a fall, can move fingers', note: 'Painful, but stable — they can wait a little with pain relief.' },
            { id: 'cold', label: '{D}, 30 — sore throat for 3 days', note: 'Least urgent; a GP or pharmacy might be better next time.' },
          ],
        },
        {
          type: 'choose', title: 'While waiting', prompt: '{C}\'s parent is upset about waiting. What do you say?',
          options: [
            { label: 'Explain calmly that the sickest patients go first, and give an honest time estimate', note: 'Honesty and kindness together — patients cope better when they understand.', tag: 'careful' },
            { label: 'Say "Everyone has to wait"', note: 'True, but it can feel dismissive. A little explanation goes a long way.', tag: 'curious' },
            { label: 'Move {C} to the front to keep the peace', note: 'Kind, but it would delay someone in more danger.', tag: 'creative' },
          ],
        },
        {
          type: 'choose', title: 'Ask the right question', prompt: 'Which question is most useful to ask {B} (the cut)?',
          options: [
            { label: '"When was your last tetanus injection?"', note: 'A smart, practical question — cuts can need a tetanus booster.', tag: 'careful' },
            { label: '"What\'s your favourite food?"', note: 'Friendly chat helps people relax — but you\'d still need the medical questions too.', tag: 'creative' },
            { label: '"Did it hurt?"', note: 'Pain matters, but asking how bad it is (e.g. 0–10) is more useful.', tag: 'curious' },
          ],
        },
      ],
    }],
  }),
  mission({
    id: 'health-physio', category: 'healthcare', career: 'physiotherapist', title: 'Get Back on the Pitch', role: 'Physiotherapist', icon: 'Activity', minutes: 4,
    start: 'Meet your patient', skills: ['Empathy', 'Planning', 'Communication', 'Hands-on skill'],
    did: ['Listened to a patient\'s story', 'Built a recovery plan', 'Balanced speed and safety'],
    experienced: 'Physios combine science, movement and encouragement. Much of the job is planning step by step and motivating people when progress is slow.',
    cases: [{
      name: 'ankle',
      brief: '{A}, 15, sprained an ankle at netball. There\'s a big match in 4 weeks and {A} really wants to play.',
      objective: 'Plan a recovery that\'s safe — and keeps {A} motivated.',
      steps: [
        {
          type: 'rank', title: 'Recovery order', prompt: 'Put the recovery stages in a sensible order.',
          items: [
            { id: '1', label: 'Rest, ice and protect the ankle', note: 'Calming things down first is the usual start.', tag: 'careful' },
            { id: '2', label: 'Gentle movement and stretching', note: '' },
            { id: '3', label: 'Balance and strength exercises', note: '' },
            { id: '4', label: 'Running, jumping and practice drills', note: '' },
          ],
        },
        {
          type: 'choose', title: 'Week 3', prompt: '{A} feels great and wants to play a full match this weekend — a week early. You say…',
          options: [
            { label: 'Let\'s test it with some sprint and jump drills first', note: 'Testing before deciding — exactly how physios make safe calls.', tag: 'careful' },
            { label: 'Go for it!', note: 'Feeling good isn\'t always the same as being ready. Re-injury is common.', tag: 'curious' },
            { label: 'No way — rest another month', note: 'Very cautious. Too much rest can weaken muscles too.', tag: 'creative' },
          ],
        },
        {
          type: 'write', title: 'Encourage', prompt: '{A} is frustrated. Write a short, encouraging message.', placeholder: 'e.g. You\'re ahead of schedule — a few more drills and you\'ll be back stronger.', min: 15,
          look: [{ words: ['progress', 'ahead', 'better', 'stronger', 'proud', 'well done'], note: 'You noticed {A}\'s progress.' }, { words: ['week', 'next', 'soon', 'plan', 'match'], note: 'You gave {A} something to aim for.' }],
        },
      ],
    }],
  }),
  mission({
    id: 'health-pharma', category: 'healthcare', career: 'pharmacist', title: 'Check the Prescription', role: 'Pharmacist', icon: 'Pill', minutes: 4,
    start: 'Open the pharmacy', skills: ['Attention to detail', 'Communication', 'Critical thinking', 'Empathy'],
    did: ['Checked a prescription carefully', 'Spotted a possible clash', 'Explained medicine clearly'],
    experienced: 'Pharmacists are the last safety check before medicine reaches a patient. Careful reading and clear explaining are the core of the job. (Medicines here are fictional.)',
    cases: [{
      name: 'clash',
      brief: '{A} brings in a prescription for a (fictional) medicine called Calmora. {A} also mentions taking a (fictional) supplement called Sleepwell.',
      objective: 'Make sure {A} gets the right medicine safely.',
      steps: [
        {
          type: 'inspect', title: 'Check the details', prompt: 'Star the 2 things you\'d check most carefully.', pick: 2,
          items: [
            { id: 'a', kind: 'document', title: 'Prescription', body: 'Calmora 10 mg — one tablet twice a day. Patient: {A} {S}.', note: 'Always check name, dose and how often.', key: true },
            { id: 'b', kind: 'note', title: 'Medicine leaflet', body: 'Calmora: may cause drowsiness. Do not combine with other sleep aids.', note: 'This matters — {A} takes Sleepwell, a sleep aid.', key: true },
            { id: 'c', kind: 'note', title: 'Box colour', body: 'The new box is blue instead of green.', note: 'Packaging changes happen. It\'s good to mention, but it\'s not a safety issue.' },
            { id: 'd', kind: 'person', title: '{A}', body: '"I take Sleepwell most nights."', note: 'A key detail — always ask what else a patient takes.', key: true },
          ],
        },
        {
          type: 'choose', title: 'Decide', prompt: 'What would you do?',
          options: [
            { label: 'Contact the doctor about the Sleepwell combination before handing it over', note: 'Exactly what pharmacists do — check, don\'t guess.', tag: 'careful' },
            { label: 'Hand it over — the doctor already decided', note: 'Doctors don\'t always know everything a patient takes. That\'s why pharmacists check.', tag: 'curious' },
            { label: 'Tell {A} to stop Sleepwell forever', note: 'Advice like that is best given with the doctor, not on your own.', tag: 'creative' },
          ],
        },
        {
          type: 'write', title: 'Explain it', prompt: 'Explain to {A} in one or two simple sentences how to take Calmora.', placeholder: 'e.g. Take one tablet in the morning and one in the evening. It might make you sleepy, so…', min: 20,
          look: [{ words: ['twice', 'two', 'morning', 'evening'], note: 'You explained how often.' }, { words: ['sleepy', 'drowsy', 'tired'], note: 'You mentioned the side effect.' }],
        },
      ],
    }],
  }),
]

export const DESIGN_MISSIONS = [
  mission({
    id: 'des-poster', category: 'design', career: 'graphic-designer', title: 'Design a Poster', role: 'Graphic designer', icon: 'Palette', minutes: 5,
    start: 'Read the brief', skills: ['Creativity', 'Visual thinking', 'Communication', 'Attention to detail'],
    did: ['Read a client brief', 'Made design choices', 'Handled feedback', 'Explained your thinking'],
    experienced: 'Graphic design is creative problem-solving for someone else. You balance your ideas with the client\'s goal and the audience\'s needs.',
    cases: [{
      name: 'fest',
      brief: '{TOWN} Youth Music Festival needs a poster. The client, {A}, says: "We want teenagers to come. It\'s free, on 14 June, in the park."',
      objective: 'Make choices that get teenagers to notice and remember it.',
      steps: [
        {
          type: 'decide', title: 'Make the poster', prompt: 'Pick your design choices.',
          meters: [{ id: 'notice', label: 'Eye-catching', start: 10, max: 100, good: 'high' }, { id: 'clear', label: 'Easy to read', start: 10, max: 100, good: 'high' }],
          decisions: [
            { label: 'Layout', options: [
              { label: 'One huge word: "FREE"', fx: { notice: 35, clear: 25 }, note: 'Bold and simple — people get the key message in a second.', tag: 'efficient' },
              { label: 'Photo collage of past festivals', fx: { notice: 30, clear: 10 }, note: 'Atmospheric, but busy — make sure the details still stand out.', tag: 'creative' },
            ] },
            { label: 'Colours', options: [
              { label: 'Bright, high contrast', fx: { notice: 30, clear: 25 }, note: 'Contrast helps from across a street.', tag: 'careful' },
              { label: 'Soft pastels', fx: { notice: 10, clear: 10 }, note: 'Calm and stylish, though it may blend into the background.', tag: 'creative' },
            ] },
            { label: 'Font', options: [
              { label: 'Chunky, simple letters', fx: { notice: 15, clear: 30 }, note: 'Readable from far away.', tag: 'careful' },
              { label: 'Fancy handwritten script', fx: { notice: 20, clear: -5 }, note: 'Characterful, but harder to read quickly.', tag: 'creative' },
            ] },
          ],
        },
        {
          type: 'sort', title: 'Client feedback', prompt: '{A} sends feedback. Which should you act on?', buckets: ['Act on it', 'Discuss first'],
          items: [
            { id: '1', label: '"The date is too small to see."', best: 0, note: 'A clear, practical problem — easy to fix.' },
            { id: '2', label: '"Can you make it pop more?"', best: 1, note: 'Vague! Designers ask "what do you mean by pop?" before changing things.' },
            { id: '3', label: '"Add all 22 band names."', best: 1, note: 'It could crowd the poster. Maybe the headline acts and a website link?' },
            { id: '4', label: '"Spell the park\'s name correctly — it\'s {TOWN} Park."', best: 0, note: 'Always fix factual errors.' },
          ],
        },
        {
          type: 'write', title: 'Explain your choice', prompt: 'Tell {A} in one sentence why your design will work for teenagers.', placeholder: 'e.g. The bright colours and huge “FREE” stand out on a phone screen or a busy street.', min: 20,
          look: [{ words: ['teen', 'young', 'students', 'people'], note: 'You talked about the audience.' }, { words: ['colour', 'color', 'font', 'big', 'bright', 'readable', 'free'], note: 'You linked it to a design choice.' }],
        },
      ],
    }],
  }),
  mission({
    id: 'des-ux', category: 'design', career: 'ux-designer', title: 'Fix a Confusing App', role: 'UX designer', icon: 'Smartphone', minutes: 4,
    start: 'Open the app', skills: ['Empathy', 'Visual thinking', 'Problem solving', 'Communication'],
    did: ['Spotted confusing design', 'Chose a clearer layout', 'Wrote clear button text'],
    experienced: 'UX designers make things easy to use. Small changes — a clearer button, a better label — can help millions of people.',
    cases: [{
      name: 'bus',
      brief: 'The {TOWN} bus app gets lots of complaints. People can\'t work out how to buy a ticket.',
      objective: 'Redesign the ticket screen so anyone can use it.',
      steps: [
        {
          type: 'choose', title: 'Spot the problem', prompt: 'The ticket screen has 9 buttons the same size and colour. What\'s the main issue?',
          options: [
            { label: 'Nothing tells you what to press first', note: 'Yes — when everything looks equally important, nothing stands out.', tag: 'careful' },
            { label: 'The buttons are the wrong colour', note: 'Colour can help, but the real problem is that nothing is prioritised.', tag: 'curious' },
          ],
        },
        {
          type: 'choose', title: 'Redesign', prompt: 'Which redesign would you test?',
          options: [
            { label: 'One big "Buy ticket" button, other options smaller below', note: 'Clear hierarchy — the most common task is the easiest.', tag: 'careful' },
            { label: 'Hide all options behind a menu', note: 'Tidier, but then even the main task is hidden.', tag: 'curious' },
            { label: 'A short step-by-step: Where to? → When? → Pay', note: 'A great alternative — guided steps work well for first-time users.', tag: 'creative' },
          ],
        },
        {
          type: 'write', title: 'Button text', prompt: 'Write a clear label for the main button (a few words).', placeholder: 'e.g. Buy a ticket', min: 4,
          look: [{ words: ['buy', 'get', 'ticket', 'pay'], note: 'Your label says exactly what will happen.' }],
        },
      ],
    }],
  }),
  mission({
    id: 'des-room', category: 'design', career: 'interior-designer', title: 'Redesign a Study Room', role: 'Interior designer', icon: 'Lamp', minutes: 4,
    start: 'Measure up', skills: ['Creativity', 'Planning', 'Visual thinking', 'Empathy'],
    did: ['Worked to a budget', 'Balanced comfort and practicality', 'Designed for real users'],
    experienced: 'Interior designers shape how a space feels and works. It\'s creative, but always grounded in budget and the people who\'ll use it.',
    cases: [{
      name: 'study',
      brief: 'The {TOWN} School library wants a new study room for 12 students. Budget: 100 units.',
      objective: 'Make it a space where students actually want to study.',
      steps: [
        {
          type: 'decide', title: 'Choose', prompt: 'Make your choices.',
          meters: [{ id: 'cost', label: 'Budget used', start: 0, max: 100, good: 'low' }, { id: 'focus', label: 'Focus', start: 20, max: 100, good: 'high' }, { id: 'comfort', label: 'Comfort', start: 20, max: 100, good: 'high' }],
          decisions: [
            { label: 'Seating', options: [
              { label: 'Individual desks with good chairs', fx: { cost: 40, focus: 35, comfort: 20 }, note: 'Great for focused work.', tag: 'careful' },
              { label: 'Mix of desks and beanbags', fx: { cost: 35, focus: 15, comfort: 40 }, note: 'Comfy and flexible — some students focus better relaxed.', tag: 'creative' },
            ] },
            { label: 'Lighting', options: [
              { label: 'Warm desk lamps', fx: { cost: 15, focus: 15, comfort: 20 }, note: 'Cosy and good for reading.', tag: 'creative' },
              { label: 'Bright ceiling lights only', fx: { cost: 8, focus: 10, comfort: 0 }, note: 'Cheap and practical, can feel harsh.', tag: 'efficient' },
            ] },
            { label: 'Walls', options: [
              { label: 'Calm green with plants', fx: { cost: 12, focus: 10, comfort: 20 }, note: 'Plants and soft colours make a space feel calmer.', tag: 'creative' },
              { label: 'Whiteboard walls', fx: { cost: 18, focus: 20 }, note: 'Practical — students can plan and solve problems on the walls.', tag: 'careful' },
            ] },
          ],
        },
        {
          type: 'choose', title: 'Students speak', prompt: 'Students say: "We also need somewhere to work in groups." You…',
          options: [
            { label: 'Add one movable table that can join desks together', note: 'Flexible furniture solves two needs with one item.', tag: 'careful' },
            { label: 'Keep it a silent room — groups can use the library', note: 'Clear purpose is good design too.', tag: 'efficient' },
          ],
        },
      ],
    }],
  }),
]
