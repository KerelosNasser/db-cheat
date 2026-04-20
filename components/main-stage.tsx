'use client';

import { useDocsStore } from '@/lib/store';
import { usePGlite } from '@/hooks/use-pglite';
import { useState, useMemo, useEffect } from 'react';
import { Play, RotateCcw, CheckCircle2, AlertCircle, Database, Sparkles, Copy, Check, Terminal, FileCode, Loader2, Lightbulb, ShieldAlert, ArrowRightCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

const renderHighlighted = (text: string) => {
  if (!text) return null;
  // Match backticks, or single/double quotes that are not part of a word (like "don't")
  return text.split(/(`[^`]+`|(?<![a-zA-Z])'[^']+'(?![a-zA-Z])|(?<![a-zA-Z])"[^"]+"(?![a-zA-Z]))/g).map((part, i) => {
    if (!part) return null;
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <span key={i} className="px-1.5 py-0.5 rounded-md bg-blue-500/10 text-blue-300 font-mono text-[0.9em] border border-blue-500/20 shadow-[0_0_10px_rgba(59,130,246,0.1)] mx-0.5 font-bold">
          {part.slice(1, -1)}
        </span>
      );
    }
    if ((part.startsWith("'") && part.endsWith("'")) || (part.startsWith('"') && part.endsWith('"'))) {
      return (
        <span key={i} className="px-1.5 py-0.5 rounded-md bg-postgres-blue/20 text-[#71b7eb] font-mono text-[0.9em] border border-postgres-blue/30 shadow-[0_0_10px_rgba(51,103,145,0.2)] mx-0.5 font-bold">
          {part}
        </span>
      );
    }
    return <span key={i}>{part}</span>;
  });
};

export function MainStage() {
  const { categories, selectedTileId } = useDocsStore();
  const db = usePGlite();
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [copied, setCopied] = useState(false);

  const selectedTile = useMemo(() => {
    for (const cat of categories) {
      const tile = cat.sub_tiles.find((t) => t.id === selectedTileId);
      if (tile) return tile;
    }
    return null;
  }, [categories, selectedTileId]);

  useEffect(() => {
    setResult(null);
    setError(null);
    setIsRunning(false);
    setCopied(false);
  }, [selectedTileId]);

  const runCode = async () => {
    if (!db || !selectedTile) return;
    setIsRunning(true);
    setError(null);
    setResult(null);
    
    await new Promise(resolve => setTimeout(resolve, 600));

    try {
      const results = await db.exec(selectedTile.interactive_snippet);
      const lastResult = Array.isArray(results) ? results[results.length - 1] : results;
      setResult(lastResult);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsRunning(false);
    }
  };

  const copyToClipboard = () => {
    if (!selectedTile) return;
    navigator.clipboard.writeText(selectedTile.interactive_snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const resetDb = async () => {
    window.location.reload();
  };

  if (!selectedTile) return null;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      key={selectedTile.id}
      className="flex-1 overflow-y-auto rounded-3xl bg-white/[0.02] border border-white/5 shadow-2xl relative flex flex-col"
    >
      <div className="p-8 lg:p-12 max-w-5xl mx-auto w-full space-y-12">
        {/* Header Section */}
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {selectedTile.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 text-[10px] font-bold rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase tracking-widest"
              >
                {tag}
              </span>
            ))}
          </div>
          <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-[1.1]">
            {selectedTile.title}
          </h1>
          <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-500/10 to-transparent border-l-4 border-blue-500/50 shadow-inner">
            <p className="text-xl text-blue-50 leading-relaxed font-medium">
              {renderHighlighted(selectedTile.introduction)}
            </p>
          </div>
        </div>

        {/* Playground Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 border border-blue-500/20">
                <Terminal className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-white">Interactive Editor</h2>
            </div>
            <div className="flex gap-3">
              <Button 
                variant="ghost" 
                onClick={resetDb} 
                className="rounded-xl border border-white/5 hover:bg-white/5 text-white/40 hover:text-white h-10 transition-all"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset
              </Button>
              <Button 
                onClick={runCode} 
                disabled={isRunning}
                className="rounded-xl bg-blue-600 text-white hover:bg-blue-500 px-6 h-10 font-bold shadow-lg shadow-blue-600/20 active:scale-95 disabled:opacity-50 transition-all"
              >
                {isRunning ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Play className="w-4 h-4 mr-2 fill-current" />
                )}
                Run SQL
              </Button>
            </div>
          </div>
          
          <div className="rounded-2xl overflow-hidden border border-white/5 bg-[#1e1e1e] shadow-xl relative group">
            {/* Minimal Editor Header */}
            <div className="bg-[#252526] px-5 py-3 flex items-center justify-between border-b border-white/5">
              <div className="flex items-center gap-2">
                <FileCode className="w-4 h-4 text-blue-400" />
                <span className="text-xs font-semibold text-white/50 tracking-wide">playground.sql</span>
              </div>
              <button 
                onClick={copyToClipboard}
                className="text-white/30 hover:text-white transition-colors p-1"
              >
                {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            <div className="text-sm">
              <SyntaxHighlighter
                language="sql"
                style={vscDarkPlus}
                customStyle={{
                  margin: 0,
                  padding: '1.5rem',
                  fontSize: '14px',
                  backgroundColor: '#1e1e1e',
                  lineHeight: '1.7',
                }}
                showLineNumbers={true}
                lineNumberStyle={{ color: '#858585', paddingRight: '1.5rem', minWidth: '3rem', textAlign: 'right' }}
              >
                {selectedTile.interactive_snippet}
              </SyntaxHighlighter>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="p-5 rounded-xl bg-red-500/10 border border-red-500/20 flex gap-4 text-red-400"
              >
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-xs uppercase tracking-widest opacity-60">Execution Error</p>
                  <p className="text-sm font-mono leading-relaxed">{error}</p>
                </div>
              </motion.div>
            )}

            {result && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <div className="flex items-center gap-2 px-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-lg shadow-green-500/50" />
                  <span className="text-xs font-bold text-green-500 uppercase tracking-widest">Query complete • {result.rows.length} rows</span>
                </div>
                <div className="border border-white/5 rounded-2xl overflow-hidden bg-white/[0.02] shadow-inner">
                  <div className="overflow-x-auto overflow-y-auto max-h-[400px] custom-scrollbar">
                    <table className="w-full text-sm text-left">
                      <thead className="sticky top-0 bg-black/80 backdrop-blur-md text-white/40 font-bold text-[10px] uppercase tracking-widest border-b border-white/10 z-20">
                        <tr>
                          {result.fields?.map((f: any) => (
                            <th key={f.name} className="px-6 py-4">{f.name}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {result.rows?.map((row: any, i: number) => (
                          <motion.tr 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: i * 0.02 }}
                            key={i} 
                            className="hover:bg-white/5 transition-colors"
                          >
                            {result.fields?.map((f: any) => (
                              <td key={f.name} className="px-6 py-4 font-mono text-white/80 whitespace-nowrap">
                                {row[f.name] !== null ? String(row[f.name]) : <span className="text-white/20 italic">NULL</span>}
                              </td>
                            ))}
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        {/* Deep Dive Section */}
        {selectedTile.deep_dive && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-8 lg:p-10 rounded-[2rem] border border-white/5 relative overflow-hidden shadow-2xl"          >
            <div className="relative z-10 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10">
                  <Database className="w-5 h-5 text-purple-400" />
                </div>
                <h3 className="font-bold text-xl text-white tracking-tight">Deep Dive</h3>
              </div>
              <p className="text-base lg:text-lg text-white/90 leading-relaxed font-medium">
                {renderHighlighted(selectedTile.deep_dive)}
              </p>
            </div>
          </motion.div>
        )}

        {/* Insight Section */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="grid gap-6 grid-cols-1"
        >
          {/* Expected Output */}
          {selectedTile.expected_output && (
            <div className="p-6 rounded-[1.5rem] bg-gradient-to-br from-green-500/5 via-transparent to-transparent border border-white/5 relative overflow-hidden">
              <div className="relative z-10 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center border border-white/10">
                    <ArrowRightCircle className="w-4 h-4 text-green-400" />
                  </div>
                  <h3 className="font-bold text-base text-white tracking-tight">Expected Output</h3>
                </div>
              <p className="text-base lg:text-lg text-white/90 leading-relaxed font-medium pl-11">
                  {renderHighlighted(selectedTile.expected_output)}
                </p>
              </div>
            </div>
          )}

          {/* Why it Matters */}
          {selectedTile.why_it_matters && (
            <div className="p-6 rounded-[1.5rem] bg-gradient-to-br from-blue-500/5 via-transparent to-transparent border border-white/5 relative overflow-hidden">
              <div className="relative z-10 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center border border-white/10">
                    <Lightbulb className="w-4 h-4 text-blue-400" />
                  </div>
                  <h3 className="font-bold text-base text-white tracking-tight">Why it Matters</h3>
                </div>
              <p className="text-base lg:text-lg text-white/90 leading-relaxed font-medium">
                  {selectedTile.why_it_matters}
                </p>
              </div>
            </div>
          )}

          {/* Common Mistakes */}
          {selectedTile.common_mistakes && (
            <div className="p-6 rounded-[1.5rem] bg-gradient-to-br from-red-500/5 via-transparent to-transparent border border-white/5 relative overflow-hidden">
              <div className="relative z-10 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center border border-white/10">
                    <ShieldAlert className="w-4 h-4 text-red-400" />
                  </div>
                  <h3 className="font-bold text-base text-white tracking-tight">Common Mistakes</h3>
                </div>
                <p className="text-base lg:text-lg text-white/90 leading-relaxed font-medium pl-11">
                  {renderHighlighted(selectedTile.common_mistakes)}
                </p>
              </div>
            </div>
          )}

          {/* Fallback old student insight if the others are missing */}
          {!selectedTile.expected_output && !selectedTile.why_it_matters && !selectedTile.common_mistakes && (
            <div className="p-6 rounded-[1.5rem] bg-gradient-to-br from-purple-500/5 via-transparent to-transparent border border-white/5 relative overflow-hidden">
              <div className="relative z-10 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center border border-white/10">
                    <Sparkles className="w-4 h-4 text-purple-400" />
                  </div>
                  <h3 className="font-bold text-base text-white tracking-tight">Student Insight</h3>
                </div>
                <p className="text-sm text-white/60 leading-relaxed font-medium italic border-l-2 border-purple-500/30 pl-6 ml-5">
                  "The code blocks here aren't just text. We are running a real PostgreSQL engine inside your browser using WASM. It's a 'mini-server' living inside your tab."
                </p>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
