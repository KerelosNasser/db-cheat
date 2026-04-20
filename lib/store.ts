import { create } from 'zustand';
import docsData from './docs.json';

export interface SubTile {
  id: string;
  title: string;
  introduction: string;
  deep_dive: string;
  interactive_snippet: string;
  expected_output?: string;
  why_it_matters?: string;
  common_mistakes?: string;
  tags: string[];
}

export interface Category {
  id: string;
  title: string;
  sub_tiles: SubTile[];
}

interface DocsState {
  categories: Category[];
  selectedTileId: string | null;
  setSelectedTileId: (id: string | null) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export const useDocsStore = create<DocsState>((set) => ({
  categories: docsData.categories,
  selectedTileId: docsData.categories[0].sub_tiles[0].id,
  setSelectedTileId: (id) => set({ selectedTileId: id }),
  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),
}));
