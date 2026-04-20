'use client';

import { PGlite } from '@electric-sql/pglite';
import { createContext, useContext, useEffect, useState } from 'react';

const PGliteContext = createContext<PGlite | null>(null);

export const PGliteProvider = ({ children }: { children: React.ReactNode }) => {
  const [db, setDb] = useState<PGlite | null>(null);

  useEffect(() => {
    const initDb = async () => {
      const pglite = new PGlite();
      await pglite.waitReady;
      setDb(pglite);
    };
    initDb();
  }, []);

  return (
    <PGliteContext.Provider value={db}>
      {children}
    </PGliteContext.Provider>
  );
};

export const usePGlite = () => {
  const context = useContext(PGliteContext);
  if (context === undefined) {
    throw new Error('usePGlite must be used within a PGliteProvider');
  }
  return context;
};
