import {
  Accessibility, Activity, BedDouble, Brain, BrainCircuit, Bug, Building2, CalendarCheck, ChartLine, ChartNetwork, Clapperboard, Code2, Compass, Construction, DraftingCompass, Droplets, Eye, Film, FlaskConical, Gavel, Globe2, GraduationCap, Handshake, Lamp, Landmark, Leaf, Lightbulb, Medal, Megaphone, Microscope, Mountain, MousePointerClick, Music, Network, Newspaper, Palette, PawPrint, PenLine, PenTool, Pill, Plane, PlugZap, Presentation, Puzzle, ReceiptText, Rocket, Scale, ScrollText, ShieldPlus, Siren, Smartphone, Sprout, Stethoscope, Theater, TrendingUp, Trophy, Wallet, Wind, Sparkles, type LucideIcon,
} from 'lucide-react'

/** Named icons used by data files (categories, missions). Explicit imports keep the bundle small. */
const ICONS: Record<string, LucideIcon> = {
  Accessibility, Activity, BedDouble, Brain, BrainCircuit, Bug, Building2, CalendarCheck, ChartLine, ChartNetwork, Clapperboard, Code2, Compass, Construction, DraftingCompass, Droplets, Eye, Film, FlaskConical, Gavel, Globe2, GraduationCap, Handshake, Lamp, Landmark, Leaf, Lightbulb, Medal, Megaphone, Microscope, Mountain, MousePointerClick, Music, Network, Newspaper, Palette, PawPrint, PenLine, PenTool, Pill, Plane, PlugZap, Presentation, Puzzle, ReceiptText, Rocket, Scale, ScrollText, ShieldPlus, Siren, Smartphone, Sprout, Stethoscope, Theater, TrendingUp, Trophy, Wallet, Wind,
}
export const iconFor = (name: string): LucideIcon => ICONS[name] ?? Sparkles
