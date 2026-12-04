import { mission } from './helpers'

export const SCIENCE_MISSIONS = [
  mission({
    id: 'sci-experiment', category: 'science', career: 'biologist', title: 'Run an Experiment', role: 'Research scientist', icon: 'Sprout', minutes: 6,
    start: 'Enter the lab', skills: ['Research', 'Data analysis', 'Curiosity', 'Critical thinking'],
    did: ['Designed a fair test', 'Examined experimental data', 'Formed a hypothesis', 'Chose the best-supported conclusion'],
    experienced: 'Science is a way of thinking: ask a question, test it fairly, look at the data honestly, and only claim what the evidence supports.',
    cases: [
      {
        name: 'glowleaf',
        brief: 'You\'ve discovered a (fictional) plant called glowleaf. {A}, your lab partner, wonders whether the colour of light affects how fast it grows.',
        objective: 'Test the question and decide what the data shows.',
        steps: [
          {
            type: 'choose', title: 'Plan', prompt: 'How will you make the test fair?',
            options: [
              { label: 'Same pots, soil, water and seeds — only the light colour changes', note: 'A fair test changes just one thing at a time.', tag: 'careful' },
              { label: 'Grow them in different rooms with different soils for variety', note: 'Then you can\'t tell whether light or soil made the difference.', tag: 'curious' },
              { label: 'Test one plant under each colour', note: 'One plant per colour is risky — one could just be unusual. Use several.', tag: 'curious' },
            ],
          },
          {
            type: 'write', title: 'Hypothesis', prompt: 'Before seeing results, write your prediction.', placeholder: 'e.g. I think glowleaf will grow fastest under blue light because…', min: 15,
            examples: ['I think it will grow fastest under red light.', 'I think light colour won\'t make a difference.'],
            look: [{ words: ['red', 'blue', 'green', 'white', 'colour', 'color'], note: 'You made a specific, testable prediction.' }, { words: ['because'], note: 'You gave a reason — that\'s what makes it a hypothesis, not a guess.' }],
          },
          {
            type: 'choose', title: 'Results', prompt: 'Average height after 3 weeks (cm), 10 plants per group. What pattern do you see?',
            chart: { caption: 'Glowleaf height after 3 weeks', unit: ' cm', labels: ['Red', 'Blue', 'Green', 'White'], series: [{ label: 'Average height', values: [14, 18, 6, 17] }] },
            options: [
              { label: 'Blue and white light work best; green is clearly worst', note: 'Yes — 18 and 17 cm are close, and green (6 cm) is far behind.', tag: 'careful' },
              { label: 'Blue is definitely the best', note: 'Blue is highest, but white is only 1 cm behind — that could be natural variation.', tag: 'curious' },
              { label: 'Colour makes no difference', note: '6 cm vs 18 cm is a big gap. The data suggests colour matters.', tag: 'curious' },
            ],
          },
          {
            type: 'choose', title: 'Conclusion', prompt: 'Which conclusion is best supported?',
            options: [
              { label: 'Glowleaf seems to grow poorly in green light; it\'s worth repeating to compare blue and white', note: 'A careful conclusion that also suggests the next experiment — just like real scientists.', tag: 'careful' },
              { label: 'All plants hate green light', note: 'We only tested glowleaf. Scientists avoid stretching results beyond what they tested.', tag: 'curious' },
              { label: 'Blue light is the secret to growing any plant', note: 'Too big a leap from one small experiment.', tag: 'creative' },
            ],
          },
        ],
      },
      {
        name: 'ice',
        brief: 'In {TOWN}, the council sprinkles salt on icy roads. {A} asks: does the amount of salt change how fast ice melts?',
        objective: 'Design a test and decide what the data shows.',
        steps: [
          {
            type: 'sort', title: 'Keep it fair', prompt: 'What should change, and what should stay the same?', buckets: ['Change', 'Keep the same'],
            items: [
              { id: '1', label: 'Amount of salt', best: 0, note: 'This is what you\'re testing.' },
              { id: '2', label: 'Size of the ice cube', best: 1, note: 'Bigger cubes take longer to melt anyway.' },
              { id: '3', label: 'Room temperature', best: 1, note: 'A warmer room would melt everything faster.' },
              { id: '4', label: 'Type of salt', best: 1, note: 'Different salts may behave differently.' },
            ],
          },
          {
            type: 'choose', title: 'Results', prompt: 'Minutes to melt completely. What pattern do you see?',
            chart: { caption: 'Time to melt', unit: ' min', labels: ['No salt', '1 spoon', '2 spoons', '4 spoons'], series: [{ label: 'Minutes', values: [40, 28, 21, 19] }] },
            options: [
              { label: 'More salt melts ice faster, but the benefit gets smaller', note: 'Great reading: 40 → 28 → 21 → 19. Each extra spoon helps less.', tag: 'careful' },
              { label: 'Salt has no effect', note: 'No salt took 40 minutes; 4 spoons took 19. That\'s a big difference.', tag: 'curious' },
              { label: 'Doubling salt always halves the time', note: 'From 2 to 4 spoons the time only dropped by 2 minutes.', tag: 'curious' },
            ],
          },
          {
            type: 'choose', title: 'Advice', prompt: 'What would you tell the council?',
            options: [
              { label: 'A moderate amount works well — adding loads more barely helps', note: 'Evidence-based, and it might save money and protect plants by the road.', tag: 'careful' },
              { label: 'Use as much salt as possible', note: 'The data shows diminishing returns — extra salt costs more and harms the environment.', tag: 'curious' },
            ],
          },
        ],
      },
    ],
  }),
  mission({
    id: 'sci-rocks', category: 'science', career: 'geologist', title: 'Read the Rock Layers', role: 'Field geologist', icon: 'Mountain', minutes: 4,
    start: 'Head to the cliff', skills: ['Curiosity', 'Critical thinking', 'Visual thinking', 'Research'],
    did: ['Observed rock layers', 'Put events in order', 'Explained the evidence'],
    experienced: 'Geologists read rocks like history books — each layer is a clue. It\'s observation and logic, often done outdoors.',
    cases: [{
      name: 'cliff',
      brief: 'A cliff near {TOWN} shows four rock layers. A fossil hunter, {A}, found a seashell fossil in one of them — far from the sea today.',
      objective: 'Work out the story of this place.',
      steps: [
        {
          type: 'inspect', title: 'Field notes', prompt: 'Star the 2 most important clues.', pick: 2,
          items: [
            { id: 'a', kind: 'photo', title: 'Bottom layer', body: 'Grey limestone with seashell fossils.', note: 'Limestone with shells usually forms under the sea.', key: true },
            { id: 'b', kind: 'photo', title: 'Second layer', body: 'Sandstone with ripple marks.', note: 'Ripples suggest a beach or shallow water.', key: true },
            { id: 'c', kind: 'photo', title: 'Third layer', body: 'Dark soil with fossil tree roots.', note: 'Roots mean land with plants.' },
            { id: 'd', kind: 'photo', title: 'Top layer', body: 'Thin layer of volcanic ash.', note: 'Shows a volcano erupted nearby at some point.' },
          ],
        },
        {
          type: 'rank', title: 'Put it in order', prompt: 'Order these events from FIRST (oldest) to LAST.',
          items: [
            { id: '1', label: 'Deep sea covers the area', note: 'Lowest layer = oldest. Rock layers usually stack from old (bottom) to new (top).', tag: 'careful' },
            { id: '2', label: 'Sea gets shallow — a beach forms', note: '' },
            { id: '3', label: 'Land with forests', note: '' },
            { id: '4', label: 'A volcano erupts nearby', note: '' },
          ],
        },
        {
          type: 'choose', title: 'Explain it', prompt: 'Why is there a seashell fossil far from the sea?',
          options: [
            { label: 'This area was under the sea long ago', note: 'That\'s what the layers suggest — the land and sea have changed places over millions of years.', tag: 'careful' },
            { label: 'Someone dropped a shell there', note: 'A shell inside solid rock, in a layer full of shells, is unlikely to be dropped.', tag: 'curious' },
          ],
        },
      ],
    }],
  }),
  mission({
    id: 'sci-lab', category: 'science', career: 'microbiologist', title: 'The Contaminated Sample', role: 'Lab microbiologist', icon: 'Microscope', minutes: 5,
    start: 'Check the samples', skills: ['Attention to detail', 'Problem solving', 'Research', 'Critical thinking'],
    did: ['Followed clues in a lab', 'Ruled out causes', 'Found the source of a problem'],
    experienced: 'Lab scientists spend a lot of time troubleshooting: when results look strange, you check every step. Patience and detail matter as much as brilliance.',
    cases: [{
      name: 'petri',
      brief: 'Your yoghurt-bacteria experiment has gone wrong: some dishes grew a fuzzy green mould. {A}, the lab manager, wants to know why before you try again.',
      objective: 'Find the most likely source of the mould.',
      steps: [
        {
          type: 'eliminate', title: 'Investigate', prompt: 'Open the lab records to rule out causes.',
          suspects: [{ id: 'yog', label: 'The yoghurt was mouldy' }, { id: 'lid', label: 'Lids were left open too long' }, { id: 'temp', label: 'Incubator was too hot' }, { id: 'tool', label: 'A tool wasn\'t cleaned' }],
          clues: [
            { id: 'c1', kind: 'note', title: 'Yoghurt check', body: 'Same yoghurt pot used for all 12 dishes. Only 4 grew mould.', rulesOut: ['yog'] },
            { id: 'c2', kind: 'data', title: 'Incubator log', body: 'Steady at 37°C all week.', rulesOut: ['temp'] },
            { id: 'c3', kind: 'note', title: 'Tool log', body: 'Fresh sterile loop used for every dish.', rulesOut: ['tool'] },
            { id: 'c4', kind: 'note', title: '{B}\'s notebook', body: 'Dishes 9–12 done near the open window while I answered the door.', rulesOut: [] },
          ],
          answer: 'lid', right: 'Yes — only 4 dishes went mouldy, and they were the ones left open near the window. Mould spores float in the air.', wrong: 'Look at which dishes went wrong: 9–12, the ones prepared near an open window. Mould spores travel through the air.',
        },
        {
          type: 'choose', title: 'Next time', prompt: 'What change would you make?',
          options: [
            { label: 'Keep lids on, windows shut, and work quickly', note: 'Simple habits are how labs avoid contamination.', tag: 'careful' },
            { label: 'Throw everything away and buy new equipment', note: 'Expensive, and the equipment wasn\'t the problem.', tag: 'curious' },
          ],
        },
      ],
    }],
  }),
]

export const ENGINEERING_MISSIONS = [
  mission({
    id: 'eng-library', category: 'engineering', career: 'architect', title: 'Design a Community Building', role: 'Architect', icon: 'Building2', minutes: 6,
    start: 'Start designing', skills: ['Creativity', 'Planning', 'Problem solving', 'Visual thinking'],
    did: ['Worked within a budget and space', 'Balanced light, access and capacity', 'Saw the consequences of your choices'],
    experienced: 'Architecture is creative problem-solving inside limits: budget, space, rules and real people\'s needs. Every choice trades something off.',
    cases: [
      {
        name: 'library',
        brief: 'The {TOWN} community wants a small library on an empty corner plot. Budget: 100 units. The plot fits about 400 m². It must be accessible to everyone.',
        objective: 'Design a library people will love — within budget.',
        steps: [
          {
            type: 'decide', title: 'Design choices', prompt: 'Make each choice. Watch your meters.',
            meters: [{ id: 'cost', label: 'Budget used', start: 0, max: 100, good: 'low' }, { id: 'light', label: 'Natural light', start: 10, max: 100, good: 'high' }, { id: 'cap', label: 'Seats', start: 0, max: 120, good: 'high' }, { id: 'access', label: 'Accessibility', start: 10, max: 100, good: 'high' }],
            decisions: [
              { label: 'Floors', options: [
                { label: 'One big floor', detail: 'Everything at ground level', fx: { cost: 35, cap: 60, access: 40 }, note: 'Single floor = easy access for wheelchairs and buggies.', tag: 'careful' },
                { label: 'Two floors + lift', detail: 'More room, smaller footprint', fx: { cost: 55, cap: 100, access: 30 }, note: 'More space for books and seats, but lifts are expensive.', tag: 'creative' },
              ] },
              { label: 'Windows', options: [
                { label: 'Large skylights', fx: { cost: 15, light: 50 }, note: 'Lovely daylight — but you\'ll need blinds so the sun doesn\'t glare on screens.', tag: 'creative' },
                { label: 'Normal windows', fx: { cost: 8, light: 25 }, note: 'Cheaper and simpler; a bit darker inside.', tag: 'efficient' },
              ] },
              { label: 'Rooms', options: [
                { label: 'Open plan + 1 quiet room', fx: { cost: 10, cap: 20, access: 10 }, note: 'Flexible, and one quiet room for studying.', tag: 'careful' },
                { label: 'Five small rooms', fx: { cost: 25, cap: 0, access: -5 }, note: 'Private spaces, but walls and doors cost money and make it harder to get around.', tag: 'creative' },
              ] },
              { label: 'Entrance', options: [
                { label: 'Level entrance with automatic doors', fx: { cost: 8, access: 40 }, note: 'Everyone can get in on their own — a big win for accessibility.', tag: 'careful' },
                { label: 'Grand steps with a side ramp', fx: { cost: 12, access: 15 }, note: 'Looks impressive, but sends some visitors round the side.', tag: 'creative' },
              ] },
            ],
          },
          {
            type: 'choose', title: 'Feedback', prompt: 'At the public meeting, a parent says: "There\'s nowhere for small children." What do you do?',
            options: [
              { label: 'Turn part of the open space into a kids\' corner', note: 'Flexible open spaces make changes like this easy — good design adapts.', tag: 'careful' },
              { label: 'Explain the budget is used up', note: 'Honest, and sometimes true. Architects often look for cheap tweaks before saying no.', tag: 'efficient' },
              { label: 'Add a new extension', note: 'Ambitious! It would mean finding more money or cutting something else.', tag: 'creative' },
            ],
          },
        ],
        endings: {
          careful: { title: 'Built for everyone', text: 'You prioritised access and flexibility. Your library may not be the flashiest, but almost anyone can use it — and it can change as the community does.' },
          creative: { title: 'A bold landmark', text: 'You went for impact and character. Bold buildings can become loved landmarks, but they usually need extra budget or careful compromises.' },
        },
      },
      {
        name: 'pavilion',
        brief: '{TOWN} sports club needs a small pavilion: changing rooms, a kitchen and a place to watch games. Budget: 100 units. It\'s rainy and windy here.',
        objective: 'Design something practical that fits the weather and budget.',
        steps: [
          {
            type: 'decide', title: 'Design choices', prompt: 'Make each choice. Watch your meters.',
            meters: [{ id: 'cost', label: 'Budget used', start: 0, max: 100, good: 'low' }, { id: 'shelter', label: 'Weather protection', start: 10, max: 100, good: 'high' }, { id: 'view', label: 'View of the pitch', start: 10, max: 100, good: 'high' }],
            decisions: [
              { label: 'Viewing area', options: [
                { label: 'Covered balcony', fx: { cost: 30, shelter: 40, view: 50 }, note: 'Great views and dry spectators.', tag: 'creative' },
                { label: 'Big glass windows inside', fx: { cost: 25, shelter: 50, view: 35 }, note: 'Warm and dry, slightly less atmosphere.', tag: 'careful' },
              ] },
              { label: 'Materials', options: [
                { label: 'Timber frame', fx: { cost: 25, shelter: 20 }, note: 'Warm-looking and lower-carbon, needs some care in wet weather.', tag: 'creative' },
                { label: 'Brick and block', fx: { cost: 35, shelter: 30 }, note: 'Tough and weatherproof, costs more.', tag: 'careful' },
              ] },
              { label: 'Kitchen', options: [
                { label: 'Hatch onto the balcony', fx: { cost: 10, view: 10 }, note: 'Serve snacks without missing the game.', tag: 'creative' },
                { label: 'Small inside kitchen', fx: { cost: 8 }, note: 'Simple and cheaper.', tag: 'efficient' },
              ] },
            ],
          },
          {
            type: 'rank', title: 'Priorities', prompt: 'If money runs short, what would you protect first?',
            items: [
              { id: 'change', label: 'Warm, dry changing rooms', note: 'The main reason the pavilion exists — usually protected first.', tag: 'careful' },
              { id: 'view', label: 'View of the pitch', note: 'What makes it enjoyable.' },
              { id: 'kitchen', label: 'Kitchen', note: 'Raises money for the club — a clever reason to keep it.' },
              { id: 'look', label: 'Striking design', note: 'Nice to have.' },
            ],
          },
        ],
      },
    ],
  }),
  mission({
    id: 'eng-bridge', category: 'engineering', career: 'civil-engineer', title: 'Build a Footbridge', role: 'Civil engineer', icon: 'Construction', minutes: 4,
    start: 'Visit the site', skills: ['Problem solving', 'Numeracy', 'Planning', 'Technical skill'],
    did: ['Compared materials and designs', 'Balanced cost, strength and time', 'Made a safety call'],
    experienced: 'Civil engineers keep people safe while staying on budget. Strength always comes first; everything else is a trade-off.',
    cases: [{
      name: 'river',
      brief: 'Children in {TOWN} walk 2 km round to cross the river to school. The council wants a 20 m footbridge built before winter.',
      objective: 'Choose a design that\'s safe, affordable and done on time.',
      steps: [
        {
          type: 'decide', title: 'Design', prompt: 'Choose your design.',
          meters: [{ id: 'cost', label: 'Cost', start: 0, max: 100, good: 'low' }, { id: 'weeks', label: 'Weeks to build', start: 0, max: 12, good: 'low' }, { id: 'strength', label: 'Safety margin', start: 0, max: 100, good: 'high' }],
          decisions: [
            { label: 'Material', options: [
              { label: 'Steel', fx: { cost: 45, weeks: 5, strength: 50 }, note: 'Strong and fast to build with factory-made parts.', tag: 'efficient' },
              { label: 'Timber', fx: { cost: 30, weeks: 6, strength: 35 }, note: 'Cheaper and lower-carbon; needs treatment against rot.', tag: 'creative' },
              { label: 'Concrete', fx: { cost: 50, weeks: 9, strength: 55 }, note: 'Very durable, but slow — it has to cure.', tag: 'careful' },
            ] },
            { label: 'Shape', options: [
              { label: 'Simple beam', fx: { cost: 10, weeks: 2, strength: 15 }, note: 'Straightforward; works well for short spans.', tag: 'efficient' },
              { label: 'Arch', fx: { cost: 20, weeks: 3, strength: 30 }, note: 'Arches push forces outwards into the banks — very strong.', tag: 'careful' },
            ] },
          ],
        },
        {
          type: 'choose', title: 'A problem', prompt: 'Halfway through, tests show the riverbank soil is softer than expected. What do you do?',
          options: [
            { label: 'Pause and design deeper foundations', note: 'Safety first — even if it costs time. This is what engineers are trusted to do.', tag: 'careful' },
            { label: 'Carry on — the deadline matters', note: 'Engineers can be legally responsible if a structure fails. Most would never skip this.', tag: 'curious' },
            { label: 'Ask a geotechnical specialist for advice', note: 'Great instinct — engineers rely on specialists all the time.', tag: 'careful' },
          ],
        },
      ],
    }],
  }),
  mission({
    id: 'eng-circuit', category: 'engineering', career: 'electrician', title: 'Wire It Safely', role: 'Electrician', icon: 'PlugZap', minutes: 4,
    start: 'Grab your toolkit', skills: ['Hands-on skill', 'Attention to detail', 'Technical skill', 'Problem solving'],
    did: ['Matched parts to their jobs', 'Sorted safe and unsafe practices', 'Found a fault'],
    experienced: 'Electricians are practical problem-solvers who follow strict safety rules. Most of the job is careful checking — before, during and after.',
    cases: [{
      name: 'cafe',
      brief: '{A}\'s new café in {TOWN} needs lights and sockets checked before opening. You\'re the electrician.',
      objective: 'Get the café safely powered.',
      steps: [
        {
          type: 'connect', title: 'Know your parts', prompt: 'Match each part to what it does.',
          pairs: [{ left: 'Circuit breaker', right: 'Cuts power if there\'s a fault' }, { left: 'Switch', right: 'Opens or closes the circuit' }, { left: 'Earth wire', right: 'Carries stray electricity safely away' }, { left: 'Voltage tester', right: 'Checks if a wire is live' }],
          note: 'Knowing what each part does is how you spot what\'s wrong quickly.',
        },
        {
          type: 'sort', title: 'Safe or not?', prompt: 'Sort these habits.', buckets: ['Safe', 'Unsafe'],
          items: [
            { id: '1', label: 'Turn off power at the breaker before work', best: 0, note: 'Always the first step.' },
            { id: '2', label: 'Test that wires are dead before touching', best: 0, note: '"Test before you touch" — even after switching off.' },
            { id: '3', label: 'Use a wet cloth to clean a socket', best: 1, note: 'Water and electricity don\'t mix.' },
            { id: '4', label: 'Plug six heaters into one extension', best: 1, note: 'Overloading can cause fires.' },
            { id: '5', label: 'Label each circuit in the fuse box', best: 0, note: 'Helps everyone who works on it later.' },
          ],
        },
        {
          type: 'choose', title: 'Find the fault', prompt: 'When the coffee machine and kettle run together, the power trips. Most likely cause?',
          options: [
            { label: 'Too much load on one circuit — give the coffee machine its own circuit', note: 'Correct thinking — two power-hungry machines on one circuit is a classic cause.', tag: 'careful' },
            { label: 'The lights are broken', note: 'The lights aren\'t involved — it only trips when both machines run.', tag: 'curious' },
            { label: 'Replace the breaker with a bigger one', note: 'Dangerous! Breakers protect the wires; a bigger one could let them overheat.', tag: 'curious' },
          ],
        },
      ],
    }],
  }),
]
