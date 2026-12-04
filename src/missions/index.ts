import type { Mission } from './types'
import { LAW_MISSIONS, PSYCH_MISSIONS } from './content/law-psych'
import { TECH_MISSIONS, DATA_MISSIONS } from './content/tech-data'
import { SCIENCE_MISSIONS, ENGINEERING_MISSIONS } from './content/sci-eng'
import { HEALTH_MISSIONS, DESIGN_MISSIONS } from './content/health-design'
import { PERFORMING_MISSIONS, MEDIA_MISSIONS } from './content/perform-media'
import { BUSINESS_MISSIONS, FINANCE_MISSIONS } from './content/biz-fin'
import { POLICY_MISSIONS, ENVIRONMENT_MISSIONS } from './content/policy-env'
import { EDUCATION_MISSIONS, TRAVEL_MISSIONS } from './content/edu-travel'

export const MISSIONS: Mission[] = [
  ...LAW_MISSIONS, ...PSYCH_MISSIONS, ...TECH_MISSIONS, ...DATA_MISSIONS, ...SCIENCE_MISSIONS, ...ENGINEERING_MISSIONS,
  ...HEALTH_MISSIONS, ...DESIGN_MISSIONS, ...PERFORMING_MISSIONS, ...MEDIA_MISSIONS, ...BUSINESS_MISSIONS, ...FINANCE_MISSIONS,
  ...POLICY_MISSIONS, ...ENVIRONMENT_MISSIONS, ...EDUCATION_MISSIONS, ...TRAVEL_MISSIONS,
]
export const missionById = (id: string | undefined) => MISSIONS.find((m) => m.id === id)
export const missionsFor = (category: string) => MISSIONS.filter((m) => m.category === category)
/** Missions for a career: its own first, then others in its category. */
export const missionsForCareer = (slug: string, category: string) => {
  const own = MISSIONS.filter((m) => m.career === slug)
  return [...own, ...missionsFor(category).filter((m) => m.career !== slug)]
}
