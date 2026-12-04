import { mission } from './helpers'

export const PERFORMING_MISSIONS = [
  mission({
    id: 'perf-edit', category: 'performing', career: 'video-editor', title: 'Cut the Scene', role: 'Film editor', icon: 'Film', minutes: 5,
    start: 'Open the edit suite', skills: ['Creativity', 'Visual thinking', 'Attention to detail', 'Communication'],
    did: ['Put shots in an order that tells a story', 'Chose music to set the mood', 'Responded to the director\'s notes'],
    experienced: 'Editors are storytellers who never appear on screen. The order of shots and the choice of sound can completely change how an audience feels.',
    cases: [{
      name: 'race',
      brief: 'You\'re editing a short film about {A}, who\'s running a school race after an injury. The director, {B}, wants the final scene to feel triumphant.',
      objective: 'Build a final scene that makes the audience cheer.',
      steps: [
        {
          type: 'rank', title: 'Order the shots', prompt: 'Arrange the shots into a story.',
          items: [
            { id: '1', label: 'Close-up: {A} ties shoelaces, hands shaking', detail: 'Nervous start', note: 'Starting close and quiet builds tension — a classic editor\'s choice.', tag: 'careful' },
            { id: '2', label: 'Wide shot: runners line up', detail: 'Sets the scene', note: 'Opening wide shows where we are; also a classic start.', tag: 'creative' },
            { id: '3', label: 'Slow motion: {A} overtakes on the bend', detail: 'The turning point', note: 'Putting the big moment first gives away the ending — risky, but some films do it on purpose.', tag: 'creative' },
            { id: '4', label: 'Crowd cheering, {C} jumping up', detail: 'Reaction', note: 'Reactions are powerful straight after the big moment.' },
            { id: '5', label: '{A} crosses the line, exhausted and smiling', detail: 'Ending', note: 'Ending on the result is satisfying — but starting with it is unusual.' },
          ],
        },
        {
          type: 'choose', title: 'Music', prompt: 'Which music do you put under the overtaking moment?',
          options: [
            { label: 'Quiet, then swelling drums', note: 'Building music makes the audience feel the effort — very effective.', tag: 'careful' },
            { label: 'Silence, just breathing and footsteps', note: 'A bold choice — silence can be more intense than music.', tag: 'creative' },
            { label: 'Upbeat pop song', note: 'Fun, but it might make the moment feel lighter than the director wants.', tag: 'curious' },
          ],
        },
        {
          type: 'choose', title: 'Director\'s note', prompt: '{B} says: "It\'s good, but 30 seconds too long." What do you cut?',
          options: [
            { label: 'Trim a few seconds from every shot', note: 'Tightening throughout keeps everything but speeds the pace.', tag: 'efficient' },
            { label: 'Cut the crowd shots', note: 'Faster, but you lose the emotional reaction.', tag: 'creative' },
            { label: 'Ask which part felt slow to them', note: 'Great instinct — understanding the note leads to a better fix.', tag: 'careful' },
          ],
        },
      ],
    }],
  }),
  mission({
    id: 'perf-score', category: 'performing', career: 'composer', title: 'Score the Moment', role: 'Composer', icon: 'Music', minutes: 4,
    start: 'Sit at the piano', skills: ['Creativity', 'Empathy', 'Attention to detail', 'Communication'],
    did: ['Matched sound to emotion', 'Chose instruments for a scene', 'Described your music in words'],
    experienced: 'Composers for film and games translate feelings into sound. A lot of the job is listening closely and explaining your ideas to directors.',
    cases: [{
      name: 'game',
      brief: 'An indie game studio, {CO}, needs music for three moments in their game about a lost robot finding its way home.',
      objective: 'Make the music match what the player feels.',
      steps: [
        {
          type: 'connect', title: 'Match the mood', prompt: 'Match each game moment to the sound that fits.',
          pairs: [
            { left: 'Robot wakes up alone in the rain', right: 'Slow piano, soft rain sounds' },
            { left: 'Chase through a factory', right: 'Fast drums and electronic beats' },
            { left: 'Robot finally gets home', right: 'Warm strings that slowly grow' },
            { left: 'Exploring a peaceful forest', right: 'Light flute and birdsong' },
          ],
          note: 'Tempo, instruments and volume all change how a moment feels — that\'s the composer\'s toolkit.',
        },
        {
          type: 'choose', title: 'Director\'s request', prompt: 'The studio says the "home" music feels "too sad". What do you change?',
          options: [
            { label: 'Switch to a major key and brighten the instruments', note: 'Changing key is a classic way to turn sad into hopeful.', tag: 'careful' },
            { label: 'Make it louder', note: 'Louder isn\'t always happier — but it might add energy.', tag: 'curious' },
            { label: 'Keep a little sadness, but end on a hopeful note', note: 'A subtle approach — mixed feelings can be powerful.', tag: 'creative' },
          ],
        },
      ],
    }],
  }),
  mission({
    id: 'perf-stage', category: 'performing', career: 'stage-manager', title: 'Opening Night', role: 'Stage manager', icon: 'Theater', minutes: 4,
    start: 'Call places', skills: ['Organisation', 'Resilience', 'Leadership', 'Problem solving'],
    did: ['Kept a live show running', 'Solved problems under pressure', 'Communicated calmly with a team'],
    experienced: 'Stage managers are the calm centre of every show. They plan everything — and stay steady when things go wrong live.',
    cases: [{
      name: 'musical',
      brief: 'It\'s opening night of {TOWN} School\'s musical. 300 people in the audience. You run the show from backstage.',
      objective: 'Get the show to the final bow.',
      steps: [
        {
          type: 'rank', title: 'Before curtain-up', prompt: 'You have 10 minutes. Rank your checks.',
          items: [
            { id: '1', label: 'All actors are here and in costume', note: 'No actors, no show — usually checked first.', tag: 'careful' },
            { id: '2', label: 'Microphones and sound tested', note: '' },
            { id: '3', label: 'Props table in order', note: '' },
            { id: '4', label: 'Programmes handed out', note: 'Front-of-house can usually handle this.' },
          ],
        },
        {
          type: 'choose', title: 'Live problem', prompt: 'Halfway through, {A}\'s microphone stops working mid-song.',
          options: [
            { label: 'Tell sound to switch {A} to the spare mic at the next pause', note: 'Calm and planned — spares exist for exactly this.', tag: 'careful' },
            { label: 'Stop the show and fix it', note: 'Sometimes needed for safety, but for a mic the show usually goes on.', tag: 'curious' },
            { label: 'Signal {A} to sing louder and move to the front', note: 'Quick thinking! A real trick performers use.', tag: 'creative' },
          ],
        },
        {
          type: 'choose', title: 'Team talk', prompt: 'After the show, the crew is tired and one cue was late. You say…',
          options: [
            { label: '"Great show. Let\'s quickly fix that one cue for tomorrow."', note: 'Praise first, then a clear, small fix — good leadership.', tag: 'careful' },
            { label: '"That cue was a disaster."', note: 'Honest, but likely to deflate a tired team.', tag: 'curious' },
          ],
        },
      ],
    }],
  }),
]

export const MEDIA_MISSIONS = [
  mission({
    id: 'media-news', category: 'media', career: 'journalist', title: 'Breaking News', role: 'Reporter', icon: 'Newspaper', minutes: 6,
    start: 'Check the sources', skills: ['Research', 'Critical thinking', 'Writing', 'Attention to detail'],
    did: ['Compared sources', 'Judged credibility and bias', 'Checked dates and evidence', 'Wrote a headline'],
    experienced: 'Journalists don\'t just report — they verify. Checking who said what, when, and whether it\'s supported is the core of honest news.',
    cases: [
      {
        name: 'fire',
        brief: 'Posts are spreading that there\'s a "huge fire" at the {CO} factory in {TOWN}. Your editor wants a short story online in 20 minutes.',
        objective: 'Work out what actually happened — and report it honestly.',
        steps: [
          {
            type: 'inspect', title: 'Your sources', prompt: 'Open the sources. Star the 3 you trust most.', pick: 3,
            items: [
              { id: 'a', kind: 'official', title: 'Fire service statement, 3:40 pm', body: '"Crews attended a small fire in a storage area at {CO}. It is now out. No injuries."', note: 'Official, specific and recent — a strong source.', key: true },
              { id: 'b', kind: 'witness', title: 'Eyewitness {A}', body: '"I saw smoke from the back of the building and two fire engines."', note: 'A first-hand account that matches the fire service.', key: true },
              { id: 'c', kind: 'post', title: 'Viral post', body: '"MASSIVE FIRE at {CO}!!! Whole town in danger!!" — 18k shares', note: 'Lots of shares doesn\'t make something true. No evidence for "whole town in danger".' },
              { id: 'd', kind: 'photo', title: 'Photo sent to you', body: 'Big black smoke over a factory. Metadata says: taken 2 years ago, in another city.', note: 'Checking the date reveals it\'s an old photo — a classic piece of misinformation.', key: true },
              { id: 'e', kind: 'anon', title: 'Anonymous tip', body: '"The fire was started on purpose."', note: 'Serious claim, no evidence. Journalists don\'t publish this without checking.' },
              { id: 'f', kind: 'article', title: 'Local blog, 3:10 pm', body: '"Fire reported at {CO}, details unclear."', note: 'Cautious and honest — but older than the fire service update.' },
            ],
          },
          {
            type: 'rank', title: 'Trust ranking', prompt: 'Rank the sources from most to least trustworthy.',
            items: [
              { id: 'a', label: 'Fire service statement', note: 'Official and specific — the strongest here.', tag: 'careful' },
              { id: 'b', label: 'Eyewitness {A}', note: 'Useful, especially as it matches the official account.' },
              { id: 'f', label: 'Local blog', note: 'Honest but older and vague.' },
              { id: 'c', label: 'Viral post', note: 'Popular, but not reliable.' },
            ],
          },
          {
            type: 'choose', title: 'Headline', prompt: 'Which headline would you publish?',
            options: [
              { label: 'Small fire at {CO} factory put out — no one hurt', note: 'Accurate, calm and supported by the evidence.', tag: 'careful' },
              { label: 'TERROR as huge blaze rips through {TOWN}', note: 'Dramatic, but not true — and it could scare people.', tag: 'curious' },
              { label: 'Was the {CO} fire started on purpose?', note: 'Questions like this spread rumours without evidence. Most editors would refuse it.', tag: 'creative' },
            ],
          },
        ],
      },
      {
        name: 'school',
        brief: 'A message is spreading: "{TOWN} High will close for a whole week because of a virus outbreak!" Parents are panicking. You\'re on the local news desk.',
        objective: 'Find out what\'s true, then write the headline.',
        steps: [
          {
            type: 'inspect', title: 'Your sources', prompt: 'Star the 3 sources you\'d rely on.', pick: 3,
            items: [
              { id: 'a', kind: 'email', title: 'Email from the head teacher, today', body: '"School will close on Friday only, for a deep clean after several students had a stomach bug."', note: 'Direct from the decision-maker, and dated today.', key: true },
              { id: 'b', kind: 'message', title: 'Parent group chat', body: '"Closed ALL WEEK apparently?? My friend said"', note: 'Second-hand ("my friend said") — a rumour, not a source.' },
              { id: 'c', kind: 'official', title: 'Local health office', body: '"We are aware of a minor stomach bug. No wider risk."', note: 'Independent confirmation — very useful.', key: true },
              { id: 'd', kind: 'witness', title: 'Student {A}', body: '"Loads of people were off sick on Tuesday."', note: 'Supports that something happened, but not the closure details.', key: true },
              { id: 'e', kind: 'post', title: 'Screenshot of a "letter"', body: 'Says "closed 1 week". School logo is blurry, no date, no signature.', note: 'Suspicious: no date, blurry logo. Could be fake.' },
            ],
          },
          {
            type: 'write', title: 'Your headline', prompt: 'Write a short, accurate headline.', placeholder: 'e.g. {TOWN} High to close for one day for cleaning after stomach bug', min: 15,
            examples: ['{TOWN} High closes Friday for deep clean', 'One-day closure at {TOWN} High after stomach bug'],
            look: [{ words: ['friday', 'one day', '1 day', 'one-day'], note: 'You got the key fact right: one day, not a week.' }, { words: ['clean', 'bug', 'ill', 'sick'], note: 'You explained why.' }],
          },
          {
            type: 'choose', title: 'One more thing', prompt: 'Should you mention the fake "1 week" letter in your story?',
            options: [
              { label: 'Yes — briefly, to correct the rumour', note: 'Many journalists do this: correcting misinformation helps calm worried parents.', tag: 'careful' },
              { label: 'No — just report the facts', note: 'Also reasonable — some editors avoid repeating rumours at all.', tag: 'efficient' },
            ],
          },
        ],
      },
    ],
  }),
  mission({
    id: 'media-edit', category: 'media', career: 'editor', title: 'Edit the Story', role: 'News editor', icon: 'PenLine', minutes: 4,
    start: 'Open the draft', skills: ['Writing', 'Attention to detail', 'Critical thinking', 'Communication'],
    did: ['Separated facts from opinions', 'Cut a story down to size', 'Picked the best opening'],
    experienced: 'Editors make other people\'s writing clearer, fairer and shorter. Spotting opinion dressed up as fact is a key skill.',
    cases: [{
      name: 'park',
      brief: 'Reporter {A} has filed a story about a new skate park in {TOWN}. It\'s too long and a bit one-sided.',
      objective: 'Make it fair and fit the space.',
      steps: [
        {
          type: 'sort', title: 'Fact or opinion?', prompt: 'Sort each sentence.', buckets: ['Fact', 'Opinion'],
          items: [
            { id: '1', label: 'The skate park cost £80,000.', best: 0, note: 'A number you can check.' },
            { id: '2', label: 'It\'s the best thing to happen to {TOWN} ever.', best: 1, note: 'A big opinion — fine in a quote, not as a fact.' },
            { id: '3', label: 'It opens on Saturday at 10 am.', best: 0, note: 'Checkable fact.' },
            { id: '4', label: 'Some neighbours say it will be noisy.', best: 0, note: 'It\'s a fact that they said it — the noise itself is their opinion.' },
            { id: '5', label: 'Only boring people would complain.', best: 1, note: 'Unfair opinion — an editor would cut this.' },
          ],
        },
        {
          type: 'choose', title: 'Best opening', prompt: 'Which first sentence would you choose?',
          options: [
            { label: '{TOWN}\'s new £80,000 skate park opens on Saturday.', note: 'Clear, factual and tells readers the key news first.', tag: 'careful' },
            { label: 'Get ready to shred, {TOWN}!', note: 'Fun and catchy — fine for a feature, but news usually leads with facts.', tag: 'creative' },
            { label: 'After two years of meetings, a decision was made.', note: 'Slow — readers don\'t yet know what it\'s about.', tag: 'curious' },
          ],
        },
      ],
    }],
  }),
  mission({
    id: 'media-social', category: 'media', career: 'social-media-manager', title: 'Run the Campaign', role: 'Social media manager', icon: 'Megaphone', minutes: 4,
    start: 'Open the content calendar', skills: ['Creativity', 'Communication', 'Data analysis', 'Persuasion'],
    did: ['Planned posts for an audience', 'Read engagement numbers', 'Handled a tricky comment'],
    experienced: 'Social media work mixes creativity with numbers: you try ideas, check what works, and respond to people quickly and kindly.',
    cases: [{
      name: 'shelter',
      brief: 'The {TOWN} animal shelter wants more people to adopt older dogs. You run their social accounts for a month.',
      objective: 'Get more people interested in adopting.',
      steps: [
        {
          type: 'choose', title: 'What worked?', prompt: 'Here are last week\'s results. What should you post more of?',
          chart: { caption: 'Average likes per post', labels: ['Dog photos', 'Dog stories (video)', 'Info posts'], series: [{ label: 'Likes', values: [120, 410, 35] }] },
          options: [
            { label: 'Short videos telling each dog\'s story', note: 'The data clearly points there — stories make people care.', tag: 'careful' },
            { label: 'Information posts — people need facts', note: 'Facts matter, but they got far less attention. Maybe add facts inside the stories?', tag: 'creative' },
          ],
        },
        {
          type: 'choose', title: 'Tricky comment', prompt: 'Someone comments: "Old dogs are just sad. Why would anyone want one?" You reply…',
          options: [
            { label: '"Older dogs are often calm and already trained — meet Bramble!"', note: 'Friendly, positive and turns it into an opportunity.', tag: 'careful' },
            { label: 'Delete the comment', note: 'Sometimes right for abuse, but this is a fair question you can answer.', tag: 'curious' },
            { label: '"That\'s a really rude thing to say."', note: 'Understandable, but arguing in public rarely wins people over.', tag: 'creative' },
          ],
        },
        {
          type: 'write', title: 'Write a caption', prompt: 'Write a short caption for a video about Bramble, a 9-year-old dog.', placeholder: 'e.g. Bramble, 9, loves slow walks and naps in the sun. Could you be her person?', min: 20,
          look: [{ words: ['adopt', 'home', 'meet', 'visit', 'your'], note: 'You included a call to action.' }, { words: ['loves', 'likes', 'calm', 'gentle', 'friendly'], note: 'You showed her personality.' }],
        },
      ],
    }],
  }),
]
