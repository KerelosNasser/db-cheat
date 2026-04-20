'use client';

import * as React from 'react';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { useDocsStore } from '@/lib/store';
import { Search } from 'lucide-react';
import Fuse from 'fuse.js';

export function SearchCommand() {
  const [open, setOpen] = React.useState(false);
  const { categories, setSelectedTileId } = useDocsStore();

  const allTiles = React.useMemo(() => {
    return categories.flatMap((c) => c.sub_tiles);
  }, [categories]);

  const fuse = React.useMemo(() => {
    return new Fuse(allTiles, {
      keys: ['title', 'tags', 'introduction', 'deep_dive'],
      threshold: 0.3,
    });
  }, [allTiles]);

  const [results, setResults] = React.useState(allTiles);

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="group flex items-center justify-between w-full max-w-sm gap-3 px-5 py-3 text-sm text-white/70 border border-white/10 rounded-2xl hover:bg-white/10 hover:text-white hover:border-white/30 transition-all duration-300 shadow-[0_0_20px_rgba(255,255,255,0.05)] hover:shadow-[0_0_40px_rgba(255,255,255,0.15)] bg-white/5 backdrop-blur-md"
      >
        <div className="flex items-center gap-3">
          <Search className="w-4 h-4 text-blue-400 group-hover:scale-110 transition-transform duration-300" />
          <span className="font-semibold tracking-wide">Search knowledge base...</span>
        </div>
        <kbd className="pointer-events-none inline-flex h-6 select-none items-center gap-1 rounded-md bg-black/50 px-2 font-mono text-[11px] font-bold text-white/80 border border-white/20 group-hover:border-white/30 group-hover:text-white transition-colors shadow-inner">
          <span className="text-xs">⌘</span>K
        </kbd>
      </button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput
          placeholder="Type to search knowledge base..."
          onValueChange={(v) => {
            if (!v) setResults(allTiles);
            else setResults(fuse.search(v).map((r) => r.item));
          }}
        />
        <CommandList>
          <CommandEmpty>No results found in indexing.</CommandEmpty>
          <CommandGroup heading="Knowledge Graph">
            {results.map((tile) => (
              <CommandItem
                key={tile.id}
                onSelect={() => {
                  setSelectedTileId(tile.id);
                  setOpen(false);
                }}
                className="cursor-pointer"
              >
                {tile.title}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
