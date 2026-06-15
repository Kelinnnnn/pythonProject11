import { create } from 'zustand';
import type { AgentTask, KPIData } from '@/types';
import { mockAgentTasks, mockKPIData } from '@/mock/data';

interface AgentState {
  tasks: AgentTask[];
  selectedTask: AgentTask | null;
  kpiData: KPIData;
  isLoading: boolean;
  
  // Actions
  setTasks: (tasks: AgentTask[]) => void;
  setSelectedTask: (task: AgentTask | null) => void;
  addTask: (task: AgentTask) => void;
  updateTask: (taskId: string, updates: Partial<AgentTask>) => void;
  setKPIData: (kpiData: KPIData) => void;
  setLoading: (loading: boolean) => void;
}

export const useAgentStore = create<AgentState>((set) => ({
  tasks: mockAgentTasks,
  selectedTask: null,
  kpiData: mockKPIData,
  isLoading: false,

  setTasks: (tasks) => set({ tasks }),

  setSelectedTask: (task) => set({ selectedTask: task }),

  addTask: (task) =>
    set((state) => ({
      tasks: [task, ...state.tasks],
    })),

  updateTask: (taskId, updates) =>
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId ? { ...t, ...updates } : t
      ),
    })),

  setKPIData: (kpiData) => set({ kpiData }),

  setLoading: (loading) => set({ isLoading: loading }),
}));