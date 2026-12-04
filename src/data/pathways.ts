import type { CountryCode } from '../lib/store'
import type { Career, RouteKey } from './types'

/** One country's version of a route. Every string is shown to students, so keep it plain. */
type CountryRoute = {
  /** What to focus on at school. */
  school: string
  /** Exam or application that opens the door. */
  entry: string
  /** Main study / training step. */
  study: string
  /** Rough length of the study step. Always "about"/"usually". */
  studyTime: string
  /** Licence, registration or first-job step, if any. */
  qualify: string
  /** Example places to study. Never a ranking. */
  places: string[]
}

type Route = {
  label: string
  why: { school: string; entry: string; study: string; qualify: string; grow: string }
  grow: string
  otherWays: string[]
  thingsToKnow: string[]
  skills: { school: string[]; study: string[]; qualify: string[]; grow: string[] }
  countries: Record<CountryCode, CountryRoute>
}

const IN_SCHOOL = 'After Class 10, choose a stream (Science, Commerce or Humanities) in CBSE, ICSE or your state board.'
const US_SCHOOL = 'In high school, take the most relevant courses you can (AP, IB or honours if available).'
const GB_SCHOOL = 'Do well in GCSEs, then pick A-levels, a BTEC or a T-level that fit the route.'
const AE_SCHOOL = 'Whether you follow the MOE, British, IB or Indian curriculum, pick subjects that fit the route.'

const r = (
  school: string, entry: string, study: string, studyTime: string, qualify: string, places: string[],
): CountryRoute => ({ school, entry, study, studyTime, qualify, places })

export const ROUTES: Record<RouteKey, Route> = {
  law: {
    label: 'Law',
    why: {
      school: 'Law is about reading closely and arguing clearly. Any subject that builds those helps.',
      entry: 'Law courses are popular, so most countries use an entrance test or strong grades to choose.',
      study: 'You learn how laws work and how to apply them to real problems.',
      qualify: 'To advise clients or appear in court you need to be registered with the legal regulator.',
      grow: 'After a few years most lawyers specialise — and some move into judging, policy or business.',
    },
    grow: 'Specialise (corporate, criminal, human rights, tech), become a partner, judge, in-house counsel or policy adviser.',
    otherWays: ['Paralegal or legal apprenticeship, then qualify while working', 'A non-law degree followed by a law conversion course', 'Mediation, compliance or court roles without full qualification'],
    thingsToKnow: ['Reading load is heavy from day one', 'First jobs can be competitive — internships matter', 'Not all lawyers go to court; many never do'],
    skills: { school: ['Writing', 'Critical thinking', 'Communication'], study: ['Research', 'Writing', 'Persuasion'], qualify: ['Attention to detail', 'Resilience'], grow: ['Leadership', 'Persuasion'] },
    countries: {
      IN: r(`${IN_SCHOOL} Humanities or Commerce is common, but any stream can apply.`, 'CLAT (for National Law Universities), AILET or LSAT–India after Class 12.', 'Five-year integrated BA LLB / BBA LLB, or a three-year LLB after any degree.', 'about 5 years (or 3 after a degree)', 'Enrol with a State Bar Council and pass the All India Bar Examination (AIBE).', ['NLSIU Bengaluru', 'NALSAR Hyderabad', 'NLU Delhi', 'Government Law College Mumbai']),
      US: r(US_SCHOOL, 'A four-year bachelor\'s in any subject, then the LSAT to apply to law school.', 'Juris Doctor (JD) at an ABA-approved law school.', 'about 4 years undergrad + 3 years law school', 'Pass the bar exam in the state where you want to practise.', ['State university law schools', 'Georgetown Law', 'UC Berkeley Law', 'University of Michigan Law']),
      GB: r(`${GB_SCHOOL} No subject is required — English, History and Politics are popular.`, 'UCAS application; some universities also use the LNAT.', 'LLB law degree (or any degree plus a conversion course).', 'about 3 years', 'Pass SQE1 and SQE2 plus two years\' qualifying work experience to become a solicitor, or the Bar course and pupillage for barristers.', ['University of Manchester', 'King\'s College London', 'University of Leeds', 'University of Edinburgh (Scots law)']),
      AE: r(AE_SCHOOL, 'University application with your school results; Arabic may be required for UAE-law programmes.', 'Bachelor of Law (LLB) — Sharia & law or international law tracks.', 'about 4 years', 'Register with the Ministry of Justice (or DIFC / ADGM courts for common-law practice).', ['UAE University', 'University of Sharjah', 'Middlesex University Dubai', 'Zayed University']),
    },
  },
  medicine: {
    label: 'Medicine',
    why: {
      school: 'Medicine builds on biology and chemistry, so these are almost always required.',
      entry: 'There are far more applicants than places, so selection is strict.',
      study: 'You learn how the body works, what goes wrong and how to treat it — with lots of hospital time.',
      qualify: 'Before working alone, new doctors train under supervision and register with a medical council.',
      grow: 'Most doctors then specialise, which adds several more years of training.',
    },
    grow: 'Specialise (surgery, paediatrics, psychiatry…), research, teach, or lead public health.',
    otherWays: ['Physician associate or nursing, then move across later', 'Biomedical science degree, then graduate-entry medicine', 'Paramedic, radiographer or other health roles that work alongside doctors'],
    thingsToKnow: ['It is one of the longest routes — often 10+ years to specialise', 'Shifts include nights and weekends', 'Grades matter, but so do empathy and stamina'],
    skills: { school: ['Curiosity', 'Research', 'Resilience'], study: ['Critical thinking', 'Empathy', 'Attention to detail'], qualify: ['Teamwork', 'Resilience'], grow: ['Leadership', 'Problem solving'] },
    countries: {
      IN: r(`${IN_SCHOOL} Choose Science with Physics, Chemistry and Biology (PCB).`, 'NEET-UG after Class 12.', 'MBBS, including a one-year compulsory internship.', 'about 5.5 years', 'Register with the National Medical Commission / State Medical Council; NEET-PG for specialisation.', ['AIIMS New Delhi', 'CMC Vellore', 'Maulana Azad Medical College', 'state government medical colleges']),
      US: r(`${US_SCHOOL} Biology, chemistry and maths are key.`, 'A four-year bachelor\'s with pre-med courses, then the MCAT.', 'Doctor of Medicine (MD or DO) at medical school.', 'about 4 years undergrad + 4 years medical school', 'Pass the USMLE exams and complete a residency (3–7 years).', ['State university medical schools', 'Johns Hopkins', 'University of Washington', 'Baylor College of Medicine']),
      GB: r(`${GB_SCHOOL} Chemistry plus Biology (and often Maths or Physics) at A-level.`, 'UCAS by mid-October, plus the UCAT and an interview.', 'Medical degree (MBBS / MBChB).', 'about 5–6 years', 'Two-year Foundation Programme, GMC registration, then specialty training.', ['University of Birmingham', 'University of Glasgow', 'Imperial College London', 'Cardiff University']),
      AE: r(`${AE_SCHOOL} Biology and Chemistry are required.`, 'University application; EmSAT or equivalent scores may be needed.', 'Doctor of Medicine (MD) or MBBS.', 'about 6 years', 'Internship and licensing with DHA, DOH or MOHAP depending on the emirate.', ['UAE University', 'Mohammed Bin Rashid University', 'Khalifa University', 'University of Sharjah']),
    },
  },
  nursing: {
    label: 'Nursing',
    why: {
      school: 'Biology helps you understand the body; English helps you talk to patients and record care accurately.',
      entry: 'Nursing programmes look for good grades and a genuine care for people.',
      study: 'Half your training is usually on hospital and community placements.',
      qualify: 'You register with the nursing council before practising.',
      grow: 'Nurses can specialise, lead wards, prescribe or move into advanced practice.',
    },
    grow: 'Specialist nurse, nurse practitioner, ward manager, midwifery, nurse educator.',
    otherWays: ['Nursing associate or healthcare assistant first', 'Degree apprenticeships (UK)', 'Associate degree in nursing (US)'],
    thingsToKnow: ['Shift work including nights', 'Emotionally demanding at times', 'In high demand in almost every country'],
    skills: { school: ['Empathy', 'Communication'], study: ['Attention to detail', 'Teamwork'], qualify: ['Resilience', 'Problem solving'], grow: ['Leadership'] },
    countries: {
      IN: r(`${IN_SCHOOL} Science with PCB (and usually English).`, 'Entrance exams vary (AIIMS Nursing, state CETs).', 'B.Sc Nursing.', 'about 4 years', 'Register with the State Nursing Council (Indian Nursing Council norms).', ['AIIMS College of Nursing', 'CMC Vellore College of Nursing', 'state government nursing colleges']),
      US: r(US_SCHOOL, 'Apply to a nursing programme (some ask for the TEAS test).', 'Bachelor of Science in Nursing (BSN) or Associate Degree (ADN).', 'about 2–4 years', 'Pass the NCLEX-RN exam and get your state licence.', ['State university nursing schools', 'community colleges (ADN)']),
      GB: r(GB_SCHOOL, 'UCAS application; often a values-based interview.', 'Nursing degree in adult, child, mental health or learning disability nursing.', 'about 3 years', 'Register with the Nursing and Midwifery Council (NMC).', ['King\'s College London', 'University of Nottingham', 'University of Manchester']),
      AE: r(AE_SCHOOL, 'University application with science results.', 'Bachelor of Science in Nursing.', 'about 4 years', 'Licensing exam with DHA, DOH or MOHAP.', ['Fatima College of Health Sciences', 'University of Sharjah', 'RAK Medical & Health Sciences University']),
    },
  },
  'allied-health': {
    label: 'Allied health',
    why: {
      school: 'Biology and a bit of physics or psychology prepare you for how the body works and moves.',
      entry: 'Courses are smaller than medicine but still selective.',
      study: 'You mix science classes with supervised practice on real patients.',
      qualify: 'Most allied health jobs need registration with a professional council.',
      grow: 'You can specialise (sports, children, neuro), run a clinic or move into research.',
    },
    grow: 'Specialise, open a private practice, teach or research.',
    otherWays: ['Assistant or technician roles first', 'Degree apprenticeships (UK)', 'Related sports or fitness qualifications'],
    thingsToKnow: ['Lots of time with patients — people skills matter', 'Some roles are physically active', 'Registration is required to practise'],
    skills: { school: ['Empathy', 'Curiosity'], study: ['Hands-on skill', 'Communication'], qualify: ['Attention to detail'], grow: ['Leadership', 'Problem solving'] },
    countries: {
      IN: r(`${IN_SCHOOL} Science with PCB.`, 'University or state entrance exams (some use NEET scores).', 'Bachelor\'s in physiotherapy (BPT), occupational therapy, audiology, radiography etc.', 'about 4–4.5 years', 'Register with the relevant council (e.g. state physiotherapy councils, RCI for speech therapy).', ['Manipal College of Health Professions', 'AIIMS', 'CMC Vellore']),
      US: r(US_SCHOOL, 'Bachelor\'s degree with prerequisites, then apply to a professional programme.', 'Doctorate (physical therapy) or master\'s (occupational and speech therapy), or associate degree for some technicians.', 'about 6–7 years total for therapists', 'National board exam and state licence.', ['State university health science programmes']),
      GB: r(GB_SCHOOL, 'UCAS application; interviews common.', 'Degree in physiotherapy, OT, speech & language therapy, radiography, dietetics etc.', 'about 3 years', 'Register with the Health and Care Professions Council (HCPC).', ['Cardiff University', 'University of Brighton', 'Sheffield Hallam University']),
      AE: r(AE_SCHOOL, 'University application.', 'Bachelor\'s in physiotherapy, radiography, nutrition etc.', 'about 4 years', 'Licensing with DHA, DOH or MOHAP.', ['University of Sharjah', 'Gulf Medical University', 'Fatima College of Health Sciences']),
    },
  },
  dentistry: {
    label: 'Dentistry',
    why: {
      school: 'Biology and chemistry are required, and steady hands help later.',
      entry: 'Places are limited, so entry is competitive.',
      study: 'You learn oral health science, then treat patients under supervision.',
      qualify: 'You must register with the dental council to practise.',
      grow: 'Many dentists own practices or specialise in areas like orthodontics.',
    },
    grow: 'Orthodontics, oral surgery, paediatric dentistry, owning a practice.',
    otherWays: ['Dental hygienist or therapist', 'Dental nurse or technician'],
    thingsToKnow: ['Precise, fine-motor work all day', 'Running a practice means running a business', 'Long training'],
    skills: { school: ['Attention to detail', 'Hands-on skill'], study: ['Hands-on skill', 'Empathy'], qualify: ['Communication'], grow: ['Leadership', 'Organisation'] },
    countries: {
      IN: r(`${IN_SCHOOL} Science with PCB.`, 'NEET-UG.', 'BDS (Bachelor of Dental Surgery), including internship.', 'about 5 years', 'Register with the State Dental Council (Dental Council of India norms).', ['Maulana Azad Institute of Dental Sciences', 'Manipal College of Dental Sciences', 'government dental colleges']),
      US: r(US_SCHOOL, 'Bachelor\'s degree, then the DAT.', 'DDS or DMD at dental school.', 'about 4 + 4 years', 'National board exam and state licence.', ['State university dental schools']),
      GB: r(GB_SCHOOL, 'UCAS plus UCAT and interview.', 'BDS dental degree.', 'about 5 years', 'Register with the General Dental Council; dental foundation training.', ['University of Birmingham', 'Queen Mary University of London', 'University of Dundee']),
      AE: r(AE_SCHOOL, 'University application.', 'Doctor of Dental Surgery (DDS / BDS).', 'about 5–6 years', 'Licensing with DHA, DOH or MOHAP.', ['University of Sharjah', 'Ajman University', 'MBRU']),
    },
  },
  pharmacy: {
    label: 'Pharmacy',
    why: {
      school: 'Chemistry is the core of how medicines work.',
      entry: 'Most countries require strong science grades.',
      study: 'You learn how drugs are made, how they act on the body and how to use them safely.',
      qualify: 'Pharmacists register with a pharmacy council.',
      grow: 'Hospital, community, industry and research paths open up.',
    },
    grow: 'Clinical pharmacist, prescriber, pharma research, regulatory affairs.',
    otherWays: ['Pharmacy technician first', 'D.Pharm diploma (India)'],
    thingsToKnow: ['Precision is everything', 'Retail pharmacy can mean long hours', 'Industry roles are growing'],
    skills: { school: ['Curiosity', 'Numeracy'], study: ['Attention to detail', 'Research'], qualify: ['Communication'], grow: ['Leadership'] },
    countries: {
      IN: r(`${IN_SCHOOL} Science with PCB or PCM.`, 'State CETs or university exams.', 'B.Pharm (or 6-year Pharm.D).', 'about 4 years', 'Register with the State Pharmacy Council.', ['Jamia Hamdard', 'NIPER (postgrad)', 'Manipal College of Pharmaceutical Sciences']),
      US: r(US_SCHOOL, 'Pre-pharmacy courses, then apply to pharmacy school.', 'Doctor of Pharmacy (PharmD).', 'about 2 + 4 years', 'Pass the NAPLEX and state law exam.', ['State university pharmacy schools']),
      GB: r(GB_SCHOOL, 'UCAS application (Chemistry A-level required).', 'MPharm degree.', 'about 4 years', 'Foundation training year and GPhC registration exam.', ['University of Nottingham', 'UCL School of Pharmacy', 'University of Bath']),
      AE: r(AE_SCHOOL, 'University application.', 'Bachelor of Pharmacy or PharmD.', 'about 5 years', 'Licensing with DHA, DOH or MOHAP.', ['University of Sharjah', 'Dubai Pharmacy College', 'Gulf Medical University']),
    },
  },
  vet: {
    label: 'Veterinary science',
    why: {
      school: 'Biology and chemistry are essential; working with animals shows you\'re committed.',
      entry: 'Vet school places are very limited.',
      study: 'You study animal medicine and surgery across many species.',
      qualify: 'Vets register with a veterinary council.',
      grow: 'You can specialise in pets, farm animals, wildlife or research.',
    },
    grow: 'Specialist vet, wildlife and zoo vet, public health, practice owner.',
    otherWays: ['Veterinary nurse or technician', 'Animal science degree into research'],
    thingsToKnow: ['Animal-handling experience is often required to apply', 'Emotional cases', 'Rural and on-call work is common'],
    skills: { school: ['Curiosity', 'Empathy'], study: ['Hands-on skill', 'Research'], qualify: ['Resilience'], grow: ['Leadership'] },
    countries: {
      IN: r(`${IN_SCHOOL} Science with PCB.`, 'NEET-UG (for the VCI quota) or state exams.', 'B.V.Sc & A.H.', 'about 5.5 years', 'Register with the Veterinary Council of India / state council.', ['IVRI Bareilly', 'Madras Veterinary College', 'state veterinary universities']),
      US: r(US_SCHOOL, 'Bachelor\'s with science prerequisites and animal experience.', 'Doctor of Veterinary Medicine (DVM).', 'about 4 + 4 years', 'NAVLE exam and state licence.', ['UC Davis', 'Cornell', 'Colorado State University']),
      GB: r(GB_SCHOOL, 'UCAS; work experience with animals expected.', 'Veterinary medicine degree (BVSc / BVetMed).', 'about 5–6 years', 'Register with the Royal College of Veterinary Surgeons.', ['Royal Veterinary College', 'University of Edinburgh', 'University of Bristol']),
      AE: r(AE_SCHOOL, 'Study abroad is common; UAE University offers veterinary medicine.', 'Doctor of Veterinary Medicine.', 'about 5 years', 'Licensing with the Ministry of Climate Change and Environment or local authority.', ['UAE University']),
    },
  },
  psychology: {
    label: 'Psychology',
    why: {
      school: 'Psychology mixes science (how the brain works) with people skills and statistics.',
      entry: 'Undergraduate psychology is widely available; postgraduate places are competitive.',
      study: 'You learn research methods, statistics and theories of behaviour.',
      qualify: 'To practise as a psychologist you need postgraduate training and registration.',
      grow: 'Clinical, educational, organisational, sports and research paths open up.',
    },
    grow: 'Chartered or licensed psychologist, researcher, UX researcher, organisational consultant.',
    otherWays: ['Counselling qualifications', 'Psychology degree into HR, UX or marketing', 'Assistant psychologist roles'],
    thingsToKnow: ['There is more statistics than people expect', 'Becoming a clinical psychologist takes many years', 'A bachelor\'s alone rarely makes you a psychologist'],
    skills: { school: ['Curiosity', 'Empathy'], study: ['Research', 'Data analysis'], qualify: ['Communication', 'Critical thinking'], grow: ['Leadership'] },
    countries: {
      IN: r(`${IN_SCHOOL} Any stream; Psychology as a subject helps.`, 'CUET-UG for central universities.', 'BA/B.Sc Psychology, then MA/M.Sc.', 'about 3 + 2 years', 'For clinical work: M.Phil Clinical Psychology / RCI registration.', ['Lady Shri Ram College', 'Christ University', 'NIMHANS (postgrad)']),
      US: r(US_SCHOOL, 'Bachelor\'s in psychology.', 'Master\'s or doctorate (PhD / PsyD).', 'about 4 + 5–7 years', 'Supervised hours, EPPP exam and state licence.', ['State universities', 'University of Michigan', 'UCLA']),
      GB: r(GB_SCHOOL, 'UCAS; choose a BPS-accredited degree.', 'Psychology degree, then a doctorate for clinical / educational work.', 'about 3 + 3 years', 'Register with the HCPC as a practitioner psychologist.', ['University of Bath', 'University of York', 'Cardiff University']),
      AE: r(AE_SCHOOL, 'University application.', 'Bachelor\'s in psychology, then master\'s.', 'about 4 + 2 years', 'Licensing with DHA, DOH or MOHAP for clinical roles.', ['Zayed University', 'Middlesex University Dubai', 'American University of Sharjah']),
    },
  },
  engineering: {
    label: 'Engineering',
    why: {
      school: 'Maths and physics are the language of engineering.',
      entry: 'Popular engineering colleges use entrance exams or high grades.',
      study: 'You learn core science, then design and build real projects.',
      qualify: 'Professional registration (chartership / PE licence) comes after years of work.',
      grow: 'Engineers lead projects, specialise or move into management.',
    },
    grow: 'Senior / chartered engineer, project lead, R&D, start your own firm.',
    otherWays: ['Polytechnic diploma, then lateral entry to a degree (India)', 'Engineering degree apprenticeships (UK)', 'Technician roles that grow into engineering'],
    thingsToKnow: ['First years are heavy on maths', 'Hands-on projects and internships matter a lot', 'Many branches — you don\'t have to pick the "famous" one'],
    skills: { school: ['Numeracy', 'Problem solving'], study: ['Technical skill', 'Teamwork'], qualify: ['Planning', 'Attention to detail'], grow: ['Leadership'] },
    countries: {
      IN: r(`${IN_SCHOOL} Science with Physics, Chemistry and Maths (PCM).`, 'JEE Main / JEE Advanced, BITSAT or state CETs.', 'B.Tech / B.E.', 'about 4 years', 'GATE for postgrad / PSU jobs; no licence needed for most roles.', ['IITs', 'NITs', 'BITS Pilani', 'state engineering colleges']),
      US: r(`${US_SCHOOL} Calculus and physics help.`, 'College application (SAT/ACT where required).', 'Bachelor\'s in engineering (ABET-accredited).', 'about 4 years', 'FE exam, then PE licence after about 4 years of work (for some roles).', ['State universities', 'Georgia Tech', 'Purdue', 'MIT']),
      GB: r(`${GB_SCHOOL} Maths and Physics A-levels are usually required.`, 'UCAS application.', 'BEng or MEng.', 'about 3–4 years', 'Chartered Engineer (CEng) through a professional institution after work experience.', ['University of Bristol', 'University of Southampton', 'Loughborough University']),
      AE: r(`${AE_SCHOOL} Maths and Physics are key.`, 'University application; EmSAT or SAT for some programmes.', 'Bachelor of Engineering.', 'about 4 years', 'Society of Engineers UAE membership; licences vary by emirate.', ['Khalifa University', 'American University of Sharjah', 'UAE University']),
    },
  },
  architecture: {
    label: 'Architecture',
    why: {
      school: 'Maths, physics and art together prepare you to design buildings that stand up and look good.',
      entry: 'Most courses test drawing and design aptitude.',
      study: 'Studio projects teach design; lectures cover structures, history and materials.',
      qualify: 'The title "architect" is legally protected — registration is required.',
      grow: 'Architects lead projects, start practices or move into urban design.',
    },
    grow: 'Project architect, own practice, urban designer, sustainable building specialist.',
    otherWays: ['Architectural technologist or technician', 'Interior design or landscape architecture', 'Architecture apprenticeships (UK)'],
    thingsToKnow: ['Studio work means long nights before deadlines', 'Long route to full qualification', 'Software like CAD and BIM is essential'],
    skills: { school: ['Visual thinking', 'Creativity'], study: ['Creativity', 'Technical skill'], qualify: ['Attention to detail', 'Communication'], grow: ['Leadership'] },
    countries: {
      IN: r(`${IN_SCHOOL} Maths is required (PCM).`, 'NATA or JEE Main Paper 2.', 'B.Arch.', 'about 5 years', 'Register with the Council of Architecture (CoA).', ['SPA Delhi', 'CEPT University', 'IIT Roorkee', 'Sir JJ College of Architecture']),
      US: r(US_SCHOOL, 'College application with a portfolio.', 'NAAB-accredited B.Arch or M.Arch.', 'about 5 years (B.Arch)', 'AXP experience plus ARE exams for a state licence.', ['Cornell', 'Cal Poly SLO', 'University of Texas at Austin']),
      GB: r(GB_SCHOOL, 'UCAS application with a portfolio.', 'RIBA Part 1 degree, Part 2 master\'s, Part 3 exam.', 'about 7 years in total', 'Register with the Architects Registration Board (ARB).', ['The Bartlett (UCL)', 'University of Sheffield', 'University of Bath']),
      AE: r(AE_SCHOOL, 'University application with a portfolio.', 'Bachelor of Architecture.', 'about 5 years', 'Licensing with the local municipality.', ['American University of Sharjah', 'University of Sharjah', 'Heriot-Watt Dubai']),
    },
  },
  tech: {
    label: 'Technology',
    why: {
      school: 'Maths and logical thinking matter more than any particular language.',
      entry: 'Degrees help, but portfolios and skills count a lot in tech.',
      study: 'You learn programming, systems and how to build software in teams.',
      qualify: 'There is no licence — your projects, internships and interviews are the gate.',
      grow: 'You can go deeper technically or lead teams and products.',
    },
    grow: 'Senior engineer, architect, engineering manager, founder.',
    otherWays: ['Self-taught with a strong portfolio', 'Coding bootcamps', 'Apprenticeships and IT support roles first', 'Polytechnic diploma or BCA'],
    thingsToKnow: ['Tech changes fast — you never stop learning', 'Personal projects often matter more than grades', 'AI tools are changing what entry-level jobs look like'],
    skills: { school: ['Problem solving', 'Curiosity'], study: ['Technical skill', 'Teamwork'], qualify: ['Communication'], grow: ['Leadership', 'Planning'] },
    countries: {
      IN: r(`${IN_SCHOOL} PCM for B.Tech; any stream works for BCA.`, 'JEE Main / state CETs for B.Tech; university tests for BCA.', 'B.Tech Computer Science, BCA or B.Sc CS.', 'about 3–4 years', 'Internships and campus placements.', ['IITs', 'IIIT Hyderabad', 'NITs', 'VIT']),
      US: r(`${US_SCHOOL} AP Computer Science is a good start.`, 'College application.', 'Bachelor\'s in computer science or software engineering.', 'about 4 years', 'Internships, then technical interviews.', ['State universities', 'Carnegie Mellon', 'University of Illinois', 'Georgia Tech']),
      GB: r(`${GB_SCHOOL} Maths and Computer Science help.`, 'UCAS application.', 'BSc Computer Science, or a digital degree apprenticeship.', 'about 3 years', 'Graduate schemes or junior developer roles.', ['University of Warwick', 'University of Edinburgh', 'University of Manchester']),
      AE: r(AE_SCHOOL, 'University application.', 'Bachelor\'s in computer science or engineering.', 'about 4 years', 'Internships and graduate programmes.', ['Khalifa University', 'MBZUAI (postgrad AI)', 'American University of Sharjah']),
    },
  },
  science: {
    label: 'Science research',
    why: {
      school: 'Pick the sciences you enjoy most — curiosity is the fuel.',
      entry: 'Science degrees are widely available; research institutes are selective.',
      study: 'You learn to design experiments and analyse results.',
      qualify: 'Research careers usually need a master\'s and often a PhD.',
      grow: 'Lead your own lab, move into industry R&D or science policy.',
    },
    grow: 'Principal investigator, industry scientist, science communicator, policy adviser.',
    otherWays: ['Lab technician roles', 'Science apprenticeships', 'Teaching or science journalism'],
    thingsToKnow: ['Experiments often fail before they work', 'A PhD is common for research jobs', 'Funding and contracts can be short-term'],
    skills: { school: ['Curiosity', 'Research'], study: ['Data analysis', 'Attention to detail'], qualify: ['Writing', 'Resilience'], grow: ['Leadership'] },
    countries: {
      IN: r(`${IN_SCHOOL} Science (PCM or PCB).`, 'IISER Aptitude Test, NEST, CUET-UG or JEE.', 'B.Sc / BS-MS dual degree.', 'about 3–5 years', 'CSIR-NET / GATE / JAM for postgrad and PhD.', ['IISc Bengaluru', 'IISERs', 'NISER', 'central universities']),
      US: r(US_SCHOOL, 'College application.', 'Bachelor\'s in a science, then PhD.', 'about 4 + 5 years', 'Postdoc positions for research careers.', ['State universities', 'Caltech', 'UC campuses']),
      GB: r(`${GB_SCHOOL} Two sciences plus Maths are common.`, 'UCAS application.', 'BSc or integrated MSci.', 'about 3–4 years', 'PhD (about 3–4 years) for research roles.', ['University of Cambridge', 'University of Bristol', 'Durham University']),
      AE: r(AE_SCHOOL, 'University application.', 'Bachelor of Science.', 'about 4 years', 'Master\'s and PhD, often with research centre partnerships.', ['Khalifa University', 'NYU Abu Dhabi', 'UAE University']),
    },
  },
  data: {
    label: 'Data & AI',
    why: {
      school: 'Maths — especially statistics — is the foundation.',
      entry: 'Data roles accept many degrees (maths, CS, economics, science).',
      study: 'You learn statistics, programming and how to ask good questions of data.',
      qualify: 'No licence — internships and projects show your skills (except actuaries, who pass exams).',
      grow: 'Lead data teams, specialise in AI or move into strategy.',
    },
    grow: 'Senior data scientist, ML engineer, AI researcher, head of analytics.',
    otherWays: ['Analyst roles from any quantitative degree', 'Online courses plus a project portfolio', 'Data apprenticeships (UK)'],
    thingsToKnow: ['Cleaning data takes most of the time', 'Explaining results matters as much as finding them', 'AI research roles usually need a PhD'],
    skills: { school: ['Numeracy', 'Curiosity'], study: ['Data analysis', 'Technical skill'], qualify: ['Communication'], grow: ['Leadership', 'Critical thinking'] },
    countries: {
      IN: r(`${IN_SCHOOL} Maths is important (PCM or Commerce with Maths).`, 'JEE, CUET-UG or ISI / CMI entrance exams.', 'B.Tech, B.Sc Statistics / Maths, or B.Stat.', 'about 3–4 years', 'Internships; actuaries pass IAI exams.', ['ISI Kolkata', 'Chennai Mathematical Institute', 'IITs', 'IIIT Hyderabad']),
      US: r(US_SCHOOL, 'College application.', 'Bachelor\'s in statistics, CS, maths or data science.', 'about 4 years', 'Internships; master\'s is common for data scientists.', ['State universities', 'UC Berkeley', 'University of Washington']),
      GB: r(`${GB_SCHOOL} Maths (and Further Maths if possible).`, 'UCAS application.', 'BSc Maths, Statistics, CS or Data Science.', 'about 3 years', 'Graduate schemes; actuaries pass IFoA exams.', ['University of Warwick', 'LSE', 'University of Bath']),
      AE: r(AE_SCHOOL, 'University application.', 'Bachelor\'s in data science, CS or maths.', 'about 4 years', 'Graduate programmes; MBZUAI for postgrad AI.', ['MBZUAI', 'Khalifa University', 'NYU Abu Dhabi']),
    },
  },
  accounting: {
    label: 'Accounting & finance',
    why: {
      school: 'Maths and accounting basics help you get comfortable with numbers and rules.',
      entry: 'Professional bodies run their own exams; degrees help too.',
      study: 'You learn accounting, tax, law and auditing.',
      qualify: 'Chartered status comes from exams plus supervised work.',
      grow: 'Partner, finance director, CFO, or specialist roles.',
    },
    grow: 'Chartered accountant, finance manager, CFO, partner.',
    otherWays: ['Accounting apprenticeships (UK AAT)', 'Commerce degree into finance roles', 'Bookkeeping first'],
    thingsToKnow: ['Exams are tough and many', 'Busy seasons mean long hours', 'Very good job security'],
    skills: { school: ['Numeracy', 'Attention to detail'], study: ['Organisation', 'Data analysis'], qualify: ['Resilience'], grow: ['Leadership', 'Communication'] },
    countries: {
      IN: r(`${IN_SCHOOL} Commerce with Accountancy (Maths helps).`, 'CA Foundation (ICAI) after Class 12.', 'CA Intermediate and articleship (alongside B.Com if you wish).', 'about 4–5 years', 'CA Final and ICAI membership.', ['ICAI (professional)', 'SRCC Delhi (B.Com)', 'St. Xavier\'s Kolkata']),
      US: r(US_SCHOOL, 'College application.', 'Bachelor\'s in accounting (150 credit hours for CPA).', 'about 4–5 years', 'Pass the CPA exam and state licensing.', ['State universities', 'University of Texas at Austin']),
      GB: r(GB_SCHOOL, 'Apply for a degree or a school-leaver training scheme.', 'Accounting degree or apprenticeship.', 'about 3 years', 'ACA, ACCA or CIMA qualification.', ['ICAEW / ACCA (professional)', 'Lancaster University', 'University of Exeter']),
      AE: r(AE_SCHOOL, 'University application.', 'Bachelor\'s in accounting or finance.', 'about 4 years', 'ACCA, CPA or CMA qualification.', ['ACCA (professional)', 'University of Sharjah', 'Zayed University']),
    },
  },
  business: {
    label: 'Business',
    why: {
      school: 'Business is open to any subjects — communication and numbers both matter.',
      entry: 'Business schools look at grades, tests and sometimes interviews.',
      study: 'You learn marketing, finance, operations and how organisations work.',
      qualify: 'Experience is the main gate; an MBA can help later.',
      grow: 'Move into management, start a company, or specialise.',
    },
    grow: 'Manager, director, entrepreneur, MBA for senior roles.',
    otherWays: ['Start something small now', 'Business apprenticeships', 'Sales or customer roles that grow into management'],
    thingsToKnow: ['Experience counts more than degrees', 'Networking matters', 'Starting a business is risky — and that\'s OK'],
    skills: { school: ['Communication', 'Numeracy'], study: ['Teamwork', 'Persuasion'], qualify: ['Organisation'], grow: ['Leadership', 'Planning'] },
    countries: {
      IN: r(`${IN_SCHOOL} Any stream; Commerce is common.`, 'CUET-UG, IPMAT (5-year IIM programme) or university tests.', 'BBA, B.Com or IPM.', 'about 3–5 years', 'CAT / GMAT for an MBA after work experience.', ['IIM Indore (IPM)', 'Shaheed Sukhdev College', 'Christ University', 'NMIMS']),
      US: r(US_SCHOOL, 'College application.', 'Bachelor\'s in business administration.', 'about 4 years', 'GMAT / GRE for an MBA later.', ['State universities', 'Wharton', 'Indiana University Kelley']),
      GB: r(GB_SCHOOL, 'UCAS application.', 'Business or management degree, or degree apprenticeship.', 'about 3 years', 'Graduate schemes; MBA later.', ['Warwick Business School', 'Lancaster University', 'Aston University']),
      AE: r(AE_SCHOOL, 'University application.', 'Bachelor\'s in business administration.', 'about 4 years', 'Graduate programmes; MBA later.', ['American University of Sharjah', 'Zayed University', 'University of Dubai']),
    },
  },
  economics: {
    label: 'Economics',
    why: {
      school: 'Maths really matters in economics — more than many expect.',
      entry: 'Economics courses are competitive at top universities.',
      study: 'You learn how markets, governments and people make decisions about resources.',
      qualify: 'Many economist roles need a master\'s.',
      grow: 'Economist, policy adviser, analyst, researcher.',
    },
    grow: 'Senior economist, chief economist, central bank, policy adviser.',
    otherWays: ['Maths or statistics degree into economics', 'Analyst roles in banks or consultancies'],
    thingsToKnow: ['Heavy on maths and statistics', 'Master\'s is common', 'Good bridge between business and policy'],
    skills: { school: ['Numeracy', 'Critical thinking'], study: ['Data analysis', 'Research'], qualify: ['Writing'], grow: ['Communication', 'Leadership'] },
    countries: {
      IN: r(`${IN_SCHOOL} Maths is strongly advised.`, 'CUET-UG.', 'BA / B.Sc Economics (Hons).', 'about 3–4 years', 'MA Economics; Indian Economic Service via UPSC.', ['Delhi School of Economics (postgrad)', 'St. Stephen\'s College', 'Gokhale Institute']),
      US: r(US_SCHOOL, 'College application.', 'Bachelor\'s in economics.', 'about 4 years', 'Master\'s or PhD for economist roles.', ['State universities', 'University of Chicago', 'UC Berkeley']),
      GB: r(`${GB_SCHOOL} Maths A-level is usually required.`, 'UCAS application.', 'BSc Economics.', 'about 3 years', 'Government Economic Service or MSc.', ['LSE', 'University of Nottingham', 'UCL']),
      AE: r(AE_SCHOOL, 'University application.', 'Bachelor\'s in economics.', 'about 4 years', 'Master\'s for research and policy roles.', ['NYU Abu Dhabi', 'American University of Sharjah', 'UAE University']),
    },
  },
  teaching: {
    label: 'Teaching',
    why: {
      school: 'Pick subjects you could imagine explaining to someone else.',
      entry: 'Any good degree can lead to teaching.',
      study: 'You study your subject, then learn how to teach it.',
      qualify: 'Teachers need a recognised teaching qualification.',
      grow: 'Head of department, principal, curriculum designer.',
    },
    grow: 'Head of department, principal, education leader, teacher trainer.',
    otherWays: ['Teaching assistant first', 'Teach abroad programmes', 'Tutoring and online teaching'],
    thingsToKnow: ['Marking and planning take evening time', 'Shortages mean jobs in many subjects', 'International schools hire globally'],
    skills: { school: ['Communication', 'Empathy'], study: ['Organisation', 'Creativity'], qualify: ['Resilience'], grow: ['Leadership'] },
    countries: {
      IN: r(`${IN_SCHOOL} Any stream.`, 'CUET-UG or university exams; NCET for the 4-year ITEP.', 'Degree + B.Ed, or the integrated 4-year ITEP.', 'about 4–5 years', 'CTET / state TET to teach in many schools.', ['Regional Institutes of Education', 'Jamia Millia Islamia', 'Lady Irwin College']),
      US: r(US_SCHOOL, 'College application.', 'Bachelor\'s plus a teacher-prep programme.', 'about 4 years', 'State teaching licence (Praxis exams in many states).', ['State universities', 'Teachers College Columbia (postgrad)']),
      GB: r(GB_SCHOOL, 'UCAS application.', 'Any degree, then a PGCE or school-based training.', 'about 3 + 1 years', 'Qualified Teacher Status (QTS) and an early career period.', ['UCL Institute of Education', 'University of Cambridge (PGCE)', 'Teach First']),
      AE: r(AE_SCHOOL, 'University application.', 'Bachelor\'s in education or a subject degree.', 'about 4 years', 'UAE teacher licence (TLS) via the Ministry of Education.', ['Emirates College for Advanced Education', 'Zayed University', 'UAE University']),
    },
  },
  design: {
    label: 'Design',
    why: {
      school: 'Art and design subjects help, but a portfolio matters most.',
      entry: 'Design schools test creativity and drawing, and review portfolios.',
      study: 'You work on briefs, learn software and build a portfolio.',
      qualify: 'No licence — your portfolio is your passport.',
      grow: 'Senior designer, art director, design lead or studio owner.',
    },
    grow: 'Senior designer, creative director, freelance studio, design lead.',
    otherWays: ['Self-taught with a strong portfolio', 'Short courses and freelancing', 'Design apprenticeships'],
    thingsToKnow: ['Feedback and criticism are part of every day', 'Software skills must keep up', 'Freelancing is common'],
    skills: { school: ['Creativity', 'Visual thinking'], study: ['Technical skill', 'Communication'], qualify: ['Attention to detail'], grow: ['Leadership'] },
    countries: {
      IN: r(`${IN_SCHOOL} Any stream.`, 'NID DAT, UCEED or NIFT entrance.', 'B.Des.', 'about 4 years', 'Portfolio and internships.', ['NID Ahmedabad', 'IIT Bombay IDC', 'NIFT', 'Srishti Manipal']),
      US: r(US_SCHOOL, 'College application with portfolio.', 'BFA or BA in design.', 'about 4 years', 'Portfolio and internships.', ['RISD', 'Parsons', 'state universities']),
      GB: r(`${GB_SCHOOL} Art & Design A-level or a foundation diploma helps.`, 'UCAS application with portfolio.', 'BA Design (often after a foundation year).', 'about 3–4 years', 'Portfolio and internships.', ['Central Saint Martins', 'Kingston University', 'Glasgow School of Art']),
      AE: r(AE_SCHOOL, 'University application with portfolio.', 'Bachelor of Design.', 'about 4 years', 'Portfolio and internships.', ['Dubai Institute of Design and Innovation', 'American University of Sharjah', 'Zayed University']),
    },
  },
  performing: {
    label: 'Performing arts',
    why: {
      school: 'Practice and performance experience matter more than any subject.',
      entry: 'Auditions and showreels decide most places.',
      study: 'Conservatoires and film schools teach craft through practice.',
      qualify: 'There is no licence — your body of work opens doors.',
      grow: 'Build credits, a reputation and often several income streams.',
    },
    grow: 'Lead roles, directing, producing, teaching, running your own company.',
    otherWays: ['Self-taught and building an audience online', 'Community theatre and local productions', 'Assistant and crew jobs on set'],
    thingsToKnow: ['Income is often irregular', 'Rejection is part of the job', 'Many artists have a second income'],
    skills: { school: ['Creativity', 'Resilience'], study: ['Hands-on skill', 'Teamwork'], qualify: ['Communication'], grow: ['Leadership', 'Persuasion'] },
    countries: {
      IN: r(`${IN_SCHOOL} Any stream.`, 'Auditions and entrance tests (e.g. FTII JET, NSD).', 'Diploma or degree in film, music, drama or dance.', 'about 2–4 years', 'Showreel, portfolio and industry work.', ['FTII Pune', 'National School of Drama', 'Whistling Woods', 'KM Music Conservatory']),
      US: r(US_SCHOOL, 'Auditions and portfolio.', 'BFA or conservatory programme.', 'about 4 years', 'Showreel and union membership (e.g. SAG-AFTRA) later.', ['Juilliard', 'USC School of Cinematic Arts', 'Berklee']),
      GB: r(GB_SCHOOL, 'Auditions through UCAS Conservatoires or direct.', 'Conservatoire, drama school or film degree.', 'about 3 years', 'Showreel and Equity membership.', ['RADA', 'Royal Academy of Music', 'National Film and Television School']),
      AE: r(AE_SCHOOL, 'Auditions and portfolio.', 'Degree or diploma in film, music or performing arts.', 'about 3–4 years', 'Showreel and industry work.', ['SAE Institute Dubai', 'New York Film Academy Abu Dhabi', 'University of Sharjah College of Fine Arts']),
    },
  },
  media: {
    label: 'Media & communication',
    why: {
      school: 'Strong reading and writing in any language is the core.',
      entry: 'Courses look for writing samples and curiosity about the world.',
      study: 'You learn reporting, writing, editing and media law.',
      qualify: 'Clips, published work and internships are what employers check.',
      grow: 'Editor, specialist correspondent, communications director.',
    },
    grow: 'Senior editor, correspondent, head of communications, author.',
    otherWays: ['Start writing or making content now', 'Student newspapers and radio', 'Journalism apprenticeships'],
    thingsToKnow: ['Deadlines are constant', 'Many roles are freelance', 'Digital skills (video, data) help a lot'],
    skills: { school: ['Writing', 'Curiosity'], study: ['Research', 'Communication'], qualify: ['Resilience'], grow: ['Leadership'] },
    countries: {
      IN: r(`${IN_SCHOOL} Humanities is common; any stream works.`, 'CUET-UG or institute exams (IIMC for postgrad).', 'BA Journalism / Mass Communication.', 'about 3 years', 'Internships and published clips.', ['IIMC (postgrad)', 'Asian College of Journalism', 'Xavier Institute of Communications']),
      US: r(US_SCHOOL, 'College application.', 'Bachelor\'s in journalism or communications.', 'about 4 years', 'Internships and a clip portfolio.', ['Missouri School of Journalism', 'Northwestern Medill', 'state universities']),
      GB: r(GB_SCHOOL, 'UCAS application.', 'Journalism or English degree; NCTJ diploma.', 'about 3 years', 'NCTJ qualification and portfolio.', ['Cardiff University', 'City St George\'s', 'University of Sheffield']),
      AE: r(AE_SCHOOL, 'University application.', 'Bachelor\'s in mass communication.', 'about 4 years', 'Internships and portfolio.', ['American University of Sharjah', 'Zayed University', 'University of Sharjah']),
    },
  },
  policy: {
    label: 'Government & policy',
    why: {
      school: 'History, politics and economics build understanding of how societies work.',
      entry: 'Many government roles use competitive exams.',
      study: 'You learn politics, economics and how to analyse public problems.',
      qualify: 'Civil service exams or fellowships are the main gates.',
      grow: 'Senior civil servant, diplomat, policy director.',
    },
    grow: 'Senior official, ambassador, think-tank director, international organisation roles.',
    otherWays: ['NGO work, then policy roles', 'Journalism or law into policy', 'Fellowships (e.g. LAMP in India, Fast Stream in UK)'],
    thingsToKnow: ['Exams like UPSC take years of preparation', 'Change can be slow', 'Writing short, clear briefs is a key skill'],
    skills: { school: ['Writing', 'Curiosity'], study: ['Research', 'Critical thinking'], qualify: ['Resilience'], grow: ['Leadership', 'Persuasion'] },
    countries: {
      IN: r(`${IN_SCHOOL} Humanities is common, but any stream is allowed for UPSC.`, 'CUET-UG for degrees; UPSC Civil Services after graduating.', 'Any bachelor\'s degree (political science, economics, history popular).', 'about 3–4 years', 'UPSC CSE for IAS / IFS / IPS; state PSC exams.', ['St. Stephen\'s College', 'Jawaharlal Nehru University', 'Ashoka University']),
      US: r(US_SCHOOL, 'College application.', 'Bachelor\'s in political science, economics or public policy.', 'about 4 years', 'Federal jobs via USAJOBS, Foreign Service exam (FSOT), or MPP.', ['State universities', 'Georgetown', 'Harvard Kennedy School (postgrad)']),
      GB: r(GB_SCHOOL, 'UCAS application.', 'Politics, PPE, economics or any degree.', 'about 3 years', 'Civil Service Fast Stream or FCDO entry.', ['University of Oxford (PPE)', 'University of Warwick', 'University of Exeter']),
      AE: r(AE_SCHOOL, 'University application.', 'Bachelor\'s in political science or international relations.', 'about 4 years', 'Government graduate programmes; Anwar Gargash Diplomatic Academy.', ['UAE University', 'Zayed University', 'Anwar Gargash Diplomatic Academy (postgrad)']),
    },
  },
  environment: {
    label: 'Environment',
    why: {
      school: 'Biology, geography and chemistry help you understand ecosystems and pollution.',
      entry: 'Environmental courses are growing and widely available.',
      study: 'You mix lab work, fieldwork and data analysis.',
      qualify: 'Field experience and often a master\'s lead to specialist roles.',
      grow: 'Lead projects, advise governments and companies, or research.',
    },
    grow: 'Senior scientist, consultant, conservation lead, policy adviser.',
    otherWays: ['Volunteering with conservation groups', 'Ranger and technician roles', 'Forestry service exams'],
    thingsToKnow: ['Fieldwork can be in tough conditions', 'Short contracts are common at first', 'Growing demand for climate skills'],
    skills: { school: ['Curiosity', 'Research'], study: ['Data analysis', 'Hands-on skill'], qualify: ['Communication'], grow: ['Leadership', 'Planning'] },
    countries: {
      IN: r(`${IN_SCHOOL} Science (PCB or PCM), or Humanities with Geography.`, 'CUET-UG, ICAR AIEEA for agriculture.', 'B.Sc Environmental Science, Forestry or Agriculture.', 'about 3–4 years', 'M.Sc; Indian Forest Service via UPSC.', ['TERI School of Advanced Studies', 'Forest Research Institute', 'Wildlife Institute of India (postgrad)']),
      US: r(US_SCHOOL, 'College application.', 'Bachelor\'s in environmental science or ecology.', 'about 4 years', 'Field seasons and often a master\'s.', ['State universities', 'UC Santa Barbara', 'Duke Nicholas School (postgrad)']),
      GB: r(GB_SCHOOL, 'UCAS application.', 'BSc Environmental Science, Geography or Ecology.', 'about 3 years', 'MSc and field experience.', ['University of East Anglia', 'University of Leeds', 'Lancaster University']),
      AE: r(AE_SCHOOL, 'University application.', 'Bachelor\'s in environmental science or engineering.', 'about 4 years', 'Field roles with environment agencies.', ['UAE University', 'Khalifa University', 'American University of Sharjah']),
    },
  },
  pilot: {
    label: 'Aviation & maritime',
    why: {
      school: 'Physics and maths are required for pilot and engineering licences.',
      entry: 'Training providers check your medical fitness first.',
      study: 'Ground school plus hours of practical training in aircraft, simulators or ships.',
      qualify: 'You must pass licensing exams set by the aviation or maritime authority.',
      grow: 'Captain, senior engineer, training captain or operations manager.',
    },
    grow: 'Captain, senior controller, chief engineer, training roles.',
    otherWays: ['Airline cadet programmes that sponsor training', 'Air force or navy', 'Technician and ground roles first'],
    thingsToKnow: ['Medical tests are strict and continue throughout your career', 'Training can be very expensive', 'Irregular hours and time away'],
    skills: { school: ['Numeracy', 'Problem solving'], study: ['Technical skill', 'Attention to detail'], qualify: ['Resilience'], grow: ['Leadership', 'Teamwork'] },
    countries: {
      IN: r(`${IN_SCHOOL} Physics and Maths are required.`, 'DGCA Class 2 then Class 1 medical; cadet programmes or flying schools.', 'CPL training (about 200 flying hours) / AME course / IMU CET for merchant navy.', 'about 1.5–3 years', 'DGCA licence; type rating with an airline.', ['IGRUA Amethi', 'Indian Maritime University', 'DGCA-approved flying schools']),
      US: r(US_SCHOOL, 'FAA medical certificate.', 'Flight school or aviation degree.', 'about 2–4 years', 'Commercial licence, then ATP (1,500 hours) for airlines.', ['Embry-Riddle Aeronautical University', 'Purdue Aviation', 'US maritime academies']),
      GB: r(GB_SCHOOL, 'CAA Class 1 medical.', 'Integrated or modular ATPL training.', 'about 1.5–2 years', 'Frozen ATPL, then type rating.', ['CAA-approved flight schools', 'airline cadet schemes', 'Warsash Maritime School']),
      AE: r(AE_SCHOOL, 'GCAA medical.', 'Cadet pilot programmes.', 'about 1.5–2 years', 'GCAA licence and type rating.', ['Emirates Flight Training Academy', 'Etihad cadet programme', 'Khalifa University (aerospace)']),
    },
  },
  hospitality: {
    label: 'Hospitality & travel',
    why: {
      school: 'Languages and communication skills open the most doors.',
      entry: 'Hospitality schools look for people skills as well as grades.',
      study: 'You learn operations, food, service and management, with internships.',
      qualify: 'Experience is the main gate — you move up through roles.',
      grow: 'Manager, executive chef, general manager, own business.',
    },
    grow: 'General manager, executive chef, regional director, own restaurant or agency.',
    otherWays: ['Start in entry-level roles and work up', 'Culinary apprenticeships', 'Short courses and certifications'],
    thingsToKnow: ['Evenings, weekends and holidays', 'Fast career progress if you work hard', 'Global opportunities'],
    skills: { school: ['Communication', 'Teamwork'], study: ['Organisation', 'Hands-on skill'], qualify: ['Resilience'], grow: ['Leadership'] },
    countries: {
      IN: r(`${IN_SCHOOL} Any stream; English is required.`, 'NCHM JEE for hotel management institutes.', 'B.Sc Hospitality & Hotel Administration or culinary diploma.', 'about 3 years', 'Industrial training and management trainee roles.', ['IHM Pusa', 'IHM Mumbai', 'Welcomgroup Graduate School (WGSHA)']),
      US: r(US_SCHOOL, 'College or culinary school application.', 'Bachelor\'s in hospitality or culinary degree.', 'about 2–4 years', 'Management training programmes.', ['Cornell Nolan School of Hotel Administration', 'Culinary Institute of America']),
      GB: r(GB_SCHOOL, 'UCAS or apprenticeship application.', 'Hospitality degree or apprenticeship.', 'about 2–3 years', 'Management and chef development schemes.', ['University of Surrey', 'Oxford Brookes', 'Westminster Kingsway College']),
      AE: r(AE_SCHOOL, 'Application to hospitality schools.', 'Bachelor\'s in hospitality management.', 'about 3–4 years', 'Graduate programmes with hotel groups.', ['Emirates Academy of Hospitality Management', 'Les Roches (Gulf campuses)']),
    },
  },
  sport: {
    label: 'Sport & fitness',
    why: {
      school: 'Playing sport seriously and studying PE or biology both help.',
      entry: 'Coaching certificates and fitness qualifications are short and practical.',
      study: 'You learn training science, coaching and safety.',
      qualify: 'Certification by a sports or fitness body.',
      grow: 'Head coach, performance director, own gym or academy.',
    },
    grow: 'Head coach, performance director, sports scientist, own academy.',
    otherWays: ['Start coaching younger players now', 'Sports science degree', 'Volunteer at clubs and events'],
    thingsToKnow: ['Evenings and weekends are normal', 'Elite jobs are rare', 'Qualifications are quick, experience takes time'],
    skills: { school: ['Teamwork', 'Resilience'], study: ['Communication', 'Planning'], qualify: ['Leadership'], grow: ['Leadership', 'Persuasion'] },
    countries: {
      IN: r(`${IN_SCHOOL} Any stream; Physical Education is useful.`, 'Sports quota, NIS Patiala or LNIPE entrance.', 'B.P.Ed, B.Sc Sports Science or coaching diploma.', 'about 1–4 years', 'NIS / federation coaching certifications.', ['NIS Patiala', 'LNIPE Gwalior', 'Symbiosis School of Sports Sciences']),
      US: r(US_SCHOOL, 'College application or direct certification.', 'Kinesiology / exercise science degree or certifications.', 'about 0.5–4 years', 'NASM / ACE / sport governing-body coaching licences.', ['State universities', 'community colleges']),
      GB: r(GB_SCHOOL, 'UCAS, college or apprenticeship.', 'Sport science degree, BTEC or apprenticeship.', 'about 1–3 years', 'National governing body coaching badges, REPs-recognised fitness qualifications.', ['Loughborough University', 'University of Bath', 'local colleges']),
      AE: r(AE_SCHOOL, 'College or direct certification.', 'Sports science degree or certifications.', 'about 0.5–4 years', 'REPs UAE registration for fitness professionals.', ['Higher Colleges of Technology', 'Canadian University Dubai']),
    },
  },
  trades: {
    label: 'Skilled trades',
    why: {
      school: 'Maths for measuring and physics for how things work help a lot.',
      entry: 'Apprenticeships and trade institutes are the usual entry.',
      study: 'You learn mostly on the job, with classroom days.',
      qualify: 'Trade certificates and licences show you work safely.',
      grow: 'Master tradesperson, supervisor or your own business.',
    },
    grow: 'Supervisor, inspector, specialist (EV, solar, heat pumps), own business.',
    otherWays: ['Start as a helper or labourer', 'Short skill courses (e.g. Skill India)', 'Switch from another trade'],
    thingsToKnow: ['You can earn while you learn', 'Physical work', 'Green skills (solar, EVs) are in demand'],
    skills: { school: ['Hands-on skill', 'Numeracy'], study: ['Technical skill', 'Attention to detail'], qualify: ['Problem solving'], grow: ['Leadership', 'Organisation'] },
    countries: {
      IN: r('After Class 8 or 10, you can join an ITI; a Class 10 pass is common.', 'ITI admissions (state merit lists).', 'ITI trade certificate (NCVT/SCVT), then apprenticeship.', 'about 1–2 years', 'National Apprenticeship Certificate; licences for electrical work.', ['Government ITIs', 'Skill India centres']),
      US: r(US_SCHOOL, 'Apply for a registered apprenticeship or trade school.', 'Apprenticeship with classroom hours.', 'about 3–5 years', 'Journeyman licence (exam) in your state.', ['Union apprenticeship programmes', 'community colleges']),
      GB: r(GB_SCHOOL, 'Apply for an apprenticeship or college course.', 'Level 2/3 apprenticeship or T-level.', 'about 2–4 years', 'NVQ Level 3 plus trade cards (e.g. ECS for electricians).', ['local FE colleges', 'employer apprenticeships']),
      AE: r(AE_SCHOOL, 'Technical institutes or employer training.', 'Vocational diploma.', 'about 1–3 years', 'Trade licences from local authorities.', ['Higher Colleges of Technology', 'Abu Dhabi Vocational Education and Training Institute']),
    },
  },
  social: {
    label: 'Social & community',
    why: {
      school: 'Any subjects — empathy and communication are the real foundations.',
      entry: 'Courses value volunteering and life experience.',
      study: 'You learn about society, rights and how to support people.',
      qualify: 'Some roles (like social work) need registration.',
      grow: 'Team lead, manager, specialist or policy roles.',
    },
    grow: 'Senior practitioner, team manager, NGO director, policy adviser.',
    otherWays: ['Volunteering and support worker roles', 'Youth work qualifications', 'Community leadership'],
    thingsToKnow: ['Emotionally demanding', 'Pay is often modest', 'Deeply meaningful work'],
    skills: { school: ['Empathy', 'Communication'], study: ['Research', 'Teamwork'], qualify: ['Resilience'], grow: ['Leadership', 'Organisation'] },
    countries: {
      IN: r(`${IN_SCHOOL} Any stream.`, 'CUET-UG or university exams; TISS for postgrad.', 'BSW, BA Sociology or Psychology.', 'about 3 years', 'MSW (TISS, Delhi School of Social Work).', ['TISS Mumbai (postgrad)', 'Delhi School of Social Work', 'Madras School of Social Work']),
      US: r(US_SCHOOL, 'College application.', 'Bachelor\'s in social work (BSW).', 'about 4 years', 'MSW and state licence for clinical roles.', ['State universities', 'University of Michigan', 'Columbia School of Social Work']),
      GB: r(GB_SCHOOL, 'UCAS application.', 'Social work degree or apprenticeship.', 'about 3 years', 'Register with Social Work England (or nation equivalent).', ['University of Birmingham', 'University of Kent', 'Frontline programme']),
      AE: r(AE_SCHOOL, 'University application.', 'Bachelor\'s in social work or sociology.', 'about 4 years', 'Licences through the Community Development Authority or MOCD for some roles.', ['UAE University', 'University of Sharjah', 'Zayed University']),
    },
  },
}

export type StageId = 'school' | 'entry' | 'study' | 'qualify' | 'grow'

export type Stage = {
  id: StageId
  title: string
  when: string
  what: string
  why: string
  skills: string[]
  start: string
}

export const STAGE_ORDER: StageId[] = ['school', 'entry', 'study', 'qualify', 'grow']

export const STAGE_LABEL: Record<StageId, string> = {
  school: 'At school',
  entry: 'Getting in',
  study: 'Study & training',
  qualify: 'Qualifying',
  grow: 'Growing',
}

/** The "you are here" choices. */
export const HERE_OPTIONS: { id: StageId; label: string }[] = [
  { id: 'school', label: 'In middle or high school' },
  { id: 'entry', label: 'Finishing school / applying' },
  { id: 'study', label: 'At university or in training' },
  { id: 'qualify', label: 'Qualifying / first job' },
  { id: 'grow', label: 'Working already' },
]

export function buildRoadmap(career: Career, country: CountryCode): { stages: Stage[]; route: Route; places: string[] } {
  const route = ROUTES[career.route]
  const c = route.countries[country]
  const stages: Stage[] = [
    {
      id: 'school', title: 'Build your base at school', when: 'Now – end of school',
      what: `${c.school} Useful subjects for ${career.name.toLowerCase()}: ${career.subjects.slice(0, 4).join(', ')}.`,
      why: route.why.school, skills: route.skills.school,
      start: career.build[0] ? `Start with: ${career.build[0].toLowerCase()}.` : 'Explore the subject you enjoy most.',
    },
    {
      id: 'entry', title: 'Get in', when: 'Final year of school',
      what: c.entry, why: route.why.entry, skills: ['Organisation', 'Resilience'],
      start: 'Look up the exam dates and syllabus for your country, and note them in a goal.',
    },
    {
      id: 'study', title: 'Study and train', when: c.studyTime,
      what: `${c.study} Options for this career include: ${career.degrees.slice(0, 2).join('; ')}.`,
      why: route.why.study, skills: route.skills.study,
      start: 'Shortlist three places to study and compare what they teach (not just rankings).',
    },
    {
      id: 'qualify', title: 'Qualify and land your first role', when: 'Usually 0–3 years after study',
      what: c.qualify, why: route.why.qualify, skills: route.skills.qualify,
      start: 'Look for internships, shadowing or volunteering that give a real taste of the work.',
    },
    {
      id: 'grow', title: 'Grow and specialise', when: 'Lifelong',
      what: `${route.grow} Common specialisations: ${career.specialisations.slice(0, 4).join(', ')}.`,
      why: route.why.grow, skills: route.skills.grow,
      start: 'Find someone a few steps ahead and ask what they wish they had known.',
    },
  ]
  return { stages, route, places: c.places }
}

/** Quick actions for "What can I do right now?", per category. */
export const RIGHT_NOW: Record<string, { today: string; week: string; month: string }> = {
  law: { today: 'Read one news story about a court case and write down both sides in two lines each.', week: 'Join or start a debate in class, club or with family on a fair-or-unfair question.', month: 'Watch a real court hearing online (many courts stream) or visit a local court with an adult.' },
  psychology: { today: 'Notice one moment today when someone\'s mood changed — what might have caused it?', week: 'Read a short article about a famous psychology experiment and what it found.', month: 'Run a tiny, kind survey with friends on sleep or screen time and look for patterns.' },
  technology: { today: 'Try a free 20-minute coding lesson (Scratch, Python or JavaScript).', week: 'Build something tiny: a quiz, a calculator or a webpage about you.', month: 'Finish one small project and show it to someone for feedback.' },
  data: { today: 'Find a chart in the news and ask: what is it really showing, and what is missing?', week: 'Track something for 7 days (sleep, steps, mood) in a spreadsheet.', month: 'Turn your week of data into a chart and write three things you learned.' },
  science: { today: 'Write down one "why?" question about something you saw today.', week: 'Do a simple home experiment and record what happened.', month: 'Enter a science fair, olympiad or online citizen-science project.' },
  engineering: { today: 'Take apart (with permission) something broken and see how it works.', week: 'Build a bridge from paper or sticks and test how much weight it holds.', month: 'Join a robotics, maker or design-and-technology club.' },
  healthcare: { today: 'Learn one first-aid skill (e.g. the recovery position) from a reliable source.', week: 'Read how the heart or lungs work and explain it to someone.', month: 'Do a certified first-aid course or volunteer at a health awareness event.' },
  design: { today: 'Redesign one everyday object or poster in a quick sketch.', week: 'Start a sketchbook or design account and add one piece a day.', month: 'Make a small portfolio of 5 pieces you\'re proud of.' },
  performing: { today: 'Spend 20 minutes practising your instrument, lines, moves or filming.', week: 'Perform or share something short with friends or family.', month: 'Join a school production, band, dance group or film a short video.' },
  media: { today: 'Write a 100-word news story about something that happened at school.', week: 'Interview a family member about their job and write it up.', month: 'Start a class newsletter, blog or podcast episode.' },
  business: { today: 'Spot one problem people around you complain about — could it be a business?', week: 'Sell something small (baked goods, crafts) and track costs and profit.', month: 'Make a one-page plan for a tiny business or school event.' },
  finance: { today: 'Write down everything you spend money on today.', week: 'Make a simple weekly budget and stick to it.', month: 'Learn how interest works and calculate what saving a little each week could grow to.' },
  policy: { today: 'Read about one local issue and list who it affects.', week: 'Join Model UN, student council or a debate.', month: 'Write a short letter or proposal to your school about something you\'d improve.' },
  environment: { today: 'Spend 10 minutes outdoors noting every species you can spot.', week: 'Do a waste audit at home: what gets thrown away most?', month: 'Join a clean-up, tree-planting or school green club.' },
  education: { today: 'Explain something you learned today to someone younger.', week: 'Help a classmate or sibling with homework for 30 minutes.', month: 'Volunteer as a tutor, reading buddy or camp helper.' },
  travel: { today: 'Learn how a plane flies or how a pro athlete trains — one video.', week: 'Plan an imaginary trip: route, budget and schedule.', month: 'Try a new sport, flight simulator or a hospitality volunteering shift.' },
}
