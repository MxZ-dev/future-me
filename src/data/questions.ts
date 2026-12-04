/**
 * Discover question bank.
 *
 * Ideas are adapted from public interest and values tools — the Holland RIASEC model used by the
 * O*NET Interest Profiler, work-values inventories (O*NET Work Importance Profiler) and Big-Five style
 * situational items — rewritten as everyday scenarios for students aged about 11–18.
 * This is an exploration tool, not a psychometric test.
 *
 * Effect tokens (`fx`):
 *   R I A S E C (+ optional weight, e.g. "I2")   interest areas
 *   v:<value>                                    work value (impact, money, stability, creativity, freedom, recognition, people, adventure)
 *   k:<code>                                     skill (see SKILL_CODE)
 *   w:team | w:solo                              work style
 *   o:1 | o:-1                                   indoors / outdoors lean
 */
import type { Skill } from './types'

export const SKILL_CODE: Record<string, Skill> = {
  com: 'Communication', wri: 'Writing', res: 'Research', cri: 'Critical thinking', pro: 'Problem solving',
  cre: 'Creativity', emp: 'Empathy', lea: 'Leadership', num: 'Numeracy', dat: 'Data analysis',
  tec: 'Technical skill', tea: 'Teamwork', det: 'Attention to detail', org: 'Organisation', per: 'Persuasion',
  han: 'Hands-on skill', vis: 'Visual thinking', rsl: 'Resilience', cur: 'Curiosity', pla: 'Planning',
}

export type Opt = { id: string; label: string; fx: string }
export type Group = 'interest' | 'values' | 'skills' | 'style'
type Common = { id: string; group: Group; prompt: string; hint?: string }
export type Question =
  | (Common & { type: 'pick'; options: Opt[] })
  | (Common & { type: 'duo'; options: [Opt, Opt] })
  | (Common & { type: 'slider'; left: Opt; right: Opt })
  | (Common & { type: 'rank'; options: Opt[] })
  | (Common & { type: 'text'; placeholder: string })

const o = (list: [string, string][]): Opt[] => list.map(([label, fx], i) => ({ id: String.fromCharCode(97 + i), label, fx }))
const pick = (id: string, group: Group, prompt: string, opts: [string, string][], hint?: string): Question => ({ id, group, type: 'pick', prompt, options: o(opts), hint })
const duo = (id: string, group: Group, prompt: string, a: [string, string], b: [string, string]): Question => {
  const [x, y] = o([a, b])
  return { id, group, type: 'duo', prompt, options: [x!, y!] }
}
const slide = (id: string, group: Group, prompt: string, l: [string, string], r: [string, string]): Question => {
  const [left, right] = o([l, r])
  return { id, group, type: 'slider', prompt, left: left!, right: right! }
}
const rank = (id: string, group: Group, prompt: string, opts: [string, string][]): Question => ({ id, group, type: 'rank', prompt, options: o(opts), hint: 'Drag to order, or use the arrows. Top = most you.' })
const text = (id: string, group: Group, prompt: string, placeholder: string): Question => ({ id, group, type: 'text', prompt, placeholder })

export const QUESTIONS: Question[] = [
  /* ---------- Interest: everyday scenarios ---------- */
  pick('i01', 'interest', 'Your school is putting on a festival. Which job do you grab first?', [
    ['Wiring the lights and sound', 'R2 k:tec k:han'], ['Designing posters and the stage', 'A2 k:vis k:cre'],
    ['Running the ticket budget', 'C2 k:num k:org'], ['Convincing local shops to sponsor it', 'E2 k:per k:com'],
    ['Looking after the younger kids\' activities', 'S2 k:emp'], ['Surveying what students actually want', 'I2 k:res'],
  ]),
  pick('i02', 'interest', 'A strange noise is coming from inside the wall at home. You…', [
    ['Grab a torch and start investigating', 'I2 R k:cur'], ['Look it up and read about what it could be', 'I2 k:res'],
    ['Call someone and calmly explain what\'s happening', 'S E k:com'], ['Turn it into a spooky short story', 'A2 k:cre'],
  ]),
  pick('i03', 'interest', 'You get a free afternoon and a laptop. What do you most want to try?', [
    ['Build a simple game or app', 'I R2 k:tec'], ['Edit a short video or make music', 'A2 k:cre'],
    ['Plan a small business idea', 'E2 k:pla'], ['Read about a mystery from history', 'I2 k:res'],
    ['Make a spreadsheet tracker for something', 'C2 k:dat'],
  ]),
  pick('i04', 'interest', 'Which school trip sounds most exciting?', [
    ['A science lab at a university', 'I2'], ['Backstage at a theatre or film set', 'A2'], ['A courtroom on a real trial day', 'E I k:cri'],
    ['A hospital or vet clinic', 'S I'], ['A factory where robots build cars', 'R2'], ['A start-up office pitching to investors', 'E2'],
  ]),
  pick('i05', 'interest', 'Your friend group is planning a trip. What role do you naturally take?', [
    ['The planner with the spreadsheet', 'C2 k:pla k:org'], ['The one who keeps everyone happy', 'S2 k:emp'],
    ['The leader who makes the final call', 'E2 k:lea'], ['The one who finds hidden gems nobody knew about', 'I A k:cur'],
    ['The one who fixes the flat tyre', 'R2 k:han'],
  ]),
  pick('i06', 'interest', 'In a group project, which part do you secretly enjoy most?', [
    ['Finding the facts', 'I2 k:res'], ['Making it look amazing', 'A2 k:vis'], ['Presenting it to the class', 'E S k:com'],
    ['Organising who does what', 'C E k:org'], ['Building the model', 'R2 k:han'],
  ]),
  pick('i07', 'interest', 'Which YouTube rabbit hole is most "you"?', [
    ['How things are made', 'R2 I'], ['Unsolved mysteries and true crime', 'I2 k:cri'], ['Art and design process videos', 'A2'],
    ['Entrepreneurs explaining their success', 'E2'], ['People helping others / feel-good stories', 'S2'], ['Organisation hacks and planners', 'C2'],
  ]),
  pick('i08', 'interest', 'A new student joins your class and seems lost. You…', [
    ['Show them around and introduce them to people', 'S2 k:emp'], ['Make them a quick map or guide', 'C A k:org'],
    ['Invite them to join your club or team', 'E S'], ['Notice, but wait to see if they want space', 'I k:emp'],
  ]),
  pick('i09', 'interest', 'You\'re given ₹500 / $10 to make more money in a week. Your plan?', [
    ['Bake or make something and sell it', 'R E k:han'], ['Offer tutoring or help to neighbours', 'S E k:com'],
    ['Design and sell stickers or art', 'A E k:cre'], ['Buy low, sell high — research what people want', 'E2 C k:res'],
  ]),
  pick('i10', 'interest', 'Which superpower would actually be useful for the work you\'d like?', [
    ['Seeing patterns in any data', 'I C k:dat'], ['Persuading anyone of anything', 'E2 k:per'], ['Understanding what people feel', 'S2 k:emp'],
    ['Building anything with your hands', 'R2 k:han'], ['Imagining things nobody has seen', 'A2 k:cre'], ['Never forgetting a detail', 'C2 k:det'],
  ]),
  pick('i11', 'interest', 'A river near your town is polluted. Which way of helping pulls you most?', [
    ['Test the water and find the source', 'I2 R k:res'], ['Make a campaign video to raise awareness', 'A E k:com'],
    ['Organise a clean-up with volunteers', 'S E k:lea'], ['Design a filter to clean it', 'R I k:pro'], ['Write to officials and push for a new rule', 'E2 k:per'],
  ]),
  pick('i12', 'interest', 'Your favourite kind of homework is…', [
    ['A problem with one clear answer', 'C I k:num'], ['An open creative brief', 'A2'], ['A debate or speech', 'E2 k:com'],
    ['A hands-on experiment', 'R I'], ['An interview or survey of real people', 'S I k:res'],
  ]),
  pick('i13', 'interest', 'A game you\'d play for hours:', [
    ['Strategy and empire-building', 'E C k:pla'], ['Puzzle and escape rooms', 'I2 k:pro'], ['Building and crafting worlds', 'R A k:cre'],
    ['Story-rich role-playing', 'A S'], ['Sports or racing', 'R E'], ['Simulation — run a hospital, city or farm', 'C S'],
  ]),
  pick('i14', 'interest', 'Someone hands you a broken phone. Honestly, you…', [
    ['Open it up to see what\'s wrong', 'R2 I k:han'], ['Search online for how to fix it', 'I C k:res'], ['Give it to someone who knows', 'S'],
    ['Turn it into an art piece', 'A2'],
  ]),
  pick('i15', 'interest', 'At a museum, where do you end up?', [
    ['Dinosaurs and fossils', 'I2'], ['Paintings and sculpture', 'A2'], ['Old machines and inventions', 'R2'],
    ['History of how people lived', 'S I'], ['The gift shop — imagining how you\'d run it', 'E2'], ['Space and planets', 'I2'],
  ]),
  pick('i16', 'interest', 'You\'re asked to improve your school canteen. First move?', [
    ['Count what gets wasted each day', 'C I k:dat'], ['Ask students what they\'d change', 'S I k:com'], ['Redesign the space so it feels nicer', 'A R k:vis'],
    ['Pitch a new menu to the principal', 'E2 k:per'], ['Work out a faster queue system', 'R C k:pro'],
  ]),
  pick('i17', 'interest', 'Pick the after-school club you\'d actually join:', [
    ['Robotics', 'R2 I'], ['Drama or film', 'A2'], ['Model UN or debate', 'E2'], ['Science olympiad', 'I2'], ['Peer support / buddy scheme', 'S2'], ['Student finance or business', 'E C'],
  ]),
  pick('i18', 'interest', 'A friend says "I have an idea for an app." What do you ask first?', [
    ['How would it work technically?', 'I R k:tec'], ['Who would use it and why?', 'S E k:emp'], ['How would it make money?', 'E2 C'],
    ['What would it look like?', 'A2 k:vis'],
  ]),
  pick('i19', 'interest', 'A natural disaster hits a nearby region. Where do you see yourself?', [
    ['On the ground giving first aid', 'S2 R k:rsl'], ['Coordinating supplies and logistics', 'C E k:org'], ['Reporting what\'s happening', 'A E k:wri'],
    ['Analysing data to predict the next one', 'I2 k:dat'], ['Rebuilding houses and roads', 'R2'],
  ]),
  pick('i20', 'interest', 'Which compliment would make your day?', [
    ['"That was so creative!"', 'A2'], ['"You explained that so clearly."', 'S E k:com'], ['"How did you figure that out?"', 'I2'],
    ['"You\'re so organised."', 'C2'], ['"You made that happen."', 'E2'], ['"You built that yourself?"', 'R2'],
  ]),
  duo('i21', 'interest', 'Would you rather…', ['Design a new sneaker', 'A2 k:vis'], ['Test how long a sneaker lasts', 'I R k:det']),
  duo('i22', 'interest', 'Would you rather…', ['Interview a famous person', 'S E k:com'], ['Analyse their social media numbers', 'I C k:dat']),
  duo('i23', 'interest', 'Would you rather…', ['Fix a bike', 'R2'], ['Sell a bike', 'E2']),
  duo('i24', 'interest', 'Would you rather…', ['Write the rules of a new game', 'C A k:org'], ['Play-test it with strangers', 'S E']),
  duo('i25', 'interest', 'Would you rather…', ['Solve a crime from clues', 'I2 k:cri'], ['Defend someone in court', 'E S k:per']),
  duo('i26', 'interest', 'Would you rather…', ['Plant a forest', 'R S o:1'], ['Design a city park', 'A R o:1']),
  duo('i27', 'interest', 'Would you rather…', ['Teach a class of 30', 'S2 k:com'], ['Write the textbook', 'A I k:wri']),
  duo('i28', 'interest', 'Would you rather…', ['Discover a new species', 'I2 o:1'], ['Name and illustrate it', 'A2']),
  duo('i29', 'interest', 'Would you rather…', ['Be the captain of the team', 'E2 k:lea'], ['Be the team\'s analyst', 'I C k:dat']),
  duo('i30', 'interest', 'Would you rather…', ['Cook for 50 people', 'R S k:han'], ['Plan the menu and budget', 'C E k:pla']),
  duo('i31', 'interest', 'Would you rather…', ['Code a website', 'I R k:tec'], ['Decide what goes on it', 'A E']),
  duo('i32', 'interest', 'Would you rather…', ['Calm down a crying child', 'S2 k:emp'], ['Figure out why the machine broke', 'R I k:pro']),
  duo('i33', 'interest', 'Would you rather…', ['Perform on stage', 'A E'], ['Run the show backstage', 'C R k:org']),
  duo('i34', 'interest', 'Would you rather…', ['Track the stock market', 'C E k:num'], ['Track a hurricane', 'I R o:1']),
  duo('i35', 'interest', 'Would you rather…', ['Write a newspaper story', 'A I k:wri'], ['Negotiate a peace deal', 'E S k:per']),
  duo('i36', 'interest', 'Would you rather…', ['Design a building', 'A R k:vis'], ['Make sure it won\'t fall down', 'I R k:num']),
  duo('i37', 'interest', 'Would you rather…', ['Help a patient recover', 'S2'], ['Develop the medicine', 'I2']),
  duo('i38', 'interest', 'Would you rather…', ['Start your own company', 'E2 v:freedom'], ['Join a famous company', 'C v:stability']),
  duo('i39', 'interest', 'Would you rather…', ['Explore a cave', 'R I o:1 v:adventure'], ['Map it in 3D', 'I C k:tec']),
  duo('i40', 'interest', 'Would you rather…', ['Make a viral video', 'A E k:cre'], ['Understand why it went viral', 'I2 k:dat']),
  rank('i41', 'interest', 'Rank these Saturday jobs from most to least appealing.', [
    ['Helping at an animal shelter', 'S R'], ['Assisting a photographer', 'A'], ['Helping in a shop\'s accounts', 'C'], ['Volunteering in a science lab', 'I'],
  ]),
  rank('i42', 'interest', 'Rank these problems you\'d most like to work on.', [
    ['Making cities less polluted', 'I R v:impact'], ['Helping teens with stress', 'S v:people'], ['Making online shopping fairer', 'E C'], ['Telling untold stories', 'A'],
  ]),
  rank('i43', 'interest', 'Rank these tools you\'d most like to master.', [
    ['A camera', 'A'], ['A microscope', 'I'], ['A 3D printer', 'R'], ['A spreadsheet', 'C'],
  ]),
  rank('i44', 'interest', 'Rank these kinds of days.', [
    ['Meeting lots of new people', 'E S w:team'], ['Deep focus on one tricky problem', 'I w:solo'], ['Making something from scratch', 'A R'], ['Ticking off a tidy to-do list', 'C'],
  ]),
  rank('i45', 'interest', 'Rank who you\'d most like to shadow for a day.', [
    ['A surgeon', 'I S R'], ['A film director', 'A E'], ['A startup founder', 'E'], ['A judge', 'E C'],
  ]),
  slide('i46', 'interest', 'Where are you on this?', ['I like figuring out how things work', 'I2'], ['I like figuring out how people work', 'S2']),
  slide('i47', 'interest', 'Where are you on this?', ['I\'d rather make things with my hands', 'R2'], ['I\'d rather make things on a screen', 'A I k:tec']),
  slide('i48', 'interest', 'Where are you on this?', ['Following a clear plan', 'C2'], ['Making it up as I go', 'A2']),
  slide('i49', 'interest', 'Where are you on this?', ['I like leading the group', 'E2 k:lea'], ['I like supporting the group', 'S2 k:tea']),
  slide('i50', 'interest', 'Where are you on this?', ['Facts and evidence', 'I2 k:cri'], ['Feelings and stories', 'A S']),
  pick('i51', 'interest', 'Your class pet is unwell. You…', [
    ['Research symptoms carefully', 'I2 k:res'], ['Gently care for it', 'S R k:emp'], ['Organise a feeding and medicine rota', 'C k:org'], ['Call the vet and explain clearly', 'E S k:com'],
  ]),
  pick('i52', 'interest', 'Which headline would you click?', [
    ['"Scientists find water on a distant moon"', 'I2'], ['"Teen designer\'s collection sells out"', 'A2 E'], ['"Local hero rescues family from flood"', 'S R'],
    ['"16-year-old founds company worth millions"', 'E2'], ['"New law changes how schools work"', 'E C'], ['"Engineers build bridge in 24 hours"', 'R2'],
  ]),
  pick('i53', 'interest', 'You get to redesign one thing in your bedroom. What?', [
    ['Build custom shelves', 'R2 k:han'], ['Paint a mural', 'A2'], ['Set up a smart-light system', 'R I k:tec'], ['Create the perfect study zone', 'C k:org'],
  ]),
  pick('i54', 'interest', 'The Wi-Fi is down at home. You…', [
    ['Restart the router and check the cables', 'R2 k:pro'], ['Read the router manual', 'I C'], ['Use the time to draw, read or play music', 'A2'], ['Go and hang out with family', 'S2'],
  ]),
  pick('i55', 'interest', 'In a story, which character are you?', [
    ['The detective', 'I2 k:cri'], ['The inventor', 'R I k:cre'], ['The healer', 'S2'], ['The leader of the rebellion', 'E2'], ['The bard who tells the tale', 'A2'], ['The strategist with the map', 'C E k:pla'],
  ]),
  pick('i56', 'interest', 'Which would you rather spend a month learning?', [
    ['A new language', 'S A k:com'], ['Coding', 'I R k:tec'], ['An instrument', 'A2'], ['First aid and lifesaving', 'S R'], ['Investing basics', 'E C k:num'], ['Carpentry', 'R2 k:han'],
  ]),
  pick('i57', 'interest', 'Your town wants ideas for a new public space. You suggest…', [
    ['A maker space with tools', 'R2'], ['An outdoor art gallery', 'A2'], ['A community garden', 'R S o:1'], ['A youth centre with mentors', 'S2'], ['A small-business market', 'E2'], ['A science discovery centre', 'I2'],
  ]),
  pick('i58', 'interest', 'You\'re asked to explain a hard idea to younger kids. You…', [
    ['Draw it', 'A k:vis'], ['Turn it into a game', 'S A k:cre'], ['Use a real experiment', 'I R'], ['Tell a story', 'A S k:com'],
  ]),
  pick('i59', 'interest', 'Which of these would you most like to invent?', [
    ['A robot that cleans oceans', 'R I'], ['An app that helps lonely people connect', 'S A'], ['A new sport', 'E A'], ['A cure for a disease', 'I2'], ['A way to make money fairer for everyone', 'E C'],
  ]),
  pick('i60', 'interest', 'You\'d be proudest to be known as someone who…', [
    ['Discovered something new', 'I2 v:recognition'], ['Made something beautiful', 'A2'], ['Helped people through hard times', 'S2 v:people'],
    ['Built something that lasts', 'R2'], ['Led a team to win', 'E2 v:recognition'], ['Kept everything running smoothly', 'C2 v:stability'],
  ]),
  pick('i61', 'interest', 'A box of random stuff arrives — wires, fabric, paper, a motor. You…', [
    ['Build a moving machine', 'R2 I'], ['Make a costume or sculpture', 'A2 R'], ['Sort it neatly first', 'C2'], ['Challenge friends to a build-off', 'E S'],
  ]),
  pick('i62', 'interest', 'Someone posts something unfair about a classmate online. You…', [
    ['Message the classmate to check they\'re okay', 'S2 k:emp'], ['Report it calmly with screenshots', 'C E k:det'],
    ['Reply with a thoughtful argument', 'E A k:per'], ['Think about why people post things like that', 'I S'],
  ]),
  pick('i63', 'interest', 'Your dream summer project:', [
    ['Volunteer abroad', 'S v:adventure o:1'], ['Intern at a tech company', 'I R'], ['Write and illustrate a comic', 'A2'], ['Run a small summer business', 'E2'], ['Join a research camp', 'I2'], ['Work on a farm or nature reserve', 'R2 o:1'],
  ]),
  pick('i64', 'interest', 'In maths class, what clicks for you?', [
    ['Geometry and shapes', 'R A k:vis'], ['Statistics and probability', 'I C k:dat'], ['Equations and logic', 'I C k:num'], ['Real-life money problems', 'E C k:num'], ['Honestly, not much — and that\'s fine', 'A S'],
  ]),
  pick('i65', 'interest', 'Which TV job would you take?', [
    ['Host', 'E S k:com'], ['Scriptwriter', 'A2 k:wri'], ['Camera operator', 'R A k:tec'], ['Researcher / fact-checker', 'I C k:res'], ['Producer who runs it all', 'E C k:org'],
  ]),
  pick('i66', 'interest', 'A friend is upset about a test result. You…', [
    ['Listen and let them vent', 'S2 k:emp'], ['Help them make a plan for next time', 'C E k:pla'], ['Make them laugh', 'A S'], ['Look at the questions together to see what went wrong', 'I k:pro'],
  ]),
  pick('i67', 'interest', 'Which of these would be the best part of a job?', [
    ['Working with animals', 'R S o:1'], ['Working with code', 'I R'], ['Working with children', 'S2'], ['Working with art', 'A2'], ['Working with money', 'C E'], ['Working with machines', 'R2'],
  ]),
  pick('i68', 'interest', 'Your class gets to choose a charity to support. You…', [
    ['Research which one does the most good', 'I C k:res'], ['Pitch your favourite to the class', 'E2 k:per'], ['Plan the fundraiser', 'C E k:org'], ['Design the posters', 'A2'],
  ]),
  text('i69', 'interest', 'Describe one thing you did recently that made you lose track of time.', 'e.g. building a Lego city, editing a video, reading about black holes…'),
  text('i70', 'interest', 'If you could fix one problem in the world, what would it be?', 'e.g. plastic in the ocean, bullying, loneliness…'),

  /* ---------- Values: what matters in a working life ---------- */
  pick('v01', 'values', 'Imagine you\'re 30. Which sentence would make you happiest?', [
    ['"I helped change something important."', 'v:impact'], ['"I can afford anything I need."', 'v:money'], ['"My life is calm and secure."', 'v:stability'],
    ['"I get paid to create."', 'v:creativity A'], ['"I\'m my own boss."', 'v:freedom E'], ['"People know my name in my field."', 'v:recognition'],
  ]),
  pick('v02', 'values', 'Two job offers. Which do you take?', [
    ['Higher pay, but boring', 'v:money'], ['Lower pay, but you love the work', 'v:creativity v:impact'], ['Medium pay, very secure', 'v:stability'], ['Risky, but you could travel the world', 'v:adventure'],
  ]),
  duo('v03', 'values', 'Which matters more to you in a job?', ['Doing work that helps others', 'v:impact v:people S'], ['Doing work that pays really well', 'v:money E']),
  duo('v04', 'values', 'Which matters more?', ['Knowing exactly what tomorrow looks like', 'v:stability C'], ['Every day being different', 'v:adventure']),
  duo('v05', 'values', 'Which matters more?', ['Choosing your own hours', 'v:freedom'], ['A clear routine with a team', 'v:stability w:team']),
  duo('v06', 'values', 'Which matters more?', ['Being recognised for your work', 'v:recognition'], ['Quietly doing good work', 'v:impact w:solo']),
  duo('v07', 'values', 'Which matters more?', ['Being creative', 'v:creativity'], ['Being certain you\'re right', 'v:stability C']),
  duo('v08', 'values', 'Which matters more?', ['Working with people all day', 'v:people w:team S'], ['Working mostly on your own', 'w:solo']),
  rank('v09', 'values', 'Rank what you\'d want from your future job.', [
    ['Meaning — it makes a difference', 'v:impact'], ['Money — a comfortable life', 'v:money'], ['Freedom — choose how I work', 'v:freedom'], ['Security — it won\'t disappear', 'v:stability'],
  ]),
  rank('v10', 'values', 'Rank these.', [
    ['Making something new', 'v:creativity'], ['Being part of a close team', 'v:people'], ['Travelling and exploring', 'v:adventure'], ['Being respected for expertise', 'v:recognition'],
  ]),
  slide('v11', 'values', 'Where are you?', ['Safe and steady path', 'v:stability'], ['Exciting but uncertain path', 'v:adventure v:freedom']),
  slide('v12', 'values', 'Where are you?', ['Money matters a lot to me', 'v:money'], ['Money matters less than meaning', 'v:impact']),
  slide('v13', 'values', 'Where are you?', ['I want to be well-known', 'v:recognition'], ['I\'d rather stay behind the scenes', 'w:solo']),
  pick('v14', 'values', 'Your dream workplace looks like…', [
    ['A busy hospital or school — full of people', 'v:people S'], ['A quiet lab or studio', 'w:solo I A'], ['Outdoors, different place every week', 'o:1 v:adventure'],
    ['A glass office in a big city', 'v:money v:recognition E'], ['Anywhere with Wi-Fi', 'v:freedom'],
  ]),
  pick('v15', 'values', 'A company offers you a bonus to do something you think is a bit unfair. You…', [
    ['Say no — it\'s not worth it', 'v:impact'], ['Ask questions to understand it better', 'I k:cri'], ['Suggest a fairer way to do it', 'E S k:per'], ['Take some time to think it over', 'C'],
  ]),
  pick('v16', 'values', 'What would you want people to say about your work in 20 years?', [
    ['"It changed lives."', 'v:impact'], ['"It was brilliant and original."', 'v:creativity'], ['"It was always reliable."', 'v:stability'], ['"They built something huge."', 'v:recognition E'], ['"They made it look easy and had fun."', 'v:freedom'],
  ]),
  pick('v17', 'values', 'How do you feel about long study routes (like 7+ years)?', [
    ['Fine if the job is right', 'v:recognition I'], ['I\'d rather start working sooner', 'v:freedom R'], ['Depends on the money at the end', 'v:money'], ['Not sure yet', ''],
  ]),
  pick('v18', 'values', 'Weekends and evenings at work are…', [
    ['Fine for the right job', 'v:impact'], ['OK sometimes', ''], ['Off-limits — I want balance', 'v:stability'],
  ]),
  duo('v19', 'values', 'Which sounds better?', ['A small team where you know everyone', 'v:people'], ['A huge organisation with lots of options', 'v:stability v:recognition']),
  duo('v20', 'values', 'Which sounds better?', ['Following rules that keep people safe', 'C v:stability'], ['Questioning rules to improve them', 'E I v:freedom']),
  pick('v21', 'values', 'If you won a big prize, you\'d…', [
    ['Give a lot of it away', 'v:impact v:people'], ['Save and invest it', 'v:stability C'], ['Travel the world', 'v:adventure'], ['Start a business', 'E v:freedom'], ['Buy tools to create things', 'v:creativity'],
  ]),
  pick('v22', 'values', 'How important is it that your job is "respected" by others?', [
    ['Very important', 'v:recognition'], ['A little', ''], ['Not really — I care what I think', 'v:freedom'],
  ]),
  slide('v23', 'values', 'Where are you?', ['Work is how I make a living', 'v:money v:stability'], ['Work is part of who I am', 'v:impact v:creativity']),
  duo('v24', 'values', 'Which sounds better?', ['Helping one person deeply', 'S v:people'], ['Helping thousands a little', 'E I v:impact']),
  duo('v25', 'values', 'Which sounds better?', ['Living in one place all your life', 'v:stability'], ['Moving cities or countries for work', 'v:adventure']),

  /* ---------- Skills: what you\'re already good at ---------- */
  pick('s01', 'skills', 'Your teacher asks the class something tricky. You\'re usually the one who…', [
    ['Asks a follow-up question', 'k:cur I'], ['Gives a clear answer', 'k:com'], ['Spots the mistake in someone\'s answer', 'k:cri k:det'], ['Draws a diagram to explain', 'k:vis'],
  ]),
  pick('s02', 'skills', 'Friends usually come to you for…', [
    ['Advice when they\'re upset', 'k:emp S'], ['Help with maths or science', 'k:num I'], ['Ideas for a creative project', 'k:cre A'], ['Fixing their tech', 'k:tec R'], ['Help planning things', 'k:pla C'], ['Hype and motivation', 'k:lea E'],
  ]),
  pick('s03', 'skills', 'Which school report comment sounds most like you?', [
    ['"Writes thoughtfully and clearly."', 'k:wri'], ['"Works brilliantly in a team."', 'k:tea'], ['"Never gives up."', 'k:rsl'], ['"Very organised."', 'k:org'], ['"Asks great questions."', 'k:cur'], ['"Takes the lead."', 'k:lea'],
  ]),
  rank('s04', 'skills', 'Rank these from "easiest for me" to "hardest for me".', [
    ['Writing a story', 'k:wri'], ['Solving a maths puzzle', 'k:num'], ['Persuading someone', 'k:per'], ['Building something', 'k:han'],
  ]),
  rank('s05', 'skills', 'Rank these from "easiest" to "hardest" for you.', [
    ['Noticing small details', 'k:det'], ['Coming up with ideas', 'k:cre'], ['Staying calm under pressure', 'k:rsl'], ['Understanding others\' feelings', 'k:emp'],
  ]),
  rank('s06', 'skills', 'Rank these.', [
    ['Researching a topic deeply', 'k:res'], ['Organising a messy situation', 'k:org'], ['Leading a team', 'k:lea'], ['Reading charts and numbers', 'k:dat'],
  ]),
  pick('s07', 'skills', 'You have one hour to learn a new skill from YouTube. You pick…', [
    ['Coding a simple website', 'k:tec'], ['Public speaking tips', 'k:com'], ['Sketching faces', 'k:vis'], ['Speed-reading', 'k:res'], ['Budgeting', 'k:num'], ['Basic first aid', 'k:han S'],
  ]),
  pick('s08', 'skills', 'When something goes wrong in a project, you usually…', [
    ['Stay calm and find a fix', 'k:pro k:rsl'], ['Rally the team', 'k:lea k:tea'], ['Re-check everything carefully', 'k:det'], ['Think of a totally new approach', 'k:cre'],
  ]),
  slide('s09', 'skills', 'Where are you?', ['I\'m better with words', 'k:wri k:com'], ['I\'m better with numbers', 'k:num k:dat']),
  slide('s10', 'skills', 'Where are you?', ['I\'m better at big ideas', 'k:cre'], ['I\'m better at the details', 'k:det']),
  slide('s11', 'skills', 'Where are you?', ['I\'m better at starting things', 'k:lea E'], ['I\'m better at finishing things', 'k:org C']),
  pick('s12', 'skills', 'A friend shows you their essay. You naturally notice…', [
    ['Spelling and grammar slips', 'k:det'], ['Whether the argument makes sense', 'k:cri'], ['Whether it\'s interesting to read', 'k:wri k:cre'], ['How they must have felt writing it', 'k:emp'],
  ]),
  pick('s13', 'skills', 'In sports or games, your strength is…', [
    ['Strategy', 'k:pla'], ['Teamwork', 'k:tea'], ['Never giving up', 'k:rsl'], ['Reading the other side', 'k:emp k:cri'], ['Technique and skill', 'k:han'],
  ]),
  duo('s14', 'skills', 'Which is more you?', ['Explaining to others', 'k:com'], ['Figuring it out yourself', 'k:pro w:solo']),
  duo('s15', 'skills', 'Which is more you?', ['Making a plan first', 'k:pla'], ['Jumping in and adjusting', 'k:rsl k:cre']),
  duo('s16', 'skills', 'Which is more you?', ['Spotting patterns', 'k:dat'], ['Spotting feelings', 'k:emp']),
  duo('s17', 'skills', 'Which is more you?', ['Convincing people', 'k:per'], ['Listening to people', 'k:emp']),
  duo('s18', 'skills', 'Which is more you?', ['Drawing it', 'k:vis'], ['Writing it', 'k:wri']),
  pick('s19', 'skills', 'Your phone breaks during an important day. You…', [
    ['Borrow one and carry on — no big deal', 'k:rsl'], ['Already had a backup plan', 'k:pla k:org'], ['Fix it', 'k:tec k:han'], ['Ask a friend to help coordinate', 'k:tea'],
  ]),
  pick('s20', 'skills', 'What do you find yourself doing that others find hard?', [
    ['Remembering facts', 'k:res'], ['Making people laugh', 'k:com A'], ['Keeping calm', 'k:rsl'], ['Seeing how to make something better', 'k:cre k:pro'], ['Getting people to agree', 'k:per k:lea'], ['Fixing things', 'k:han'],
  ]),
  text('s21', 'skills', 'What\'s something you\'re quietly proud of being able to do?', 'e.g. I can solve a Rubik\'s cube, I always know how to cheer my sister up…'),
  pick('s22', 'skills', 'If you had to teach one thing tomorrow, it would be…', [
    ['A sport or physical skill', 'k:han R'], ['A school subject', 'k:com S'], ['A game strategy', 'k:pla'], ['An art or craft', 'k:cre A'], ['How to use an app or tool', 'k:tec'],
  ]),
  pick('s23', 'skills', 'When reading the news, you…', [
    ['Check where the facts came from', 'k:cri k:res'], ['Look at the charts', 'k:dat'], ['Think about the people affected', 'k:emp'], ['Skip to the parts you care about', 'k:cur'],
  ]),
  pick('s24', 'skills', 'Which challenge would you sign up for?', [
    ['A 24-hour hackathon', 'k:tec k:rsl'], ['A debate tournament', 'k:per k:com'], ['A design competition', 'k:cre k:vis'], ['A maths olympiad', 'k:num'], ['A charity marathon', 'k:rsl R'], ['A science fair', 'k:res I'],
  ]),
  pick('s25', 'skills', 'In a group, you\'re most likely to say…', [
    ['"Let\'s make a plan."', 'k:pla'], ['"What if we tried…?"', 'k:cre'], ['"Is everyone okay with this?"', 'k:emp k:tea'], ['"I\'ll take charge of this bit."', 'k:lea'], ['"Wait, let me double-check that."', 'k:det'],
  ]),

  /* ---------- Style: how and where you like to work ---------- */
  slide('w01', 'style', 'Where are you?', ['Working alone with headphones in', 'w:solo'], ['Working in a buzzing team', 'w:team']),
  slide('w02', 'style', 'Where are you?', ['Indoors, comfortable', 'o:-1'], ['Outdoors, whatever the weather', 'o:1']),
  slide('w03', 'style', 'Where are you?', ['Sitting and thinking', 'I C'], ['Moving and doing', 'R']),
  pick('w04', 'style', 'Your ideal workday rhythm:', [
    ['Same hours every day', 'v:stability C'], ['Flexible, I choose', 'v:freedom'], ['Intense bursts, then rest', 'v:adventure'], ['Shifts are fine if the work matters', 'v:impact S'],
  ]),
  pick('w05', 'style', 'How do you feel about pressure and deadlines?', [
    ['I do my best work under pressure', 'k:rsl E'], ['I like a steady pace', 'C v:stability'], ['I need quiet time to think', 'I w:solo'], ['It depends on the team', 'w:team'],
  ]),
  duo('w06', 'style', 'Which sounds better?', ['A desk with three screens', 'I C o:-1'], ['A field with muddy boots', 'R o:1']),
  duo('w07', 'style', 'Which sounds better?', ['Talking to new people all day', 'E S w:team'], ['Talking to a few people you know well', 'w:solo']),
  pick('w08', 'style', 'Pick a workspace.', [
    ['A hospital ward', 'S I'], ['A studio with big windows', 'A'], ['A workshop with tools', 'R'], ['A courtroom or boardroom', 'E'], ['A lab', 'I'], ['A cosy office with plants', 'C'],
  ]),
  pick('w09', 'style', 'How do you like to learn new things?', [
    ['By doing it', 'R k:han'], ['By reading and researching', 'I k:res'], ['By watching someone', 'S'], ['By experimenting freely', 'A k:cre'],
  ]),
  duo('w10', 'style', 'Which is more you?', ['Many short tasks', 'E C'], ['One long deep project', 'I A w:solo']),
]

export const QUESTION_BY_ID = new Map(QUESTIONS.map((q) => [q.id, q]))

/** How many of each group to draw per attempt. Total 22. */
export const DRAW: Record<Group, number> = { interest: 12, values: 4, skills: 4, style: 2 }

/* ---------- Fixed context steps (always asked first) ---------- */

export const SUBJECTS: { id: string; label: string; cats: string[] }[] = [
  { id: 'maths', label: 'Maths', cats: ['data', 'finance', 'engineering', 'technology'] },
  { id: 'physics', label: 'Physics', cats: ['engineering', 'science', 'travel'] },
  { id: 'chemistry', label: 'Chemistry', cats: ['science', 'healthcare', 'environment'] },
  { id: 'biology', label: 'Biology', cats: ['healthcare', 'science', 'environment', 'psychology'] },
  { id: 'cs', label: 'Computer science', cats: ['technology', 'data'] },
  { id: 'english', label: 'English / languages', cats: ['media', 'law', 'education', 'policy'] },
  { id: 'history', label: 'History', cats: ['law', 'policy', 'media'] },
  { id: 'geography', label: 'Geography', cats: ['environment', 'policy', 'travel'] },
  { id: 'economics', label: 'Economics / business', cats: ['business', 'finance', 'policy'] },
  { id: 'art', label: 'Art & design', cats: ['design', 'engineering'] },
  { id: 'music', label: 'Music / drama', cats: ['performing'] },
  { id: 'pe', label: 'PE / sport', cats: ['travel', 'healthcare'] },
  { id: 'psych', label: 'Psychology / sociology', cats: ['psychology', 'education'] },
]

export const LIFE_CHECK = [
  { id: 'good', label: 'Pretty good' },
  { id: 'mixed', label: 'Up and down' },
  { id: 'hard', label: 'Honestly, quite hard' },
  { id: 'skip', label: 'I\'d rather not say' },
] as const

export const STUDY_LENGTH = [
  { id: 'long', label: 'Happy to study for a long time if the job is right' },
  { id: 'medium', label: 'A degree is fine, but not much more' },
  { id: 'short', label: 'I\'d like to start working or earning sooner' },
  { id: 'unsure', label: 'Not sure yet' },
] as const

/** Keywords in free-text answers that nudge categories. Light touch only. */
export const TEXT_HINTS: Record<string, string[]> = {
  technology: ['code', 'coding', 'app', 'game', 'computer', 'robot', 'website', 'program', 'minecraft', 'hack'],
  data: ['data', 'numbers', 'stats', 'pattern', 'ai', 'chart', 'math'],
  science: ['space', 'planet', 'experiment', 'chemistry', 'physics', 'dinosaur', 'microscope', 'atom', 'black hole'],
  engineering: ['build', 'lego', 'bridge', 'machine', 'engine', 'fix', 'car', 'electric'],
  healthcare: ['doctor', 'health', 'hospital', 'medicine', 'heal', 'body', 'disease', 'first aid'],
  psychology: ['mind', 'feel', 'brain', 'mental', 'loneliness', 'stress', 'behaviour', 'behavior'],
  law: ['justice', 'fair', 'unfair', 'rights', 'crime', 'court', 'law', 'debate'],
  design: ['draw', 'drawing', 'design', 'paint', 'sketch', 'fashion', 'art'],
  performing: ['music', 'song', 'film', 'act', 'dance', 'guitar', 'piano', 'sing', 'video'],
  media: ['write', 'writing', 'story', 'news', 'blog', 'podcast', 'book', 'read'],
  business: ['sell', 'business', 'money', 'startup', 'shop', 'brand'],
  finance: ['invest', 'budget', 'stock', 'save', 'bank'],
  policy: ['government', 'poverty', 'war', 'peace', 'politics', 'country', 'equality'],
  environment: ['plastic', 'ocean', 'climate', 'nature', 'animal', 'forest', 'pollution', 'planet', 'tree'],
  education: ['teach', 'help', 'kids', 'children', 'school', 'bullying', 'mentor', 'sister', 'brother'],
  travel: ['sport', 'football', 'cricket', 'fly', 'plane', 'travel', 'cook', 'cooking', 'gym', 'run'],
}
