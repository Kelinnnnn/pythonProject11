import { create } from 'zustand';
import type { FAQItem, SearchResult } from '@/types';
import { mockFAQList } from '@/mock/data';

interface RAGState {
  faqList: FAQItem[];
  searchResults: SearchResult[];
  isLoading: boolean;
  isVectorizing: boolean;
  
  // Actions
  setFAQList: (faqList: FAQItem[]) => void;
  addFAQ: (faq: FAQItem) => void;
  updateFAQ: (faqId: string, updates: Partial<FAQItem>) => void;
  deleteFAQ: (faqId: string) => void;
  setSearchResults: (results: SearchResult[]) => void;
  setLoading: (loading: boolean) => void;
  setVectorizing: (vectorizing: boolean) => void;
}

export const useRAGStore = create<RAGState>((set) => ({
  faqList: mockFAQList,
  searchResults: [],
  isLoading: false,
  isVectorizing: false,

  setFAQList: (faqList) => set({ faqList }),

  addFAQ: (faq) =>
    set((state) => ({
      faqList: [faq, ...state.faqList],
    })),

  updateFAQ: (faqId, updates) =>
    set((state) => ({
      faqList: state.faqList.map((f) =>
        f.id === faqId ? { ...f, ...updates, updatedAt: Date.now() } : f
      ),
    })),

  deleteFAQ: (faqId) =>
    set((state) => ({
      faqList: state.faqList.filter((f) => f.id !== faqId),
    })),

  setSearchResults: (results) => set({ searchResults: results }),

  setLoading: (loading) => set({ isLoading: loading }),

  setVectorizing: (vectorizing) => set({ isVectorizing: vectorizing }),
}));