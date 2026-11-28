export type Mode = 'home' | 'relax' | 'adventure' | 'collection' | 'settings'
export type RelaxScene = 'bloom' | 'orbit' | 'tide'
export interface Progress {
  completedLevels: string[]
  levelStars: Record<string, number>
  lastLevel: string | null
  unlockedCosmetics: string[]
  bestScores: Record<string, number>
}
export const DEFAULT_PROGRESS: Progress = {
  completedLevels: [],
  levelStars: {},
  lastLevel: null,
  unlockedCosmetics: ['first-glow'],
  bestScores: {},
}
