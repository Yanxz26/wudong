import { create } from 'zustand';

interface FilterState {
  city: string;
  district: string;
  village: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  minPrice?: number;
  maxPrice?: number;
  keyword: string;
  sort: string;
  viewMode: 'list' | 'map';
  setFilter: (key: string, value: any) => void;
  resetFilters: () => void;
}

const defaultFilters = {
  city: '',
  district: '',
  village: '',
  checkIn: '',
  checkOut: '',
  guests: 2,
  minPrice: undefined,
  maxPrice: undefined,
  keyword: '',
  sort: 'default',
  viewMode: 'list' as const,
};

export const useFilterStore = create<FilterState>((set) => ({
  ...defaultFilters,
  setFilter: (key, value) => set({ [key]: value }),
  resetFilters: () => set(defaultFilters),
}));
