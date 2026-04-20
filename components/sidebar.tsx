'use client';

import { useDocsStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { ChevronRight, Layers, Box, Terminal, Database, Sparkles, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function Sidebar() {
  const { categories, selectedTileId, setSelectedTileId } = useDocsStore();
  const [isCollapsed, setIsCollapsed] = React.useState(false);
  const [expanded, setExpanded] = React.useState<Record<string, boolean>>(
    categories.reduce((acc, cat) => ({ ...acc, [cat.id]: true }), {})
  );

  const toggleCategory = (id: string) => {
    if (isCollapsed) {
      setIsCollapsed(false);
      return;
    }
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getCategoryIcon = (id: string) => {
    switch(id) {
      case 'postgres-basics': return <Database className="w-4 h-4" />;
      case 'drizzle-orm': return <Box className="w-4 h-4" />;
      case 'drift-flutter': return <Layers className="w-4 h-4" />;
      default: return <Sparkles className="w-4 h-4" />;
    }
  };

  return (
    <motion.div 
      initial={false}
      animate={{ width: isCollapsed ? 64 : 260 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="h-full shrink-0 flex flex-col relative group/sidebar"
    >
      {/* Collapse Toggle Button */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-4 top-10 w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 z-50 backdrop-blur-md transition-all opacity-0 group-hover/sidebar:opacity-100 shadow-xl"
      >
        {isCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
      </button>

      <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar overflow-x-hidden">
        {categories.map((category) => (
          <div key={category.id} className="space-y-1">
            <button
              onClick={() => toggleCategory(category.id)}
              className={cn(
                "flex items-center gap-3 w-full text-left py-2 px-3 rounded-xl hover:bg-white/5 transition-all duration-200 group",
                isCollapsed && "justify-center px-0"
              )}
            >
              <div className={cn(
                "p-2 rounded-lg bg-white/5 border border-white/5 group-hover:border-white/10 transition-all shrink-0",
                expanded[category.id] && !isCollapsed && "bg-blue-500/10 border-blue-500/20 text-blue-400"
              )}>
                {getCategoryIcon(category.id)}
              </div>
              {!isCollapsed && (
                <>
                  <span className="font-semibold text-sm text-white/80 group-hover:text-white flex-1 truncate">
                    {category.title}
                  </span>
                  <ChevronRight
                    className={cn(
                      'w-4 h-4 text-white/20 transition-transform duration-300',
                      expanded[category.id] && 'rotate-90 text-white/50'
                    )}
                  />
                </>
              )}
            </button>
            
            <AnimatePresence initial={false}>
              {expanded[category.id] && !isCollapsed && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden ml-4 pl-6 border-l border-white/5 space-y-1"
                >
                  {category.sub_tiles.map((tile) => {
                    const isSelected = selectedTileId === tile.id;
                    return (
                      <button
                        key={tile.id}
                        onClick={() => setSelectedTileId(tile.id)}
                        className={cn(
                          'w-full text-left text-sm py-2.5 px-4 rounded-xl transition-all relative group',
                          isSelected
                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                            : 'text-white/40 hover:text-white/70'
                        )}
                      >
                        {isSelected && (
                          <motion.div
                            layoutId="active-indicator"
                            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-6 w-1 h-4 bg-blue-500 rounded-full"
                          />
                        )}
                        <span className="relative z-10 truncate block">{tile.title}</span>
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
      
      {!isCollapsed && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3 shrink-0"
        >
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">Engine Online</span>
          </div>
          <p className="text-[11px] text-white/60 leading-relaxed">
            Local Postgres instance synced.
          </p>
        </motion.div>
      )}
    </motion.div>
  );
}
