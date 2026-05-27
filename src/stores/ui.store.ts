import { create } from 'zustand'
import { UIMode, Checkin } from '@/types'

function calculateUIMode(checkin: Checkin | null, hour: number): UIMode {
  if (hour >= 22 || hour < 6) return 'night'
  if (!checkin) return 'default'
  if (checkin.stress >= 8) return 'calm'
  if (checkin.energy <= 3) return 'rest'
  if (checkin.focus >= 8) return 'flow'
  return 'default'
}

interface UIStore {
  mode: UIMode
  sidebarCollapsed: boolean
  activeCheckin: Checkin | null
  setMode: (mode: UIMode) => void
  setSidebarCollapsed: (v: boolean) => void
  setActiveCheckin: (checkin: Checkin | null) => void
  syncModeFromCheckin: (checkin: Checkin | null) => void
}

export const useUIStore = create<UIStore>((set) => ({
  mode: 'default',
  sidebarCollapsed: false,
  activeCheckin: null,

  setMode: (mode) => set({ mode }),
  setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),
  setActiveCheckin: (checkin) => set({ activeCheckin: checkin }),

  syncModeFromCheckin: (checkin) => {
    const hour = new Date().getHours()
    const mode = calculateUIMode(checkin, hour)
    set({ mode, activeCheckin: checkin })
  },
}))
