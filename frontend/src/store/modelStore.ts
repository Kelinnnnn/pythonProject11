import { create } from 'zustand';
import type { TrainingConfig, TrainingProgress, ModelComparison } from '@/types';
import { mockTrainingProgress } from '@/mock/data';

interface ModelState {
  config: TrainingConfig;
  progress: TrainingProgress;
  comparison: ModelComparison | null;
  isTraining: boolean;
  trainingLogs: string[];
  
  // Actions
  setConfig: (config: Partial<TrainingConfig>) => void;
  setProgress: (progress: Partial<TrainingProgress>) => void;
  setComparison: (comparison: ModelComparison | null) => void;
  setTraining: (training: boolean) => void;
  addLog: (log: string) => void;
  clearLogs: () => void;
}

export const useModelStore = create<ModelState>((set) => ({
  config: {
    baseModel: 'Qwen-1.8B',
    loraRank: 8,
    loraAlpha: 16,
    batchSize: 4,
    epochs: 10,
    learningRate: 0.0002,
  },
  progress: mockTrainingProgress,
  comparison: null,
  isTraining: false,
  trainingLogs: [
    '[INFO] 2024-01-15 10:00:00 - 开始初始化模型...',
    '[INFO] 2024-01-15 10:00:05 - 加载基础模型 Qwen-1.8B',
    '[INFO] 2024-01-15 10:00:15 - 初始化LoRA参数...',
    '[INFO] 2024-01-15 10:00:20 - 开始训练 Epoch 1/10',
    '[INFO] 2024-01-15 10:01:30 - Epoch 1 完成, Loss: 0.542',
    '[INFO] 2024-01-15 10:02:40 - Epoch 2 完成, Loss: 0.321',
    '[INFO] 2024-01-15 10:03:50 - Epoch 3 完成, Loss: 0.125',
  ],

  setConfig: (config) =>
    set((state) => ({
      config: { ...state.config, ...config },
    })),

  setProgress: (progress) =>
    set((state) => ({
      progress: { ...state.progress, ...progress },
    })),

  setComparison: (comparison) => set({ comparison }),

  setTraining: (training) =>
    set((state) => ({
      isTraining: training,
      progress: {
        ...state.progress,
        status: training ? 'training' : 'idle',
      },
    })),

  addLog: (log) =>
    set((state) => ({
      trainingLogs: [...state.trainingLogs, log],
    })),

  clearLogs: () => set({ trainingLogs: [] }),
}));