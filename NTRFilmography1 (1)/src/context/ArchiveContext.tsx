import {createContext, useCallback, useContext, useEffect, useState, type ReactNode} from 'react';
import type {ArchiveData, Award, Biography, Movie, UpcomingProject} from '../types/archive.ts';

interface ArchiveContextValue {
  movies: Movie[];
  biography: Biography | null;
  awards: Award[];
  upcoming: UpcomingProject[];
  loading: boolean;
  error: string | null;
  adminToken: string | null;
  setAdminToken: (token: string | null) => void;
  refreshArchive: () => Promise<void>;
}

const ArchiveContext = createContext<ArchiveContextValue | null>(null);

export function ArchiveProvider({children}: {children: ReactNode}) {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [biography, setBiography] = useState<Biography | null>(null);
  const [awards, setAwards] = useState<Award[]>([]);
  const [upcoming, setUpcoming] = useState<UpcomingProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const refreshArchive = useCallback(async () => {
    try {
      setError(null);
      const response = await fetch('/api/archive');
      if (!response.ok) {
        throw new Error('Failed to load archive data');
      }
      const data = (await response.json()) as Partial<ArchiveData>;
      setMovies(Array.isArray(data.movies) ? data.movies : []);
      setBiography(data.biography ?? null);
      setAwards(Array.isArray(data.awards) ? data.awards : []);
      setUpcoming(Array.isArray(data.upcoming) ? data.upcoming : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch archive');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshArchive();
  }, [refreshArchive]);

  return (
    <ArchiveContext.Provider
      value={{
        movies,
        biography,
        awards,
        upcoming,
        loading,
        error,
        adminToken,
        setAdminToken,
        refreshArchive,
      }}
    >
      {children}
    </ArchiveContext.Provider>
  );
}

export function useArchive(): ArchiveContextValue {
  const ctx = useContext(ArchiveContext);
  if (!ctx) {
    throw new Error('useArchive must be used inside ArchiveProvider');
  }
  return ctx;
}
