import type { Category } from './types'

export const CATEGORIES: Category[] = [
  { id: 'law', name: 'Law & Justice', short: 'Law', blurb: 'Rules, rights, evidence and arguments — keeping things fair.', icon: 'Scale', palette: 'royal', riasec: 'ESI' },
  { id: 'psychology', name: 'Psychology & Human Behaviour', short: 'Psychology', blurb: 'Why people think, feel and act the way they do.', icon: 'Brain', palette: 'moss', riasec: 'SIA' },
  { id: 'technology', name: 'Software & Technology', short: 'Technology', blurb: 'Building the apps, systems and machines people use every day.', icon: 'Code2', palette: 'violet', riasec: 'IRC' },
  { id: 'data', name: 'Data, AI & Mathematics', short: 'Data & AI', blurb: 'Finding patterns in numbers and teaching machines to learn.', icon: 'ChartNetwork', palette: 'violet', riasec: 'ICR' },
  { id: 'science', name: 'Science & Research', short: 'Science', blurb: 'Asking big questions and testing answers with experiments.', icon: 'FlaskConical', palette: 'marine', riasec: 'IRA' },
  { id: 'engineering', name: 'Engineering, Architecture & Trades', short: 'Engineering', blurb: 'Designing and making the physical world — from bridges to circuits.', icon: 'DraftingCompass', palette: 'plum', riasec: 'RIC' },
  { id: 'healthcare', name: 'Medicine & Healthcare', short: 'Healthcare', blurb: 'Keeping people healthy, and caring for them when they are not.', icon: 'Stethoscope', palette: 'sky', riasec: 'ISR' },
  { id: 'design', name: 'Design & Visual Arts', short: 'Design', blurb: 'Shaping how things look, feel and work.', icon: 'PenTool', palette: 'pink', riasec: 'AER' },
  { id: 'performing', name: 'Film, Music & Performing Arts', short: 'Performing arts', blurb: 'Telling stories through sound, screen and stage.', icon: 'Clapperboard', palette: 'pink', riasec: 'AES' },
  { id: 'media', name: 'Media & Communication', short: 'Media', blurb: 'Finding stories, checking facts and sharing ideas with the world.', icon: 'Newspaper', palette: 'coffee', riasec: 'AEI' },
  { id: 'business', name: 'Business & Entrepreneurship', short: 'Business', blurb: 'Starting, running and growing things people want.', icon: 'Rocket', palette: 'rust', riasec: 'ECS' },
  { id: 'finance', name: 'Finance & Economics', short: 'Finance', blurb: 'Money, markets and the choices behind them.', icon: 'Landmark', palette: 'marine', riasec: 'CEI' },
  { id: 'policy', name: 'Government, Policy & Global Affairs', short: 'Policy', blurb: 'Making decisions that affect whole communities and countries.', icon: 'Globe2', palette: 'royal', riasec: 'ESI' },
  { id: 'environment', name: 'Environment & Sustainability', short: 'Environment', blurb: 'Protecting the planet and feeding the people on it.', icon: 'Leaf', palette: 'moss', riasec: 'IRS' },
  { id: 'education', name: 'Education & Social Impact', short: 'Education', blurb: 'Helping people learn, grow and get the support they need.', icon: 'GraduationCap', palette: 'pumpkin', riasec: 'SAE' },
  { id: 'travel', name: 'Aviation, Sport & Hospitality', short: 'Aviation & sport', blurb: 'Careers in motion — in the air, on the field and around the world.', icon: 'Plane', palette: 'sky', riasec: 'RSE' },
]

export const categoryById = (id: string) => CATEGORIES.find((c) => c.id === id)
