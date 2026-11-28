export type Mode = 'home' | 'relax' | 'adventure'
export type RelaxScene = 'bloom' | 'orbit' | 'tide'
export interface Progress { completedLevels: string[]; lastLevel: string | null; bestScores: Record<string, number> }
export const DEFAULT_PROGRESS: Progress = { completedLevels: [], lastLevel: null, bestScores: {} }
