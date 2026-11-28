import { useEffect, useState } from 'react'
import { DEFAULT_PROGRESS, type Progress } from '../types'

const STORAGE_KEY = 'humanize-save-v2'

function readProgress(): Progress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      const old = localStorage.getItem('humanize-progress-v1')
      if (!old) return DEFAULT_PROGRESS
      const parsed = JSON.parse(old) as { completedLevels?: string[]; bestScores?: Record<string, number> }
      const completed = Array.isArray(parsed.completedLevels) ? parsed.completedLevels : []
      return {
        ...DEFAULT_PROGRESS,
        completedLevels: completed,
        levelStars: Object.fromEntries(completed.map((id) => [id, 1])),
        bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {},
      }
    }
    const parsed = JSON.parse(raw) as Partial<Progress>
    return {
      completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
      levelStars: parsed.levelStars && typeof parsed.levelStars === 'object' ? parsed.levelStars : {},
      lastLevel: typeof parsed.lastLevel === 'string' ? parsed.lastLevel : null,
      unlockedCosmetics: Array.isArray(parsed.unlockedCosmetics) ? parsed.unlockedCosmetics : ['first-glow'],
      bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {},
    }
  } catch {
    return DEFAULT_PROGRESS
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<Progress>(readProgress)
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)) } catch { /* Keep the current play session available if storage is blocked. */ }
  }, [progress])
  return { progress, setProgress }
}
