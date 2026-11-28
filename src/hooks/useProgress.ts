import { useEffect, useState } from 'react'
import { DEFAULT_PROGRESS, type Progress } from '../types'

const STORAGE_KEY = 'humanize-progress-v1'

function readProgress(): Progress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_PROGRESS
    const parsed = JSON.parse(raw) as Partial<Progress>
    return {
      completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
      lastLevel: typeof parsed.lastLevel === 'string' ? parsed.lastLevel : null,
      bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {},
    }
  } catch {
    return DEFAULT_PROGRESS
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<Progress>(readProgress)
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)) } catch { /* Keep the session playable when storage is unavailable. */ }
  }, [progress])
  return { progress, setProgress }
}
