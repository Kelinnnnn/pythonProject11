import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { SystemConfig, LogEntry } from '@/types';
import { mockSystemConfig, mockLogs } from '@/mock/data';

interface SystemState {
  config: SystemConfig;
  logs: LogEntry[];
  
  // Actions
  setConfig: (config: Partial<SystemConfig>) => void;
  addLog: (log: LogEntry) => void;
  setLogs: (logs: LogEntry[]) => void;
  clearLogs: () => void;
}

export const useSystemStore = create<SystemState>()(
  persist(
    (set) => ({
      config: mockSystemConfig,
      logs: mockLogs,

      setConfig: (config) =>
        set((state) => ({
          config: { ...state.config, ...config },
        })),

      addLog: (log) =>
        set((state) => ({
          logs: [log, ...state.logs],
        })),

      setLogs: (logs) => set({ logs }),

      clearLogs: () => set({ logs: [] }),
    }),
    {
      name: 'system-config-storage',
    }
  )
);