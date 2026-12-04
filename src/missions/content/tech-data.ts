import { mission } from './helpers'

export const TECH_MISSIONS = [
  mission({
    id: 'tech-debug', category: 'technology', career: 'software-engineer', title: 'Debug a Website', role: 'Software engineer on call', icon: 'Bug', minutes: 6,
    start: 'Open the dashboard', skills: ['Problem solving', 'Critical thinking', 'Technical skill', 'Resilience'],
    did: ['Looked at how the system fits together', 'Opened clues to rule out causes', 'Found the most likely cause', 'Chose what to check next'],
    experienced: 'Debugging is detective work: you form ideas, test them against clues and rule things out. You don\'t need to know code to think like this — that\'s the skill engineers use every day.',
    cases: [
      {
        name: 'slow',
        brief: 'It\'s 7 pm. {CO}\'s online shop has suddenly stopped loading for some customers — but not all. Orders are dropping fast. You\'re the engineer on call.',
        objective: 'Find out what\'s causing the problem.',
        steps: [
          {
            type: 'choose', title: 'The system', prompt: 'Here\'s how the shop works. Where would you look first?', diagram: ['Customer\'s browser', 'Website', 'Server', 'Database'],
            options: [
              { label: 'The server logs', note: 'Good first step — logs record what went wrong behind the scenes.', tag: 'efficient' },
              { label: 'Ask customers what browser they use', note: 'Could help later, but it\'s slow. Engineers usually start with their own data.', tag: 'curious' },
              { label: 'Restart everything and hope', note: 'Sometimes it works! But you wouldn\'t learn why — so it might happen again.', tag: 'creative' },
            ],
          },
          {
            type: 'eliminate', title: 'Investigate', prompt: 'Open clues to rule out causes. Then pick the cause you think it is.',
            suspects: [
              { id: 'wifi', label: 'Customers\' Wi-Fi is bad' }, { id: 'db', label: 'The database is full' },
              { id: 'deploy', label: 'Today\'s new code update has a bug' }, { id: 'traffic', label: 'Too many visitors at once' },
              { id: 'images', label: 'Product photos are too big' },
            ],
            clues: [
              { id: 'c1', kind: 'log', title: 'Server logs', body: 'ERROR at 18:02: discount() crashed — "price is undefined"\nERROR at 18:02: discount() crashed…\n(repeated 4,120 times)', rulesOut: ['wifi'] },
              { id: 'c2', kind: 'data', title: 'Database status', body: 'Storage used: 41%\nStatus: healthy', rulesOut: ['db'] },
              { id: 'c3', kind: 'data', title: 'Visitor count', body: 'Visitors now: 310\nUsual Friday evening: 290–350', rulesOut: ['traffic'] },
              { id: 'c4', kind: 'timeline', title: 'Update history', body: '17:58 — new "weekend discount" code released\n18:02 — first errors', rulesOut: ['images'] },
              { id: 'c5', kind: 'note', title: 'Support tickets', body: '"Broken when I add sale items to my basket"\n"Normal items work fine"', rulesOut: ['wifi', 'images'] },
            ],
            answer: 'deploy', right: 'Yes — errors started 4 minutes after the discount code went live, and only sale items break. That pattern points to the update.', wrong: 'Look at the timing: errors began right after the 17:58 update, and only sale items fail. Clues like that usually point to new code.',
          },
          {
            type: 'choose', title: 'What next?', prompt: 'You think the discount update is the cause. What would you do now?',
            options: [
              { label: 'Undo the update to get the shop working, then fix it calmly', note: 'This is what most teams do: stop the damage first, then investigate properly.', tag: 'careful' },
              { label: 'Fix the code live, right now', note: 'Fast, but risky under pressure — you might create a new bug.', tag: 'creative' },
              { label: 'Wait until Monday', note: 'Customers can\'t buy sale items all weekend — that\'s a lot of lost orders.', tag: 'curious' },
            ],
          },
        ],
      },
      {
        name: 'login',
        brief: 'Students at {TOWN} School can\'t log in to their homework app — but only on phones. Laptops work. The head teacher has emailed you.',
        objective: 'Track down why phone logins fail.',
        steps: [
          {
            type: 'choose', title: 'First move', prompt: 'Only phones fail. What does that tell you?',
            diagram: ['Phone / Laptop', 'Login page', 'Server', 'Student database'],
            options: [
              { label: 'The problem is probably in something phones do differently', note: 'Exactly — if laptops work, the server and database are probably fine.', tag: 'efficient' },
              { label: 'The database is broken', note: 'If the database were broken, laptops would fail too.', tag: 'curious' },
              { label: 'Students forgot their passwords', note: 'Possible for a few, but not for everyone on phones at once.', tag: 'curious' },
            ],
          },
          {
            type: 'eliminate', title: 'Investigate', prompt: 'Open clues to rule out causes. Then pick one.',
            suspects: [
              { id: 'server', label: 'The server is down' }, { id: 'pw', label: 'Passwords were reset' },
              { id: 'button', label: 'The new login button doesn\'t work on small screens' }, { id: 'wifi', label: 'School Wi-Fi blocks phones' },
            ],
            clues: [
              { id: 'c1', kind: 'data', title: 'Server status', body: 'Uptime: 100%. Laptop logins today: 812.', rulesOut: ['server'] },
              { id: 'c2', kind: 'note', title: 'Student report', body: '"It fails at home on 4G too."', rulesOut: ['wifi'] },
              { id: 'c3', kind: 'log', title: 'Login attempts', body: 'Phone login attempts reaching server: 0\nLaptop attempts: 812', rulesOut: ['pw'] },
              { id: 'c4', kind: 'timeline', title: 'Changes this week', body: 'Monday: new login page design released (bigger logo, button moved).', rulesOut: [] },
            ],
            answer: 'button', right: 'Right — phone attempts never even reach the server, and the login page changed on Monday. The new button probably isn\'t working on small screens.', wrong: 'Notice that zero phone logins reach the server, and the login page changed on Monday. The problem is probably on the page itself.',
          },
        ],
      },
    ],
  }),
  mission({
    id: 'tech-logic', category: 'technology', career: 'app-developer', title: 'Solve a Logic Puzzle', role: 'App developer', icon: 'Puzzle', minutes: 4,
    start: 'Open the code', skills: ['Problem solving', 'Attention to detail', 'Technical skill', 'Curiosity'],
    did: ['Traced code step by step', 'Predicted what a program does', 'Spotted a logic bug'],
    experienced: 'A lot of programming is reading code slowly and asking "what happens next?". No memorised facts needed — just careful, logical thinking.',
    cases: [{
      name: 'badges',
      brief: '{A}\'s fitness app gives badges for daily steps. Users say the badges are wrong. You\'re reading the code — written in plain, simple steps.',
      objective: 'Work out what the code does and find the bug.',
      steps: [
        {
          type: 'choose', title: 'Trace it', prompt: 'If someone walks 7,000 steps, which badge do they get?',
          code: ['steps = 7000', 'if steps > 10000:', '    badge = "Gold"', 'else if steps > 5000:', '    badge = "Silver"', 'else:', '    badge = "Keep going"'],
          options: [
            { label: 'Silver', note: 'Correct — 7,000 isn\'t over 10,000, but it is over 5,000.', tag: 'careful' },
            { label: 'Gold', note: 'Check line 2: 7,000 is not more than 10,000.', tag: 'curious' },
            { label: 'Keep going', note: 'Line 4 checks for more than 5,000 — and 7,000 is.', tag: 'curious' },
          ],
        },
        {
          type: 'choose', title: 'Find the bug', prompt: 'A user walked EXACTLY 10,000 steps and got Silver. They\'re annoyed. Which line causes it?',
          code: ['if steps > 10000:', '    badge = "Gold"', 'else if steps > 5000:', '    badge = "Silver"'],
          options: [
            { label: 'Line 1 — "> 10000" should be ">= 10000"', note: 'Yes! "More than" leaves out exactly 10,000. This "off by one" bug is one of the most common in programming.', tag: 'careful' },
            { label: 'Line 3', note: 'Line 3 only runs if line 1 was false. The real problem is that line 1 misses exactly 10,000.', tag: 'curious' },
            { label: 'Line 2', note: 'Line 2 is fine — it just never runs for 10,000 because of line 1.', tag: 'curious' },
          ],
        },
        {
          type: 'connect', title: 'Predict it', prompt: 'With the bug fixed (>= 10000), match the steps to the badge.',
          pairs: [{ left: '12,000 steps', right: 'Gold' }, { left: '10,000 steps', right: 'Gold (now fixed!)' }, { left: '6,500 steps', right: 'Silver' }, { left: '3,000 steps', right: 'Keep going' }],
          note: 'You just tested your fix with different inputs — exactly what developers do before releasing an update.',
        },
      ],
    }],
  }),
  mission({
    id: 'tech-system', category: 'technology', career: 'product-manager', title: 'Design a System', role: 'Product lead', icon: 'Network', minutes: 5,
    start: 'Start planning', skills: ['Planning', 'Problem solving', 'Teamwork', 'Critical thinking'],
    did: ['Balanced cost, speed and reliability', 'Made trade-offs', 'Explained your choices'],
    experienced: 'Building tech is full of trade-offs: faster often costs more, simpler can be less powerful. Product and engineering teams make choices like these every week.',
    cases: [{
      name: 'canteen',
      brief: '{TOWN} School wants an app so students can pre-order lunch. You have a small budget and 6 weeks.',
      objective: 'Design a system that works on day one — without going over budget.',
      steps: [
        {
          type: 'decide', title: 'Build it', prompt: 'Make each decision. Watch the meters.',
          meters: [{ id: 'cost', label: 'Budget used', start: 0, max: 100, good: 'low' }, { id: 'weeks', label: 'Weeks needed', start: 0, max: 6, good: 'low' }, { id: 'rel', label: 'Reliability', start: 20, max: 100, good: 'high' }],
          decisions: [
            { label: 'What will you build?', options: [
              { label: 'A website that works on any phone', fx: { cost: 25, weeks: 2, rel: 20 }, note: 'A web app reaches everyone fast — a popular first choice.', tag: 'efficient' },
              { label: 'Separate iPhone and Android apps', fx: { cost: 55, weeks: 4, rel: 25 }, note: 'Feels polished, but doubles the work.', tag: 'creative' },
            ] },
            { label: 'Where will data live?', options: [
              { label: 'A managed cloud database', fx: { cost: 20, weeks: 1, rel: 35 }, note: 'Someone else handles backups — reliable and quick.', tag: 'careful' },
              { label: 'A spare computer in the school office', fx: { cost: 5, weeks: 1, rel: 5 }, note: 'Cheap, but if it switches off at lunchtime, nobody eats.', tag: 'curious' },
            ] },
            { label: 'How will you launch?', options: [
              { label: 'Test with one class first', fx: { cost: 5, weeks: 1, rel: 25 }, note: 'Small tests catch problems before 800 hungry students do.', tag: 'careful' },
              { label: 'Launch to the whole school at once', fx: { cost: 0, weeks: 0, rel: -10 }, note: 'Faster, but any bug hits everyone at once.', tag: 'creative' },
            ] },
          ],
        },
        {
          type: 'rank', title: 'Must-haves', prompt: 'Rank which features matter most for launch day.',
          items: [
            { id: 'order', label: 'Order and pay for lunch', note: 'The core job — without it, there\'s no app.', tag: 'efficient' },
            { id: 'allergy', label: 'Allergy warnings', note: 'Safety features are often must-haves, not extras.', tag: 'careful' },
            { id: 'rate', label: 'Rate your meal', note: 'Nice, but it can wait for version 2.' },
            { id: 'dark', label: 'Dark mode', note: 'Popular, but not essential on day one.' },
          ],
        },
      ],
    }],
  }),
]

export const DATA_MISSIONS = [
  mission({
    id: 'data-pattern', category: 'data', career: 'data-analyst', title: 'Find the Pattern', role: 'Data analyst', icon: 'ChartLine', minutes: 5,
    start: 'Open the data', skills: ['Data analysis', 'Critical thinking', 'Numeracy', 'Communication'],
    did: ['Read a chart', 'Spotted a pattern', 'Separated patterns from causes', 'Made a recommendation'],
    experienced: 'Data analysts turn numbers into decisions — and the trickiest part is not claiming more than the data shows. "These go together" is not the same as "this causes that".',
    cases: [{
      name: 'icecream',
      brief: '{A} runs a beach café in {TOWN}. They\'ve noticed that on days they sell lots of ice cream, they also sell lots of sunscreen. They want your advice.',
      objective: 'Work out what\'s really going on in the data.',
      steps: [
        {
          type: 'choose', title: 'Read the chart', prompt: 'What pattern do you see?',
          chart: { caption: 'Average daily sales by temperature', labels: ['15°C', '20°C', '25°C', '30°C'], series: [{ label: 'Ice creams', values: [20, 45, 80, 130] }, { label: 'Sunscreens', values: [3, 8, 15, 24] }] },
          options: [
            { label: 'Both rise as the temperature rises', note: 'Spot on — both go up together on hotter days.', tag: 'careful' },
            { label: 'Ice cream sales cause sunscreen sales', note: 'They rise together, but look at what else is changing: temperature.', tag: 'curious' },
            { label: 'There\'s no pattern', note: 'Look again — both bars grow steadily from left to right.', tag: 'curious' },
          ],
        },
        {
          type: 'sort', title: 'Supported or not?', prompt: 'Does the data support each claim?', buckets: ['Supported', 'Not supported'],
          items: [
            { id: '1', label: 'Hot days bring more sales', best: 0, note: 'Clear in the chart.' },
            { id: '2', label: 'Ice cream makes people buy sunscreen', best: 1, note: 'Heat probably drives both. This is called a hidden cause.' },
            { id: '3', label: 'Stock more ice cream when it\'s forecast to be hot', best: 0, note: 'A sensible action based on the pattern.' },
            { id: '4', label: 'Sunscreen will sell well in winter if we lower the price', best: 1, note: 'The data says nothing about price or winter.' },
          ],
        },
        {
          type: 'write', title: 'Advice', prompt: 'Write one sentence of advice for {A}.', placeholder: 'e.g. Check the weather forecast and order extra stock before hot days.', min: 20,
          look: [{ words: ['hot', 'temperature', 'weather', 'forecast', 'sun'], note: 'You linked your advice to the real driver: temperature.' }, { words: ['stock', 'order', 'more', 'prepare', 'staff'], note: 'You gave an action {A} can take.' }],
        },
      ],
    }],
  }),
  mission({
    id: 'data-ai', category: 'data', career: 'machine-learning-engineer', title: 'Train a Fair AI', role: 'Machine learning engineer', icon: 'BrainCircuit', minutes: 5,
    start: 'Start training', skills: ['Critical thinking', 'Data analysis', 'Attention to detail', 'Problem solving'],
    did: ['Labelled training examples', 'Noticed a bias in the data', 'Chose a fix'],
    experienced: 'AI learns from examples. If the examples are unbalanced, the AI will be too. Spotting that early — and fixing it — is a big part of machine learning work.',
    cases: [{
      name: 'recycle',
      brief: '{CO} is building a camera bin that sorts rubbish into "recycle" and "general waste". You\'re preparing the examples the AI will learn from.',
      objective: 'Label the examples and make sure the AI learns fairly.',
      steps: [
        {
          type: 'sort', title: 'Label the examples', prompt: 'Where should each item go?', buckets: ['Recycle', 'General waste'],
          items: [
            { id: '1', label: 'Clean plastic bottle', best: 0, note: 'Most recycling systems accept clean bottles.' },
            { id: '2', label: 'Greasy pizza box', best: 1, note: 'Grease usually ruins cardboard recycling — a tricky one!' },
            { id: '3', label: 'Aluminium can', best: 0, note: 'Metal cans are very recyclable.' },
            { id: '4', label: 'Crisp packet', best: 1, note: 'Usually not recyclable in household bins.' },
            { id: '5', label: 'Clean newspaper', best: 0, note: 'Paper is easy to recycle.' },
          ],
        },
        {
          type: 'choose', title: 'Check the data', prompt: 'Your training photos: how many of each?',
          chart: { caption: 'Training photos', labels: ['Bottles', 'Cans', 'Paper', 'Food packaging'], series: [{ label: 'Photos', values: [900, 850, 40, 30] }] },
          options: [
            { label: 'There are hardly any paper or packaging photos — the AI won\'t learn those well', note: 'Exactly. With only 30–40 examples, the AI will often get those wrong.', tag: 'careful' },
            { label: 'Looks fine — lots of photos overall', note: 'The total is big, but it\'s unbalanced. The AI will be great at bottles and poor at packaging.', tag: 'curious' },
          ],
        },
        {
          type: 'choose', title: 'Fix it', prompt: 'What would you do before training?',
          options: [
            { label: 'Collect more photos of paper and packaging', note: 'The most common fix — balance the examples.', tag: 'careful' },
            { label: 'Train anyway and fix mistakes later', note: 'Some teams do this, but users would see lots of errors first.', tag: 'creative' },
            { label: 'Remove paper and packaging from the bin\'s job', note: 'Simpler, but then the bin does less. A real trade-off!', tag: 'efficient' },
          ],
        },
      ],
    }],
  }),
  mission({
    id: 'data-sports', category: 'data', career: 'sports-data-analyst', title: 'Pick the Player', role: 'Sports data analyst', icon: 'Trophy', minutes: 4,
    start: 'Open the stats', skills: ['Data analysis', 'Numeracy', 'Critical thinking', 'Communication'],
    did: ['Compared players with numbers', 'Chose which stats matter', 'Made a recommendation to the coach'],
    experienced: 'Sports analysts help coaches see what the eye misses. Choosing the right numbers to look at matters more than having lots of them.',
    cases: [{
      name: 'striker',
      brief: 'The {TOWN} under-16 football team needs a striker for the final. The coach asks you to compare three players.',
      objective: 'Recommend a player using the data.',
      steps: [
        {
          type: 'rank', title: 'What matters?', prompt: 'For a striker, rank these stats from most to least useful.',
          items: [
            { id: 'conv', label: 'Shots that become goals (%)', note: 'Conversion shows how clinical a striker is.', tag: 'careful' },
            { id: 'goals', label: 'Total goals', note: 'Useful, but players who played more games will naturally have more.' },
            { id: 'pass', label: 'Passes completed', note: 'Matters more for midfielders.' },
            { id: 'height', label: 'Height', note: 'Rarely tells you much on its own.' },
          ],
        },
        {
          type: 'choose', title: 'Compare', prompt: 'Who would you pick?',
          chart: { caption: 'Season stats', labels: ['{A}', '{B}', '{C}'], series: [{ label: 'Goals', values: [12, 9, 6] }, { label: 'Games played', values: [20, 10, 8] }] },
          options: [
            { label: '{B} — almost a goal a game', note: '9 goals in 10 games beats 12 in 20. Rates often tell you more than totals.', tag: 'careful' },
            { label: '{A} — most goals', note: 'Most goals, but over twice as many games. Per game, {A} scores less.', tag: 'curious' },
            { label: '{C} — fewest games, so most rested', note: 'An interesting angle! Fitness data would help test it.', tag: 'creative' },
          ],
        },
      ],
    }],
  }),
]
