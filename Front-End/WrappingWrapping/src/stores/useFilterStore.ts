import { create } from 'zustand';

interface FilterStore {
  selectedJobs: string[];
  toggleJob: (job: string) => void;
  isJobSelected: (job: string) => boolean;
  clearAllJobs: () => void;
}

export const useFilterStore = create<FilterStore>((set, get) => ({
  selectedJobs: [],

  toggleJob: (job: string) =>
    set((state) => ({
      selectedJobs: state.selectedJobs.includes(job)
        ? state.selectedJobs.filter((selected) => selected !== job)
        : [...state.selectedJobs, job],
    })),

  isJobSelected: (job: string) => {
    return get().selectedJobs.includes(job);
  },

  clearAllJobs: () => set({ selectedJobs: [] }),
}));
