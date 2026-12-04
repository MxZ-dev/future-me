import { mission } from './helpers'

export const POLICY_MISSIONS = [
  mission({
    id: 'pol-budget', category: 'policy', career: 'policy-analyst', title: 'Spend the City Budget', role: 'Policy adviser', icon: 'Landmark', minutes: 5,
    start: 'Open the budget', skills: ['Critical thinking', 'Data analysis', 'Communication', 'Empathy'],
    did: ['Made trade-offs between groups', 'Read evidence', 'Explained a decision to the public'],
    experienced: 'Policy is about choices: there\'s never enough money for everything. Good policy-makers use evidence, think about who\'s affected and explain decisions clearly.',
    cases: [{
      name: 'city',
      brief: '{TOWN} council has 100 units of extra money this year. Residents want many things. You advise the mayor, {A}.',
      objective: 'Recommend how to spend it — and explain why.',
      steps: [
        {
          type: 'decide', title: 'Trade-offs', prompt: 'Choose one option for each area.',
          meters: [{ id: 'cost', label: 'Budget used', start: 0, max: 100, good: 'low' }, { id: 'happy', label: 'Residents helped', start: 0, max: 100, good: 'high' }, { id: 'future', label: 'Long-term benefit', start: 0, max: 100, good: 'high' }],
          decisions: [
            { label: 'Transport', options: [
              { label: 'Safer cycle lanes', fx: { cost: 30, happy: 20, future: 30 }, note: 'Helps health and pollution over time.', tag: 'careful' },
              { label: 'Fix potholes everywhere', fx: { cost: 35, happy: 35, future: 10 }, note: 'Very popular, quick to notice.', tag: 'efficient' },
            ] },
            { label: 'Young people', options: [
              { label: 'Reopen the youth centre', fx: { cost: 30, happy: 25, future: 25 }, note: 'Evidence suggests youth centres can reduce loneliness and trouble.', tag: 'careful' },
              { label: 'Free summer events', fx: { cost: 15, happy: 20, future: 5 }, note: 'Cheaper and fun, but only for a few weeks.', tag: 'efficient' },
            ] },
            { label: 'Environment', options: [
              { label: 'Plant 2,000 trees', fx: { cost: 20, happy: 10, future: 30 }, note: 'Slow to show results, but cooler streets and cleaner air later.', tag: 'careful' },
              { label: 'More recycling bins', fx: { cost: 10, happy: 10, future: 10 }, note: 'Cheap and practical.', tag: 'efficient' },
            ] },
          ],
        },
        {
          type: 'write', title: 'Explain it', prompt: 'Write one sentence the mayor could say to explain the plan.', placeholder: 'e.g. We chose projects that help young people today and make our town healthier for years.', min: 20,
          look: [{ words: ['because', 'so ', 'help', 'benefit'], note: 'You explained the reason.' }, { words: ['young', 'resident', 'everyone', 'families', 'people'], note: 'You said who benefits.' }],
        },
      ],
    }],
  }),
  mission({
    id: 'pol-negotiate', category: 'policy', career: 'diplomat', title: 'Negotiate the River', role: 'Diplomat', icon: 'Handshake', minutes: 5,
    start: 'Enter the talks', skills: ['Persuasion', 'Empathy', 'Communication', 'Critical thinking'],
    did: ['Understood the other side\'s needs', 'Found shared interests', 'Proposed a compromise'],
    experienced: 'Diplomats negotiate between countries. The secret is often understanding what the other side really needs — not just what they say they want.',
    cases: [{
      name: 'river',
      brief: 'Two fictional countries, Aravel and Benmor, share a river. Aravel (upstream) wants to build a dam for electricity. Benmor (downstream) fears farms will dry up. You represent Benmor.',
      objective: 'Reach a deal that protects Benmor\'s farmers.',
      steps: [
        {
          type: 'sort', title: 'What do they need?', prompt: 'Sort each statement.', buckets: ['Aravel needs', 'Benmor needs', 'Both need'],
          items: [
            { id: '1', label: 'Cheap electricity', best: 0, note: 'The main reason for the dam.' },
            { id: '2', label: 'Water for farms in summer', best: 1, note: 'Your country\'s biggest worry.' },
            { id: '3', label: 'Avoiding floods', best: 2, note: 'A dam can control floods — good for both!' },
            { id: '4', label: 'A peaceful relationship', best: 2, note: 'Neither wants conflict.' },
          ],
        },
        {
          type: 'choose', title: 'Opening move', prompt: 'How do you open the talks?',
          options: [
            { label: '"We both want to avoid floods — let\'s start there."', note: 'Starting with shared interests builds trust.', tag: 'careful' },
            { label: '"Stop the dam or there will be consequences."', note: 'Threats can make the other side dig in.', tag: 'curious' },
            { label: '"What would make this dam a success for you?"', note: 'Listening first — a powerful diplomatic move.', tag: 'creative' },
          ],
        },
        {
          type: 'choose', title: 'The deal', prompt: 'Which proposal would you put forward?',
          options: [
            { label: 'Dam goes ahead, but must release a guaranteed amount of water in summer', note: 'A classic compromise — both sides get what they need most.', tag: 'careful' },
            { label: 'Benmor gets some of the electricity in exchange', note: 'Creative trade — sharing benefits can make deals stick.', tag: 'creative' },
            { label: 'No dam at all', note: 'Best for Benmor short-term, but Aravel would probably walk away.', tag: 'curious' },
          ],
        },
      ],
    }],
  }),
  mission({
    id: 'pol-outbreak', category: 'policy', career: 'epidemiologist', title: 'Track an Outbreak', role: 'Epidemiologist', icon: 'ShieldPlus', minutes: 5,
    start: 'Open the case map', skills: ['Data analysis', 'Research', 'Critical thinking', 'Communication'],
    did: ['Looked for patterns in cases', 'Found a likely source', 'Recommended a proportionate action'],
    experienced: 'Epidemiologists are disease detectives. They look for patterns — who got ill, where, when — to protect whole communities.',
    cases: [{
      name: 'stomach',
      brief: 'In one week, 24 people in {TOWN} got a (fictional) stomach bug. The health office asks you to find out why.',
      objective: 'Find the likely source and decide what to do.',
      steps: [
        {
          type: 'choose', title: 'Who got ill?', prompt: 'Which pattern stands out?',
          chart: { caption: 'Cases by where people ate last weekend', labels: ['Food market', 'Café', 'Home', 'School canteen'], series: [{ label: 'Ill', values: [19, 2, 2, 1] }, { label: 'Not ill', values: [40, 55, 120, 200] }] },
          options: [
            { label: 'Most ill people ate at the food market', note: 'Yes — 19 of 24 cases link to the market. That\'s a strong pattern.', tag: 'careful' },
            { label: 'The school canteen — it served the most people', note: 'It served many people, but only 1 got ill. Look at the proportion.', tag: 'curious' },
          ],
        },
        {
          type: 'eliminate', title: 'Narrow it down', prompt: 'Open clues to rule out stalls at the market.',
          suspects: [{ id: 'salad', label: 'Salad stall' }, { id: 'curry', label: 'Curry stall' }, { id: 'juice', label: 'Juice stall' }, { id: 'bread', label: 'Bread stall' }],
          clues: [
            { id: 'c1', kind: 'data', title: 'Interviews', body: 'Of 19 ill people, 18 had juice. Only 6 had curry. Only 4 had salad.', rulesOut: ['curry', 'salad'] },
            { id: 'c2', kind: 'note', title: 'Bread stall', body: 'Sold out by 10 am — most ill people arrived after 11.', rulesOut: ['bread'] },
            { id: 'c3', kind: 'note', title: 'Inspector', body: 'Juice stall\'s fridge was broken on Saturday.', rulesOut: [] },
          ],
          answer: 'juice', right: 'Strong reasoning — almost every ill person had juice, and the fridge was broken.', wrong: 'Look again: 18 of 19 ill people had juice, and that stall\'s fridge was broken.',
        },
        {
          type: 'choose', title: 'Action', prompt: 'What do you recommend?',
          options: [
            { label: 'Close the juice stall until it\'s inspected, and tell the public calmly', note: 'Targeted and proportionate — fix the source without panic.', tag: 'careful' },
            { label: 'Close the whole market for a month', note: 'Very cautious, but it would hurt many businesses that weren\'t the problem.', tag: 'curious' },
          ],
        },
      ],
    }],
  }),
]

export const ENVIRONMENT_MISSIONS = [
  mission({
    id: 'env-river', category: 'environment', career: 'environmental-scientist', title: 'Who\'s Polluting the River?', role: 'Environmental scientist', icon: 'Droplets', minutes: 5,
    start: 'Collect samples', skills: ['Research', 'Data analysis', 'Critical thinking', 'Curiosity'],
    did: ['Collected and compared samples', 'Ruled out suspects', 'Recommended action'],
    experienced: 'Environmental scientists use fieldwork and data to find what\'s harming nature — and work with people to fix it.',
    cases: [{
      name: 'fish',
      brief: 'Fish are dying in a stretch of {TOWN} river. There are four possible sources upstream.',
      objective: 'Find the most likely source.',
      steps: [
        {
          type: 'choose', title: 'Sampling', prompt: 'Pollution level at four points along the river (higher = worse). Where does it start?',
          chart: { caption: 'Pollution level by sample point (upstream → downstream)', labels: ['Point A', 'Point B', 'Point C', 'Point D'], series: [{ label: 'Pollution', values: [5, 6, 48, 52] }] },
          options: [
            { label: 'Between Points B and C', note: 'Exactly — it jumps from 6 to 48 there. The source is probably between them.', tag: 'careful' },
            { label: 'At Point D — it\'s highest', note: 'Highest, yes, but it was already high at C. Look for where it jumps.', tag: 'curious' },
          ],
        },
        {
          type: 'eliminate', title: 'Suspects', prompt: 'Open clues to rule out suspects.',
          suspects: [{ id: 'farm', label: 'Dairy farm' }, { id: 'factory', label: 'Paint factory' }, { id: 'houses', label: 'New housing estate' }, { id: 'golf', label: 'Golf course' }],
          clues: [
            { id: 'c1', kind: 'map', title: 'Map', body: 'Between B and C: the dairy farm and the housing estate.\nGolf course and paint factory are below Point C.', rulesOut: ['factory', 'golf'] },
            { id: 'c2', kind: 'data', title: 'Lab test', body: 'High levels of animal waste nutrients. No paint chemicals.', rulesOut: ['houses'] },
            { id: 'c3', kind: 'note', title: 'Farmer\'s note', body: 'Slurry tank overflowed during last week\'s storm.', rulesOut: [] },
          ],
          answer: 'farm', right: 'Yes — location, lab results and the storm overflow all point to the farm.', wrong: 'The lab found animal waste, and only the farm and houses are in the right place.',
        },
        {
          type: 'choose', title: 'What next?', prompt: 'How would you approach the farmer, {A}?',
          options: [
            { label: 'Share the evidence and work together on a bigger, covered tank', note: 'Collaboration often fixes problems faster than punishment.', tag: 'careful' },
            { label: 'Report them for a fine immediately', note: 'Sometimes required by law — but working together prevents future spills.', tag: 'efficient' },
          ],
        },
      ],
    }],
  }),
  mission({
    id: 'env-island', category: 'environment', career: 'renewable-energy-engineer', title: 'Power the Island', role: 'Renewable energy engineer', icon: 'Wind', minutes: 5,
    start: 'Fly to the island', skills: ['Problem solving', 'Planning', 'Numeracy', 'Technical skill'],
    did: ['Mixed different clean energy sources', 'Balanced cost and reliability', 'Planned for windless nights'],
    experienced: 'Renewable energy engineers design systems that keep the lights on even when the sun sets or the wind drops — balancing cost, reliability and nature.',
    cases: [{
      name: 'island',
      brief: 'A small (fictional) island runs on noisy, expensive diesel generators. The 2,000 people who live there want clean power.',
      objective: 'Design a clean energy system that works day and night.',
      steps: [
        {
          type: 'decide', title: 'Your energy mix', prompt: 'Choose your system.',
          meters: [{ id: 'cost', label: 'Cost', start: 0, max: 100, good: 'low' }, { id: 'day', label: 'Daytime power', start: 0, max: 100, good: 'high' }, { id: 'night', label: 'Night-time power', start: 0, max: 100, good: 'high' }],
          decisions: [
            { label: 'Main source', options: [
              { label: 'Solar panels', fx: { cost: 30, day: 70, night: 0 }, note: 'Sunny island — solar is cheap and reliable by day.', tag: 'efficient' },
              { label: 'Wind turbines', fx: { cost: 40, day: 45, night: 45 }, note: 'Works day and night when it\'s windy.', tag: 'careful' },
            ] },
            { label: 'Second source', options: [
              { label: 'Add some wind', fx: { cost: 20, day: 20, night: 30 }, note: 'Mixing sources makes the system more reliable.', tag: 'careful' },
              { label: 'Add more solar', fx: { cost: 15, day: 30, night: 0 }, note: 'Cheap, but doesn\'t help at night.', tag: 'efficient' },
            ] },
            { label: 'Storage', options: [
              { label: 'Big batteries', fx: { cost: 30, night: 45 }, note: 'Stores daytime sun for the evening.', tag: 'careful' },
              { label: 'Keep one diesel generator as backup', fx: { cost: 5, night: 30 }, note: 'Cheap safety net — a realistic step on the way to fully clean.', tag: 'efficient' },
            ] },
          ],
        },
        {
          type: 'choose', title: 'Community meeting', prompt: 'Some islanders worry turbines will spoil the view of the bay.',
          options: [
            { label: 'Show them a few site options and let them help decide', note: 'Involving the community builds support.', tag: 'careful' },
            { label: 'Explain the benefits and build anyway', note: 'Faster, but can create long-term opposition.', tag: 'efficient' },
            { label: 'Put turbines offshore', note: 'Possible, but more expensive.', tag: 'creative' },
          ],
        },
      ],
    }],
  }),
  mission({
    id: 'env-wildlife', category: 'environment', career: 'wildlife-biologist', title: 'Camera Trap Survey', role: 'Wildlife biologist', icon: 'PawPrint', minutes: 4,
    start: 'Check the cameras', skills: ['Research', 'Attention to detail', 'Curiosity', 'Data analysis'],
    did: ['Sorted camera trap observations', 'Spotted a pattern', 'Recommended a protection plan'],
    experienced: 'Wildlife biologists spend lots of time with data from the field — photos, tracks and counts — to understand what animals need.',
    cases: [{
      name: 'forest',
      brief: 'You set 6 camera traps in a forest near {TOWN} to learn about a rare (fictional) wildcat. A road is planned nearby.',
      objective: 'Use the camera data to advise on the road.',
      steps: [
        {
          type: 'sort', title: 'Sort the photos', prompt: 'Sort each camera note.', buckets: ['Wildcat', 'Other animal', 'Not useful'],
          items: [
            { id: '1', label: 'Striped tail, pointed ears, night', best: 0, note: 'Classic wildcat features.' },
            { id: '2', label: 'Large deer at dawn', best: 1, note: 'Useful for the ecosystem picture.' },
            { id: '3', label: 'Blurry leaf blowing', best: 2, note: 'Cameras often trigger on wind.' },
            { id: '4', label: 'Small cat, striped, crossing a stream', best: 0, note: 'Another wildcat sighting — streams matter!' },
            { id: '5', label: 'Pet dog with a collar', best: 1, note: 'Shows people walk here with pets.' },
          ],
        },
        {
          type: 'choose', title: 'The pattern', prompt: 'Most wildcat photos were at cameras along the stream. The road would cross the stream. You recommend…',
          options: [
            { label: 'A wildlife tunnel under the road at the stream crossing', note: 'A real, widely used solution that lets animals cross safely.', tag: 'careful' },
            { label: 'Move the road further away', note: 'Best for the cats, but may cost much more — worth proposing!', tag: 'creative' },
            { label: 'Build it as planned — cats will adapt', note: 'Roads are a major danger to wildcats. The data suggests a risk.', tag: 'curious' },
          ],
        },
      ],
    }],
  }),
]
