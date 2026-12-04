import { mission } from './helpers'

export const BUSINESS_MISSIONS = [
  mission({
    id: 'biz-startup', category: 'business', career: 'entrepreneur', title: 'Launch a Startup', role: 'Founder', icon: 'Rocket', minutes: 6,
    start: 'Open your pitch deck', skills: ['Planning', 'Persuasion', 'Problem solving', 'Leadership'],
    did: ['Chose target users', 'Set pricing and a business model', 'Split a limited budget', 'Saw the results of your strategy'],
    experienced: 'Entrepreneurs make decisions with incomplete information and limited money. There\'s rarely one right answer — just trade-offs between growth, cost and risk.',
    cases: [
      {
        name: 'volunteer',
        brief: '{A}, a student, wants to build an app that helps people find local volunteering opportunities. You\'re the co-founder, with a budget of 100 coins.',
        objective: 'Make smart early decisions — then see what happens.',
        steps: [
          {
            type: 'decide', title: 'Big decisions', prompt: 'Make each decision. Watch your meters.',
            meters: [{ id: 'money', label: 'Coins spent', start: 0, max: 100, good: 'low' }, { id: 'users', label: 'Early users', start: 0, max: 100, good: 'high' }, { id: 'risk', label: 'Risk', start: 10, max: 100, good: 'low' }],
            decisions: [
              { label: 'Who is it for first?', options: [
                { label: 'Teenagers who need volunteer hours', fx: { users: 30, risk: -5 }, note: 'A specific group with a clear need — a strong starting point.', tag: 'careful' },
                { label: 'Everyone', fx: { users: 15, risk: 15 }, note: 'Huge market, but hard to reach anyone well at the start.', tag: 'growth' },
              ] },
              { label: 'How will it make money?', options: [
                { label: 'Free for volunteers; charities pay a small fee', fx: { users: 20, risk: 5 }, note: 'A common model — the side with more money pays.', tag: 'careful' },
                { label: 'Users pay £2 a month', fx: { users: -10, risk: 10 }, note: 'Asking volunteers to pay may scare people off.', tag: 'growth' },
                { label: 'Free with ads', fx: { users: 15, risk: 10 }, note: 'Free helps growth, but ads need lots of users to earn much.', tag: 'growth' },
              ] },
              { label: 'First version', options: [
                { label: 'Simple list + sign-up button', fx: { money: 20, users: 10, risk: -5 }, note: 'A small first version lets you test the idea cheaply.', tag: 'careful' },
                { label: 'Full app with maps, chat and badges', fx: { money: 55, users: 15, risk: 20 }, note: 'Impressive, but expensive before you know people want it.', tag: 'growth' },
              ] },
            ],
          },
          {
            type: 'allocate', title: 'Spend the rest', prompt: 'Split 60 coins between these.', budget: 60, unit: 'coins',
            items: [
              { id: 'ads', label: 'Online ads', high: 'Lots of downloads fast — but you spent before checking users actually wanted the product.', low: 'Fewer people will find you at first.', tag: 'growth' },
              { id: 'test', label: 'Talking to users and testing', high: 'You learned what people really want before spending big — a classic smart move.', low: 'You might build something nobody needs.', tag: 'careful' },
              { id: 'partners', label: 'Partnering with schools and charities', high: 'Partners bring trust and users for little cost.', low: 'You\'ll have to find charities one by one.', tag: 'careful' },
              { id: 'save', label: 'Savings for emergencies', high: 'Safe and steady — you can survive surprises.', low: 'One unexpected bill could hurt.', tag: 'careful' },
            ],
          },
        ],
        endings: {
          growth: { title: 'Fast growth, higher risk', text: 'You prioritised growth over keeping costs low. Some entrepreneurs choose this — it can pay off big, but it also increases the risk of running out of money before the idea is proven.' },
          careful: { title: 'Test, learn, then grow', text: 'You started small, focused on real users and kept money in reserve. Slower at first, but you\'ll learn what works before betting big — a strategy many successful founders use.' },
        },
      },
      {
        name: 'lunchbox',
        brief: '{A} has designed a reusable lunchbox that keeps food cold without ice packs. You have 100 coins to get it off the ground in {TOWN}.',
        objective: 'Decide how to launch — then see what happens.',
        steps: [
          {
            type: 'decide', title: 'Launch plan', prompt: 'Choose your strategy.',
            meters: [{ id: 'money', label: 'Coins spent', start: 0, max: 100, good: 'low' }, { id: 'sales', label: 'Expected sales', start: 0, max: 100, good: 'high' }, { id: 'risk', label: 'Risk', start: 10, max: 100, good: 'low' }],
            decisions: [
              { label: 'How many to make first?', options: [
                { label: '100 (small batch)', fx: { money: 25, sales: 15, risk: -5 }, note: 'Less risk if they don\'t sell — though each one costs more to make.', tag: 'careful' },
                { label: '2,000 (bulk)', fx: { money: 70, sales: 40, risk: 30 }, note: 'Cheaper per box, but if they don\'t sell you\'re stuck with a warehouse full.', tag: 'growth' },
              ] },
              { label: 'Price', options: [
                { label: '£8 — affordable', fx: { sales: 25, risk: 5 }, note: 'More buyers, smaller profit each.', tag: 'growth' },
                { label: '£18 — premium', fx: { sales: 10, risk: 5 }, note: 'Fewer buyers, more profit each. Needs a strong story.', tag: 'careful' },
              ] },
              { label: 'Where to sell?', options: [
                { label: 'School fairs and a simple website', fx: { money: 10, sales: 15 }, note: 'Cheap, and you meet customers face to face.', tag: 'careful' },
                { label: 'Big store shelves', fx: { money: 20, sales: 30, risk: 15 }, note: 'Huge reach, but stores take a big cut and want large orders.', tag: 'growth' },
              ] },
            ],
          },
          {
            type: 'choose', title: 'Surprise!', prompt: 'A parent says the lid is hard for young kids to open. What now?',
            options: [
              { label: 'Pause sales of the next batch and improve the lid', note: 'Listening to customers early saves money later.', tag: 'careful' },
              { label: 'Keep selling and fix it in version 2', note: 'Keeps money flowing, but some customers may be disappointed.', tag: 'growth' },
              { label: 'Market it to older kids instead', note: 'Clever pivot! Changing your target audience is a real strategy.', tag: 'creative' },
            ],
          },
        ],
        endings: {
          growth: { title: 'Go big', text: 'You aimed for scale quickly. If customers love it, you\'re ahead of competitors — but you took on more risk and tied up most of your money.' },
          careful: { title: 'Steady and smart', text: 'You tested small and listened to customers. You may grow more slowly, but you\'re much less likely to run out of money.' },
        },
      },
    ],
  }),
  mission({
    id: 'biz-event', category: 'business', career: 'event-planner', title: 'Plan the Festival', role: 'Event planner', icon: 'CalendarCheck', minutes: 5,
    start: 'Start planning', skills: ['Organisation', 'Planning', 'Problem solving', 'Resilience'],
    did: ['Split a budget across priorities', 'Handled a last-minute problem', 'Kept the guests in mind'],
    experienced: 'Event planners juggle budgets, suppliers and surprises. The plan is important — but so is staying calm when it changes.',
    cases: [{
      name: 'food-fest',
      brief: '{TOWN} wants a one-day food festival for 500 people. You have 50 units of budget.',
      objective: 'Plan a festival people will enjoy — and survive the surprises.',
      steps: [
        {
          type: 'allocate', title: 'Budget', prompt: 'Split 50 units.', budget: 50, unit: 'units',
          items: [
            { id: 'stalls', label: 'Food stalls & tables', high: 'Plenty of food means short queues and happy guests.', low: 'No food at a food festival? People would be very hungry.', tag: 'careful' },
            { id: 'music', label: 'Live music', high: 'Great atmosphere — people stay longer.', low: 'It may feel a bit quiet.', tag: 'creative' },
            { id: 'safety', label: 'Toilets, first aid & bins', high: 'The unglamorous stuff — guests notice when it\'s missing!', low: 'Risky: these are usually required by the council.', tag: 'careful' },
            { id: 'ads', label: 'Posters & promotion', high: 'More people will hear about it.', low: 'You\'ll rely on word of mouth.', tag: 'growth' },
          ],
        },
        {
          type: 'choose', title: 'Uh-oh', prompt: 'The forecast says heavy rain at 2 pm. You…',
          options: [
            { label: 'Hire a few gazebos and move music under cover', note: 'A practical backup plan — planners always have one.', tag: 'careful' },
            { label: 'Cancel the festival', note: 'Safe, but disappointing — and you\'d still pay most costs.', tag: 'curious' },
            { label: 'Turn it into a "rain dance party" theme', note: 'Creative! Some of the best events turn problems into features.', tag: 'creative' },
          ],
        },
      ],
    }],
  }),
  mission({
    id: 'biz-market', category: 'business', career: 'marketing-manager', title: 'Name and Pitch It', role: 'Marketing manager', icon: 'Lightbulb', minutes: 4,
    start: 'Meet the product', skills: ['Creativity', 'Persuasion', 'Communication', 'Research'],
    did: ['Picked a target audience', 'Chose where to reach them', 'Wrote a slogan'],
    experienced: 'Marketing is about understanding people: who would love this, where they spend time, and what words make them care.',
    cases: [{
      name: 'bottle',
      brief: '{CO} has made a water bottle that tracks how much you drink and glows when it\'s time to sip.',
      objective: 'Plan how to get the right people excited.',
      steps: [
        {
          type: 'choose', title: 'Who first?', prompt: 'Which audience would you target first?',
          options: [
            { label: 'Students who forget to drink water at school', note: 'Specific and relatable — easy to talk to directly.', tag: 'careful' },
            { label: 'Athletes and gym-goers', note: 'Already care about hydration — but they may have fancy bottles already.', tag: 'creative' },
            { label: 'Everyone!', note: 'Tempting, but marketing to everyone often means connecting with no one.', tag: 'curious' },
          ],
        },
        {
          type: 'connect', title: 'Right place', prompt: 'Match each audience to where you\'d reach them.',
          pairs: [{ left: 'Teenagers', right: 'Short videos on social media' }, { left: 'Parents', right: 'School newsletters' }, { left: 'Athletes', right: 'Sports clubs and gyms' }],
          note: 'Good marketing goes where the audience already is.',
        },
        {
          type: 'write', title: 'Slogan', prompt: 'Write a short slogan for the bottle.', placeholder: 'e.g. Glow. Sip. Repeat.', min: 6,
          look: [{ words: ['glow', 'light', 'remind'], note: 'You highlighted what makes it different.' }, { words: ['sip', 'drink', 'water', 'thirst', 'hydrat'], note: 'You made the benefit clear.' }],
        },
      ],
    }],
  }),
]

export const FINANCE_MISSIONS = [
  mission({
    id: 'fin-budget', category: 'finance', career: 'financial-planner', title: 'Plan a Family Budget', role: 'Financial planner', icon: 'Wallet', minutes: 5,
    start: 'Meet the family', skills: ['Numeracy', 'Planning', 'Empathy', 'Communication'],
    did: ['Split income across needs and goals', 'Balanced today and the future', 'Explained advice kindly'],
    experienced: 'Financial planners help people make money decisions that match their goals. It\'s maths — but also listening and explaining clearly.',
    cases: [{
      name: 'holiday',
      brief: 'The {S} family has 100 coins left each month after rent and bills. They want a holiday next year, but their car is getting old.',
      objective: 'Help them build a plan they can stick to.',
      steps: [
        {
          type: 'allocate', title: 'Monthly plan', prompt: 'Split 100 coins.', budget: 100, unit: 'coins',
          items: [
            { id: 'emerg', label: 'Emergency savings', high: 'Great — if the car breaks, they won\'t be stuck.', low: 'One surprise bill could knock the plan over.', tag: 'careful' },
            { id: 'holiday', label: 'Holiday fund', high: 'They\'ll reach their holiday goal quickly.', low: 'The holiday might have to wait.', tag: 'creative' },
            { id: 'fun', label: 'Everyday fun', high: 'Life is to be enjoyed — but this slows the other goals.', low: 'Very strict budgets are hard to stick to.', tag: 'creative' },
            { id: 'invest', label: 'Long-term investing', high: 'Money can grow over many years.', low: 'Fine for now, but starting early helps.', tag: 'careful' },
          ],
        },
        {
          type: 'choose', title: 'Big question', prompt: 'The car needs a 300-coin repair. They have 150 saved. You suggest…',
          options: [
            { label: 'Use the savings and pay the rest over a few months, pausing the holiday fund', note: 'Sensible — emergencies come first, goals can wait a little.', tag: 'careful' },
            { label: 'Borrow 300 on a credit card', note: 'Quick, but credit cards often charge high interest.', tag: 'curious' },
            { label: 'Sell the car and use buses', note: 'Bold! It could save money long-term, if it works for their life.', tag: 'creative' },
          ],
        },
      ],
    }],
  }),
  mission({
    id: 'fin-invest', category: 'finance', career: 'financial-analyst', title: 'Analyse Three Companies', role: 'Financial analyst', icon: 'TrendingUp', minutes: 5,
    start: 'Open the reports', skills: ['Data analysis', 'Numeracy', 'Critical thinking', 'Research'],
    did: ['Compared companies with charts', 'Looked beyond one number', 'Made a reasoned recommendation'],
    experienced: 'Financial analysts study companies to judge whether they\'re healthy. One number never tells the whole story — you compare and look for trends.',
    cases: [{
      name: 'three',
      brief: 'A (fictional) school savings club wants to understand three made-up companies before choosing one to study for a competition.',
      objective: 'Recommend the healthiest-looking company — and explain why.',
      steps: [
        {
          type: 'choose', title: 'Read the chart', prompt: 'Profit over three years (in millions). Which trend looks healthiest?',
          chart: { caption: 'Profit by year', labels: ['Year 1', 'Year 2', 'Year 3'], series: [{ label: 'Nimbus', values: [10, 12, 15] }, { label: 'Copperleaf', values: [25, 18, 11] }, { label: 'Halo', values: [5, 20, 6] }] },
          options: [
            { label: 'Nimbus — steady growth every year', note: 'Smaller numbers, but a steady upward trend is usually a good sign.', tag: 'careful' },
            { label: 'Copperleaf — biggest profit in year 1', note: 'True, but it\'s been falling every year. Trends matter.', tag: 'curious' },
            { label: 'Halo — huge jump in year 2', note: 'Exciting, but it dropped again. Unpredictable profits are riskier.', tag: 'creative' },
          ],
        },
        {
          type: 'sort', title: 'Good or warning sign?', prompt: 'Sort these facts.', buckets: ['Good sign', 'Warning sign'],
          items: [
            { id: '1', label: 'Customers keep coming back', best: 0, note: 'Loyal customers mean steady income.' },
            { id: '2', label: 'Borrowed a lot of money recently', best: 1, note: 'Debt isn\'t always bad, but it adds risk.' },
            { id: '3', label: 'Only one big customer', best: 1, note: 'If that customer leaves, trouble.' },
            { id: '4', label: 'Launching a well-reviewed new product', best: 0, note: 'Could bring growth.' },
          ],
        },
      ],
    }],
  }),
  mission({
    id: 'fin-audit', category: 'finance', career: 'auditor', title: 'Check the Accounts', role: 'Auditor', icon: 'ReceiptText', minutes: 4,
    start: 'Open the books', skills: ['Attention to detail', 'Numeracy', 'Critical thinking', 'Resilience'],
    did: ['Checked receipts against records', 'Found a mismatch', 'Decided how to raise it'],
    experienced: 'Auditors check that an organisation\'s money records are true. It\'s detective work with numbers — and it needs honesty and tact.',
    cases: [{
      name: 'club',
      brief: 'The {TOWN} Youth Club says it spent 1,200 coins on a summer trip. You\'re checking the records.',
      objective: 'Find out if the numbers add up.',
      steps: [
        {
          type: 'inspect', title: 'The paperwork', prompt: 'Star the 2 items that need a closer look.', pick: 2,
          items: [
            { id: 'a', kind: 'document', title: 'Coach receipt', body: 'Coach hire: 600 coins. Dated 3 July.', note: 'Matches the records — no problem.' },
            { id: 'b', kind: 'document', title: 'Food receipt', body: 'Lunches: 300 coins.', note: 'Matches the records.' },
            { id: 'c', kind: 'note', title: 'Spending record', body: 'Coach 600 + Lunches 300 + Tickets 300 = 1,200', note: 'Lists a tickets payment — is there a receipt?', key: true },
            { id: 'd', kind: 'email', title: 'Theme park email', body: '"Thanks for booking! Group tickets: 250 coins."', note: 'Records say 300, but the email says 250. That\'s a 50-coin gap!', key: true },
          ],
        },
        {
          type: 'choose', title: 'What next?', prompt: 'There\'s a 50-coin difference. What do you do?',
          options: [
            { label: 'Politely ask the treasurer {A} to explain', note: 'Most mismatches are honest mistakes. Asking first is professional and fair.', tag: 'careful' },
            { label: 'Accuse {A} of stealing', note: 'Far too fast — you don\'t have enough evidence.', tag: 'curious' },
            { label: 'Ignore it — it\'s only 50', note: 'Small gaps can point to bigger problems. Auditors check them.', tag: 'curious' },
          ],
        },
      ],
    }],
  }),
]
