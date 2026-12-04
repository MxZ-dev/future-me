import { mission } from './helpers'

export const LAW_MISSIONS = [
  mission({
    id: 'law-case', category: 'law', career: 'lawyer', title: 'Analyse a Case', role: 'Junior lawyer', icon: 'Scale', minutes: 6,
    start: 'Start investigation', skills: ['Critical thinking', 'Research', 'Attention to detail', 'Persuasion'],
    did: ['Inspected evidence', 'Noticed contradictions', 'Weighed stronger and weaker evidence', 'Reached a conclusion'],
    experienced: 'This mission focused on evidence analysis, logical reasoning and building a conclusion — the core of most legal work, which happens at a desk long before anyone stands up in court.',
    cases: [
      {
        name: 'cake',
        brief: '{A}\'s Bakery ordered 300 cupcakes from {CO} for a big festival. The cupcakes arrived late, and the festival stall had already closed. {A} says {CO} broke the contract. {CO} says {A} changed the delivery time.',
        objective: 'Decide whether the evidence supports the claim that {CO} broke the contract.',
        steps: [
          {
            type: 'inspect', title: 'Evidence board', prompt: 'Look through the case file. Star the 3 pieces you think matter most.', pick: 3,
            items: [
              { id: 'k', kind: 'contract', title: 'Signed order form', body: 'Order: 300 cupcakes.\nDelivery: "Saturday, by 9:00 am" at the festival gate.\nSigned by {A} and {CO}.', note: 'This sets out what both sides agreed — the starting point of any contract case.', key: true },
              { id: 'm', kind: 'message', title: 'Text from {A}, Friday 6 pm', body: '"Hi! Could you come at 10 instead of 9? Gate opens late. Thanks!"', note: 'This could change things: if the time was changed, being "late" may not be late at all.', key: true },
              { id: 'r', kind: 'message', title: 'Reply from {CO}, Friday 6:10 pm', body: '"No problem, see you at 10."', note: 'A reply agreeing to the change makes the new time much stronger as evidence.', key: true },
              { id: 'w', kind: 'witness', title: 'Stall helper {B}', body: '"The van turned up around 11:30. We\'d given up by then."', note: 'Useful for the actual arrival time — though "around" is a bit vague.' },
              { id: 'p', kind: 'photo', title: 'Gate camera photo', body: 'Timestamp: Saturday 11:24 am. A {CO} van is at the festival gate.', note: 'A timestamp is hard evidence: it pins the arrival at 11:24.', key: true },
              { id: 'n', kind: 'post', title: 'Angry review online', body: '"Worst bakery supplier EVER. Never on time!!!" — posted by a stranger, no date.', note: 'Strong feelings, but no details. It doesn\'t tell us anything about this delivery.' },
            ],
          },
          {
            type: 'choose', title: 'Spot the contradiction', prompt: '{A} says delivery was due at 9. What else in the file disagrees with that?',
            options: [
              { label: 'The text messages moved it to 10:00', note: 'Exactly. {A} asked for 10 and {CO} agreed — so the deadline was probably 10, not 9.', tag: 'careful' },
              { label: 'The angry online review', note: 'The review is loud but says nothing about this delivery. Lawyers look for evidence that is specific.', tag: 'curious' },
              { label: 'Nothing — 9:00 is in the signed contract', note: 'The contract says 9, but later messages can change what was agreed. Always check what happened after signing.', tag: 'curious' },
            ],
          },
          {
            type: 'choose', title: 'Weigh the evidence', prompt: 'Which proves best WHEN the van arrived?',
            options: [
              { label: 'The gate camera photo (11:24)', note: 'Strongest: it\'s recorded automatically and has an exact time.', tag: 'careful' },
              { label: '{B}\'s memory ("around 11:30")', note: 'Helpful, but memories can be off. It does roughly agree with the camera, which makes both more believable.', tag: 'curious' },
              { label: 'The review saying "never on time"', note: 'This isn\'t about this delivery at all, so it can\'t prove the time.', tag: 'curious' },
            ],
          },
          {
            type: 'choose', title: 'Your conclusion', prompt: 'What is your conclusion?',
            options: [
              { label: '{CO} broke the contract — it arrived well after 10:00', note: 'This fits the evidence best: even with the new 10:00 time, the camera shows 11:24. {CO} was over an hour late.', tag: 'careful' },
              { label: '{CO} did nothing wrong — {A} changed the time', note: '{A} did change it, but only to 10:00. The van still came at 11:24, so this argument doesn\'t fully hold up.', tag: 'curious' },
              { label: 'It\'s impossible to tell', note: 'It\'s good to be cautious, but here the timestamp and messages together give a fairly clear answer.', tag: 'creative' },
            ],
          },
        ],
      },
      {
        name: 'phone',
        brief: '{A} rented a tablet from {CO} for a school project. When returned, the screen was cracked. {CO} wants {A} to pay for a new screen. {A} says the crack was already there.',
        objective: 'Decide who is more likely responsible for the cracked screen.',
        steps: [
          {
            type: 'inspect', title: 'Evidence board', prompt: 'Open the file. Star the 3 most useful items.', pick: 3,
            items: [
              { id: 'k', kind: 'contract', title: 'Rental agreement', body: '"The renter must check the device and report any damage within 1 hour of collection. Otherwise it is assumed to be in perfect condition."', note: 'Key rule: it puts the duty on {A} to report damage quickly.', key: true },
              { id: 'e', kind: 'email', title: 'Email from {A}, collection day 2:40 pm', body: '"Got the tablet, thanks! There\'s a tiny line in the corner of the screen btw."', note: 'Very important — if this was sent within an hour, {A} did report something.', key: true },
              { id: 't', kind: 'timeline', title: 'Shop receipt', body: 'Collected: 2:05 pm. Returned: 9 days later.', note: 'Combined with the email, this shows the damage was mentioned 35 minutes after collection.', key: true },
              { id: 'p', kind: 'photo', title: '{CO} return photo', body: 'Crack runs across the whole screen, starting from the top corner.', note: 'Shows a big crack now. But did a small line grow into it?' },
              { id: 'w', kind: 'witness', title: 'Classmate {B}', body: '"{A} was super careful with it. Always kept it in the case."', note: 'A friend may be honest, but they\'re not neutral — and they weren\'t there all the time.' },
              { id: 's', kind: 'note', title: 'Shop staff note', body: '"Device checked before rental — no issues." Not signed, no time.', note: 'Without a time or signature, this is weaker than it looks.' },
            ],
          },
          {
            type: 'choose', title: 'Spot the contradiction', prompt: 'What disagrees with the shop\'s claim that the tablet was perfect?',
            options: [
              { label: '{A}\'s email mentioning a line on the screen', note: 'Yes — it was sent 35 minutes after collection, inside the 1-hour rule.', tag: 'careful' },
              { label: 'The return photo', note: 'That shows damage now, but not when it started.', tag: 'curious' },
              { label: '{B} saying {A} was careful', note: 'It supports {A}, but it doesn\'t directly contradict the shop\'s note.', tag: 'curious' },
            ],
          },
          {
            type: 'rank', title: 'Rank the evidence', prompt: 'Order these from strongest to weakest.',
            items: [
              { id: 'e', label: 'Email sent 35 min after pickup', note: 'Written at the time, with a timestamp — very hard to argue with.', tag: 'careful' },
              { id: 'p', label: 'Photo of the returned tablet', note: 'Real, but only shows the end result.' },
              { id: 's', label: 'Unsigned shop note', note: 'Could have been written any time — courts give that less weight.' },
              { id: 'w', label: 'Friend\'s opinion', note: 'Friends can be honest, but judges know they\'re not neutral.' },
            ],
          },
          {
            type: 'choose', title: 'Your conclusion', prompt: 'What is your conclusion?',
            options: [
              { label: '{A} reported damage in time — the shop should share the cost', note: 'A strong reading: {A} followed the contract\'s 1-hour rule. A small crack may have grown, so splitting the cost is a common outcome.', tag: 'careful' },
              { label: '{A} must pay in full', note: 'The crack is bigger now, but {A} did report damage on time. Most lawyers would expect {A} to pay less, not the full amount.', tag: 'curious' },
              { label: '{A} owes nothing at all', note: 'Possible, but the crack clearly grew during the rental. Many would say some responsibility remains.', tag: 'creative' },
            ],
          },
        ],
      },
    ],
  }),
  mission({
    id: 'law-contract', category: 'law', career: 'paralegal', title: 'Review a Contract', role: 'Paralegal', icon: 'ScrollText', minutes: 5,
    start: 'Open the contract', skills: ['Attention to detail', 'Critical thinking', 'Writing', 'Communication'],
    did: ['Read contract clauses closely', 'Sorted fair, unfair and unclear terms', 'Wrote a question for the client'],
    experienced: 'Reviewing documents line by line is a huge part of legal work. Spotting one unclear word can save a client a lot of trouble later.',
    cases: [{
      name: 'club',
      brief: '{A} wants to join the {TOWN} Climbing Club. Before signing the membership contract, {A}\'s family asks you to check it.',
      objective: 'Find anything unfair or unclear before {A} signs.',
      steps: [
        {
          type: 'sort', title: 'Sort the clauses', prompt: 'Is each clause fair, unfair or unclear?', buckets: ['Fair', 'Unfair', 'Unclear'],
          items: [
            { id: '1', label: 'Members pay £20 per month.', best: 0, note: 'A clear price is a normal, fair term.' },
            { id: '2', label: 'The club can raise the price at any time without telling you.', best: 1, note: 'Changing the price with no notice is one-sided — usually seen as unfair.' },
            { id: '3', label: 'Members must wear "suitable equipment".', best: 2, note: 'What counts as "suitable"? Vague words cause arguments later.' },
            { id: '4', label: 'You can cancel with 1 month\'s notice.', best: 0, note: 'A clear way out is fair.' },
            { id: '5', label: 'The club is never responsible for any injury, even if its equipment is broken.', best: 1, note: 'Many countries don\'t allow businesses to avoid responsibility for their own broken equipment.' },
            { id: '6', label: 'Sessions are "regularly" available.', best: 2, note: '"Regularly" could mean daily or monthly. A lawyer would ask for detail.' },
          ],
        },
        {
          type: 'choose', title: 'Biggest risk', prompt: 'Which clause would you warn the family about first?',
          options: [
            { label: 'No responsibility for injuries, even from broken equipment', note: 'Good priority — safety and injury risk usually matter most.', tag: 'careful' },
            { label: 'Price can rise without notice', note: 'A real issue for the family\'s budget, and worth raising too.', tag: 'careful' },
            { label: '"Suitable equipment"', note: 'Worth clarifying, but probably less risky than the other two.', tag: 'curious' },
          ],
        },
        {
          type: 'write', title: 'Ask the club', prompt: 'Write one question to send to the club about the contract.', placeholder: 'e.g. Could you tell us what “suitable equipment” means?', min: 15,
          examples: ['What does “suitable equipment” include?', 'Will you tell members before raising the price?'],
          look: [{ words: ['?'], note: 'You asked a clear question.' }, { words: ['equipment', 'price', 'injur', 'cancel', 'regular'], note: 'You pointed to a specific clause.' }],
        },
      ],
    }],
  }),
  mission({
    id: 'law-argue', category: 'law', career: 'judge', title: 'Build an Argument', role: 'Debate counsel', icon: 'Gavel', minutes: 5,
    start: 'Take the case', skills: ['Persuasion', 'Critical thinking', 'Communication', 'Research'],
    did: ['Ranked arguments by strength', 'Matched claims to evidence', 'Answered the other side', 'Wrote a closing line'],
    experienced: 'Lawyers and judges spend their days testing arguments: is this backed by evidence? What would the other side say? That\'s what you just practised.',
    cases: [{
      name: 'phones',
      brief: 'The {TOWN} School council is deciding whether to ban phones at lunchtime. You\'ve been asked to argue FOR the ban, fairly and with evidence.',
      objective: 'Build the strongest honest argument you can.',
      steps: [
        {
          type: 'rank', title: 'Strongest first', prompt: 'Rank these arguments from strongest to weakest.',
          items: [
            { id: 'a', label: 'A survey: 62% of students say they talk to friends less at lunch', note: 'Data from the people affected is strong evidence.', tag: 'careful' },
            { id: 'b', label: 'A nearby school banned phones and reported fewer fights', note: 'Helpful, but another school isn\'t exactly the same — the other side will say so.', tag: 'curious' },
            { id: 'c', label: 'Phones are just bad', note: 'This is an opinion with nothing behind it. Judges look for reasons, not just feelings.' },
            { id: 'd', label: '"Everyone knows" kids are addicted', note: '"Everyone knows" isn\'t evidence. Lawyers avoid this kind of claim.' },
          ],
        },
        {
          type: 'connect', title: 'Back it up', prompt: 'Match each claim with the evidence that supports it.',
          pairs: [
            { left: 'Students talk less at lunch', right: 'The student survey' },
            { left: 'It may reduce conflict', right: 'The other school\'s report' },
            { left: 'Parents can still reach kids', right: 'The school office phone policy' },
          ],
          note: 'Every claim now has something behind it. That\'s the difference between an opinion and an argument.',
        },
        {
          type: 'choose', title: 'The other side speaks', prompt: 'They say: "What if there\'s an emergency?" Your reply?',
          options: [
            { label: 'Parents can call the office, and phones stay in bags, not taken away', note: 'Strong — you took the worry seriously and offered a solution.', tag: 'careful' },
            { label: 'Emergencies almost never happen', note: 'Might be true, but it sounds dismissive. Judges like it when you respect the concern.', tag: 'curious' },
            { label: 'Ignore it and move on', note: 'Ignoring a fair point usually makes your side look weaker.', tag: 'curious' },
          ],
        },
        {
          type: 'write', title: 'Closing line', prompt: 'Write one sentence to close your argument.', placeholder: 'e.g. A phone-free lunch gives us 40 minutes a day to actually talk to each other.', min: 20,
          look: [{ words: ['survey', '%', 'evidence', 'report', 'data'], note: 'You pointed back to evidence.' }, { words: ['we', 'us', 'students', 'everyone'], note: 'You connected it to the people affected.' }],
        },
      ],
    }],
  }),
]

export const PSYCH_MISSIONS = [
  mission({
    id: 'psy-observe', category: 'psychology', career: 'school-counsellor', title: 'Notice the Change', role: 'School counsellor', icon: 'Eye', minutes: 6,
    start: 'Start observing', skills: ['Empathy', 'Critical thinking', 'Communication', 'Curiosity'],
    did: ['Observed behaviour carefully', 'Considered several explanations', 'Avoided jumping to conclusions', 'Chose kind, open questions'],
    experienced: 'Psychology isn\'t about guessing what\'s "wrong" with someone. It\'s about noticing, keeping several explanations open, and asking good questions — which is exactly what you practised. (This was a made-up situation, not a real person.)',
    cases: [
      {
        name: 'group',
        brief: 'A fictional student, {A}, used to love group activities. Over the past three weeks, {A} has stopped joining in. Teachers have asked you, the school counsellor, to think about it carefully.',
        objective: 'Understand what might be going on — without assuming.',
        steps: [
          {
            type: 'inspect', title: 'What people noticed', prompt: 'Read the observations. Star 3 that seem most useful.', pick: 3,
            items: [
              { id: 'a', kind: 'note', title: 'Class teacher', body: '{A} still does individual work well. Grades haven\'t dropped.', note: 'Useful: it suggests the change is about groups, not schoolwork in general.', key: true },
              { id: 'b', kind: 'witness', title: 'Friend {B}', body: '"Our group changed seats three weeks ago. {A} got moved next to people they don\'t really know."', note: 'This lines up with exactly when the change started — worth exploring.', key: true },
              { id: 'c', kind: 'note', title: 'PE teacher', body: '{A} seems tired some mornings.', note: 'Could be many things — sleep, travel, or nothing at all. Keep it in mind.', key: true },
              { id: 'd', kind: 'post', title: 'Rumour', body: 'Someone says {A} "is just being moody".', note: 'Labels like "moody" don\'t explain anything — psychologists try not to use them.' },
              { id: 'e', kind: 'note', title: 'Lunchtime supervisor', body: '{A} still sits with old friends at lunch and laughs a lot.', note: 'Important: {A} isn\'t withdrawing from everyone. That helps rule some ideas out.', key: true },
              { id: 'f', kind: 'note', title: 'Attendance', body: 'No missed days.', note: 'Good to know, though it doesn\'t explain much on its own.' },
            ],
          },
          {
            type: 'sort', title: 'Ideas or assumptions?', prompt: 'Sort each statement.', buckets: ['Possible explanation', 'Need more info', 'Just an assumption'],
            items: [
              { id: '1', label: 'The new seating group feels uncomfortable', best: 0, note: 'Fits the timing and the lunch observation.' },
              { id: '2', label: '{A} is lazy', best: 2, note: 'Their individual work is still good — this label doesn\'t fit the facts.' },
              { id: '3', label: 'Something might be happening at home', best: 1, note: 'Possible, but there\'s no evidence yet. Keep an open mind.' },
              { id: '4', label: '{A} is being bullied', best: 1, note: 'Serious if true — so you\'d want more information, not a guess.' },
              { id: '5', label: '{A} just hates group work now', best: 2, note: 'Too quick a conclusion. People rarely change for "no reason".' },
            ],
          },
          {
            type: 'choose', title: 'Next step', prompt: 'What would you do next?',
            options: [
              { label: 'Have a relaxed, private chat with {A} and mostly listen', note: 'This is what most counsellors would do: give space, ask open questions, and let {A} explain in their own words.', tag: 'careful' },
              { label: 'Tell {A}\'s whole class to be nicer', note: 'Kind idea, but it might embarrass {A} and it skips finding out what\'s really going on.', tag: 'curious' },
              { label: 'Move {A} back to the old group straight away', note: 'Could help, but you\'d be acting on a guess. Asking first respects {A}\'s view.', tag: 'creative' },
            ],
          },
          {
            type: 'rank', title: 'Good questions', prompt: 'Rank these questions from best to worst to ask {A}.',
            items: [
              { id: 'q1', label: '"How have group lessons been feeling lately?"', note: 'Open and gentle — {A} can answer however they like.', tag: 'careful' },
              { id: 'q2', label: '"Is anything making groups harder at the moment?"', note: 'Also open, and a bit more focused.' },
              { id: 'q3', label: '"Why don\'t you like your new group?"', note: 'This assumes the answer. It might be true — but let {A} say it.' },
              { id: 'q4', label: '"Are you being bullied?"', note: 'Too direct as a first question; it can make people shut down.' },
            ],
          },
        ],
      },
      {
        name: 'team',
        brief: 'A fictional student, {A}, is usually the loudest at football practice. For two weeks, {A} has been quiet and keeps missing easy passes. The coach asks for your thoughts.',
        objective: 'Think through what might be happening — and what to do — without jumping to conclusions.',
        steps: [
          {
            type: 'inspect', title: 'What people noticed', prompt: 'Star the 3 most useful observations.', pick: 3,
            items: [
              { id: 'a', kind: 'note', title: 'Coach', body: '{A} keeps squinting at long passes.', note: 'Interesting — could this be about eyesight rather than feelings?', key: true },
              { id: 'b', kind: 'note', title: 'School nurse', body: 'Eye test reminder letter was sent home last month.', note: 'A possible physical explanation. Psychologists rule these out early.', key: true },
              { id: 'c', kind: 'witness', title: 'Teammate {B}', body: '"{A} got teased once for missing a goal."', note: 'Could explain the quietness. Worth asking about gently.', key: true },
              { id: 'd', kind: 'post', title: 'Group chat', body: '"{A} has lost it lol"', note: 'Not evidence — but it may show why {A} feels embarrassed.' },
              { id: 'e', kind: 'note', title: 'Class teacher', body: 'Seems normal in class, chatting with friends.', note: 'So it\'s mostly about football — that narrows things down.', key: true },
            ],
          },
          {
            type: 'sort', title: 'Ideas or assumptions?', prompt: 'Sort each statement.', buckets: ['Possible explanation', 'Need more info', 'Just an assumption'],
            items: [
              { id: '1', label: 'Eyesight has changed', best: 0, note: 'Squinting plus a missed eye test makes this worth checking.' },
              { id: '2', label: 'Feeling embarrassed after being teased', best: 0, note: 'Fits the timing and the group chat.' },
              { id: '3', label: '{A} doesn\'t care about the team anymore', best: 2, note: 'Nothing here suggests that — it\'s a guess.' },
              { id: '4', label: 'Problems at home', best: 1, note: 'Always possible, but there\'s nothing pointing to it yet.' },
            ],
          },
          {
            type: 'choose', title: 'Next step', prompt: 'What would you suggest first?',
            options: [
              { label: 'A quiet word with {A}, and suggest the family books the eye test', note: 'Smart: you\'re checking a simple physical cause while also giving {A} a chance to talk.', tag: 'careful' },
              { label: 'Bench {A} until they play better', note: 'That could make embarrassment worse — and wouldn\'t fix eyesight.', tag: 'curious' },
              { label: 'Talk to the team about teasing', note: 'Kind and useful, but it\'s best to check with {A} first so they aren\'t singled out.', tag: 'creative' },
            ],
          },
        ],
      },
    ],
  }),
  mission({
    id: 'psy-study', category: 'psychology', career: 'research-psychologist', title: 'Design a Study', role: 'Research psychologist', icon: 'FlaskConical', minutes: 5,
    start: 'Start the study', skills: ['Research', 'Data analysis', 'Critical thinking', 'Curiosity'],
    did: ['Designed a fair test', 'Separated what changes from what stays the same', 'Read results honestly'],
    experienced: 'Research psychologists test ideas about people with careful experiments. Most of the skill is in designing a fair test — and not claiming more than the results show.',
    cases: [{
      name: 'music',
      brief: '{A} believes listening to music helps people remember words. You\'ll test it with 40 volunteer students.',
      objective: 'Design a fair study and decide what the results really mean.',
      steps: [
        {
          type: 'choose', title: 'Design', prompt: 'How should you split the 40 students?',
          options: [
            { label: 'Randomly into two groups: music vs silence', note: 'This is a fair test — random groups mean other differences even out.', tag: 'careful' },
            { label: 'Let students choose music or silence', note: 'Tempting, but people who choose music might already be different (e.g. more relaxed).', tag: 'curious' },
            { label: 'Everyone listens to music', note: 'Without a comparison group, you can\'t tell if music made any difference.', tag: 'curious' },
          ],
        },
        {
          type: 'sort', title: 'Keep it fair', prompt: 'What should change between groups, and what should stay the same?', buckets: ['Changes', 'Stays the same'],
          items: [
            { id: '1', label: 'Music or silence', best: 0, note: 'This is the one thing you\'re testing.' },
            { id: '2', label: 'The list of words', best: 1, note: 'Different lists could be easier or harder.' },
            { id: '3', label: 'Time to study', best: 1, note: 'More time would help memory regardless of music.' },
            { id: '4', label: 'Time of day', best: 1, note: 'People can be sharper in the morning.' },
          ],
        },
        {
          type: 'choose', title: 'Results', prompt: 'Average words remembered (out of 20). What do you conclude?',
          chart: { caption: 'Words remembered', labels: ['Silence', 'Calm music', 'Lyrics'], series: [{ label: 'Average', values: [12, 12.5, 9] }] },
          options: [
            { label: 'Calm music barely changes things, but songs with lyrics seem to hurt memory', note: 'A careful reading — 12 vs 12.5 is tiny, while 9 is a clear drop.', tag: 'careful' },
            { label: 'Music helps memory', note: 'Calm music was only 0.5 higher — that could be chance. And lyrics did worse.', tag: 'curious' },
            { label: 'Music always hurts memory', note: 'Only music with lyrics did worse. "Always" is too strong for one small study.', tag: 'curious' },
          ],
        },
      ],
    }],
  }),
  mission({
    id: 'psy-ux', category: 'psychology', career: 'ux-researcher', title: 'Watch Real Users', role: 'UX researcher', icon: 'MousePointerClick', minutes: 5,
    start: 'Begin the test session', skills: ['Empathy', 'Research', 'Communication', 'Attention to detail'],
    did: ['Watched people use an app', 'Picked out real problems', 'Prioritised fixes', 'Wrote a recommendation'],
    experienced: 'UX researchers use psychology to understand why people get stuck. You watched behaviour (not opinions), ranked problems and turned it into a clear recommendation.',
    cases: [{
      name: 'library-app',
      brief: 'The {TOWN} library has a new app for booking study rooms. You watched three people try it.',
      objective: 'Find what\'s confusing and recommend one fix.',
      steps: [
        {
          type: 'inspect', title: 'Session notes', prompt: 'Star the 3 observations that matter most.', pick: 3,
          items: [
            { id: 'a', kind: 'note', title: 'User 1 ({A})', body: 'Tapped the calendar icon 4 times. Said: "Is it loading?"', note: 'Repeated tapping is a sign something isn\'t responding as expected.', key: true },
            { id: 'b', kind: 'note', title: 'User 2 ({B})', body: 'Couldn\'t find the "Book" button — it was below the screen. Gave up after 2 minutes.', note: 'Giving up is the biggest warning sign in user testing.', key: true },
            { id: 'c', kind: 'note', title: 'User 3 ({C})', body: '"I don\'t love the colour green."', note: 'An opinion — worth noting, but it didn\'t stop anyone using the app.' },
            { id: 'd', kind: 'note', title: 'User 3 ({C})', body: 'Booked the wrong day because dates showed as 04/05.', note: 'Is that 4 May or 5 April? Real mistakes like this matter a lot.', key: true },
            { id: 'e', kind: 'note', title: 'User 1 ({A})', body: 'Said the app was "fine" at the end.', note: 'People are polite. Researchers trust what people do more than what they say.' },
          ],
        },
        {
          type: 'rank', title: 'Fix first', prompt: 'Rank which problem to fix first.',
          items: [
            { id: 'b', label: '"Book" button hidden below the screen', note: 'It stopped someone completely — usually top priority.', tag: 'careful' },
            { id: 'd', label: 'Confusing date format', note: 'Causes real mistakes — a close second.' },
            { id: 'a', label: 'Calendar feels slow', note: 'Annoying, and worth fixing soon.' },
            { id: 'c', label: 'Someone dislikes the green', note: 'Lowest priority — it didn\'t affect anyone\'s task.' },
          ],
        },
        {
          type: 'write', title: 'Recommendation', prompt: 'Write one sentence recommending a fix to the app team.', placeholder: 'e.g. Move the Book button to the top so people can see it without scrolling.', min: 20,
          look: [{ words: ['button', 'book', 'date', 'calendar', 'scroll'], note: 'You named a specific problem.' }, { words: ['because', 'so ', 'so that', 'gave up', 'users'], note: 'You explained why it matters.' }],
        },
      ],
    }],
  }),
]
