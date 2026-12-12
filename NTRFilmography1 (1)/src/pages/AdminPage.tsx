import {Edit3, Lock, LogOut, Save, Trash2, Upload} from 'lucide-react';
import {useEffect, useState, type FormEvent} from 'react';
import {useArchive} from '../context/ArchiveContext.tsx';
import type {Biography, Movie} from '../types/archive.ts';

const CATEGORIES = [
  'Early Career',
  'Action',
  'Romance',
  'Drama',
  'Comedy',
  'Blockbusters',
  'Recent Movies',
];

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export function AdminPage() {
  const {movies, biography, awards, upcoming, adminToken, setAdminToken, refreshArchive} =
    useArchive();

  const [needsSetup, setNeedsSetup] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [activeTab, setActiveTab] = useState<'movies' | 'awards' | 'biography' | 'upcoming'>(
    'movies',
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Movie form state
  const [editingMovieId, setEditingMovieId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [releaseYear, setReleaseYear] = useState('2025');
  const [releaseDate, setReleaseDate] = useState('');
  const [director, setDirector] = useState('');
  const [musicDirector, setMusicDirector] = useState('');
  const [productionCompany, setProductionCompany] = useState('');
  const [language, setLanguage] = useState('Telugu');
  const [genresText, setGenresText] = useState('Action, Drama');
  const [castText, setCastText] = useState('Jr. NTR');
  const [characterName, setCharacterName] = useState('');
  const [roleType, setRoleType] = useState('Lead Actor');
  const [movieStatus, setMovieStatus] = useState('Released');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['Recent Movies']);
  const [boxOffice, setBoxOffice] = useState('');
  const [posterUrl, setPosterUrl] = useState('');
  const [trailerUrl, setTrailerUrl] = useState('');
  const [fullMovieUrl, setFullMovieUrl] = useState('');
  const [streamingUrl, setStreamingUrl] = useState('');
  const [description, setDescription] = useState('');
  const [uploadingPoster, setUploadingPoster] = useState(false);

  // Biography form state
  const [bioForm, setBioForm] = useState<Biography | null>(null);

  // Award form state
  const [awardName, setAwardName] = useState('');
  const [awardBody, setAwardBody] = useState('Filmfare');
  const [awardYear, setAwardYear] = useState('2024');
  const [awardMovie, setAwardMovie] = useState('');
  const [awardCategory, setAwardCategory] = useState('');
  const [awardResult, setAwardResult] = useState('Winner');

  // Upcoming form state
  const [upTitle, setUpTitle] = useState('');
  const [upYear, setUpYear] = useState('2027');
  const [upDirector, setUpDirector] = useState('');
  const [upMusic, setUpMusic] = useState('');
  const [upProd, setUpProd] = useState('');
  const [upStatus, setUpStatus] = useState('In Production');
  const [upSynopsis, setUpSynopsis] = useState('');

  useEffect(() => {
    setBioForm(biography);
  }, [biography]);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/status', {
      headers: adminToken ? {Authorization: `Bearer ${adminToken}`} : {},
    })
      .then((res) => res.json())
      .then((data: {needsSetup?: boolean}) => {
        if (active) {
          setNeedsSetup(Boolean(data.needsSetup));
          setAuthReady(true);
        }
      })
      .catch(() => {
        if (active) setAuthReady(true);
      });
    return () => {
      active = false;
    };
  }, [adminToken]);

  const showToast = (msg: string) => {
    setErrorMessage(null);
    setStatusMessage(msg);
  };

  const showErr = (msg: string) => {
    setStatusMessage(null);
    setErrorMessage(msg);
  };

  const handleSetup = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (password.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthBusy(true);
    try {
      const res = await fetch('/api/auth/setup', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({password}),
      });
      const data = (await res.json()) as {token?: string; error?: string};
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Setup failed');
        return;
      }
      setAdminToken(data.token);
      setNeedsSetup(false);
      setPassword('');
      setConfirmPassword('');
    } catch {
      setAuthError('Network error during setup');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({password}),
      });
      const data = (await res.json()) as {token?: string; error?: string};
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Invalid credentials');
        return;
      }
      setAdminToken(data.token);
      setPassword('');
    } catch {
      setAuthError('Network error during sign in');
    } finally {
      setAuthBusy(false);
    }
  };

  const uploadPosterFile = async (file: File): Promise<string> => {
    if (!adminToken) throw new Error('Not authenticated');
    const dataUrl = await fileToDataUrl(file);
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({dataUrl}),
    });
    const data = (await res.json()) as {url?: string; error?: string};
    if (!res.ok || !data.url) {
      throw new Error(data.error || 'Upload failed');
    }
    return data.url;
  };

  const resetMovieForm = () => {
    setEditingMovieId(null);
    setTitle('');
    setReleaseYear('2025');
    setReleaseDate('');
    setDirector('');
    setMusicDirector('');
    setProductionCompany('');
    setLanguage('Telugu');
    setGenresText('Action, Drama');
    setCastText('Jr. NTR');
    setCharacterName('');
    setRoleType('Lead Actor');
    setMovieStatus('Released');
    setSelectedCategories(['Recent Movies']);
    setBoxOffice('');
    setPosterUrl('');
    setTrailerUrl('');
    setFullMovieUrl('');
    setStreamingUrl('');
    setDescription('');
  };

  const loadMovieForEdit = (movie: Movie) => {
    setEditingMovieId(movie.id);
    setTitle(movie.title);
    setReleaseYear(String(movie.releaseYear));
    setReleaseDate(movie.releaseDate);
    setDirector(movie.director);
    setMusicDirector(movie.musicDirector);
    setProductionCompany(movie.productionCompany);
    setLanguage(movie.language);
    setGenresText(movie.genres.join(', '));
    setCastText(movie.cast.join(', '));
    setCharacterName(movie.characterName || '');
    setRoleType(movie.roleType);
    setMovieStatus(movie.status);
    setSelectedCategories(movie.categories);
    setBoxOffice(movie.boxOffice || '');
    setPosterUrl(movie.posterUrl || '');
    setTrailerUrl(movie.trailerUrl || '');
    setFullMovieUrl(movie.fullMovieUrl || '');
    setStreamingUrl(movie.streamingUrl || '');
    setDescription(movie.description);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleSaveMovie = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const payload = {
      title,
      releaseYear: Number(releaseYear),
      releaseDate: releaseDate || releaseYear,
      director,
      musicDirector,
      productionCompany,
      language,
      genres: genresText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      cast: castText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      characterName: characterName || undefined,
      roleType,
      status: movieStatus,
      categories: selectedCategories,
      boxOffice: boxOffice || undefined,
      posterUrl: posterUrl || undefined,
      trailerUrl: trailerUrl || undefined,
      fullMovieUrl: fullMovieUrl || undefined,
      streamingUrl: streamingUrl || undefined,
      description,
    };

    try {
      const res = await fetch(
        editingMovieId ? `/api/admin/movies/${editingMovieId}` : '/api/admin/movies',
        {
          method: editingMovieId ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify(payload),
        },
      );
      const data = (await res.json()) as {error?: string};
      if (!res.ok) {
        showErr(data.error || 'Could not save movie');
        return;
      }
      await refreshArchive();
      resetMovieForm();
      showToast(editingMovieId ? 'Movie updated in archive.' : 'New movie added to archive.');
    } catch {
      showErr('Request failed');
    }
  };

  const handleDeleteMovie = async (id: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/movies/${id}`, {
      method: 'DELETE',
      headers: {Authorization: `Bearer ${adminToken}`},
    });
    if (res.ok) {
      await refreshArchive();
      showToast('Movie deleted from archive.');
    } else {
      showErr('Failed to delete movie.');
    }
  };

  const handleSaveBiography = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken || !bioForm) return;
    const res = await fetch('/api/admin/biography', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(bioForm),
    });
    if (res.ok) {
      await refreshArchive();
      showToast('About information updated.');
    } else {
      showErr('Failed to update about information.');
    }
  };

  const handleAddAward = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const res = await fetch('/api/admin/awards', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        awardName,
        body: awardBody,
        year: Number(awardYear),
        movie: awardMovie,
        category: awardCategory,
        result: awardResult,
      }),
    });
    const data = (await res.json()) as {error?: string};
    if (res.ok) {
      await refreshArchive();
      setAwardMovie('');
      setAwardCategory('');
      showToast('Award record added.');
    } else {
      showErr(data.error || 'Could not add award');
    }
  };

  const handleDeleteAward = async (id: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/awards/${id}`, {
      method: 'DELETE',
      headers: {Authorization: `Bearer ${adminToken}`},
    });
    if (res.ok) {
      await refreshArchive();
      showToast('Award removed.');
    }
  };

  const handleAddUpcoming = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const res = await fetch('/api/admin/upcoming', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: upTitle,
        expectedYear: upYear,
        director: upDirector,
        musicDirector: upMusic,
        productionCompany: upProd,
        status: upStatus,
        synopsis: upSynopsis,
      }),
    });
    const data = (await res.json()) as {error?: string};
    if (res.ok) {
      await refreshArchive();
      setUpTitle('');
      setUpDirector('');
      setUpMusic('');
      setUpProd('');
      setUpSynopsis('');
      showToast('Upcoming project added.');
    } else {
      showErr(data.error || 'Failed to add upcoming project');
    }
  };

  const handleDeleteUpcoming = async (id: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/upcoming/${id}`, {
      method: 'DELETE',
      headers: {Authorization: `Bearer ${adminToken}`},
    });
    if (res.ok) {
      await refreshArchive();
      showToast('Upcoming project removed.');
    }
  };

  if (!authReady) {
    return (
      <div className="mx-auto max-w-md px-6 py-24 text-center text-sm text-[#9A968E]">
        Verifying archive access...
      </div>
    );
  }

  if (!adminToken) {
    return (
      <div className="mx-auto max-w-md px-6 py-16 sm:py-24">
        <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#111116] p-8">
          <div className="flex items-center gap-3 text-[#D4AF37]">
            <Lock className="h-5 w-5" aria-hidden="true" />
            <span className="text-xs font-semibold tracking-[0.18em]">PROTECTED PORTAL</span>
          </div>
          <h1 className="mt-3 font-display text-2xl font-bold text-[#F4F3EF]">
            {needsSetup ? 'Claim Admin Access' : 'Admin Sign In'}
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#9A968E]">
            {needsSetup
              ? 'Create your administrator password to manage movies, trailers, and verified awards.'
              : 'Enter your administrator password to manage archive entries.'}
          </p>

          {authError && (
            <div className="mt-4 rounded-lg border border-[#A32029]/60 bg-[#221013] px-4 py-2.5 text-xs text-[#F4F3EF]">
              {authError}
            </div>
          )}

          <form onSubmit={needsSetup ? handleSetup : handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#C8C5BE]">
                {needsSetup ? 'Create Password (min 6 characters)' : 'Admin Password'}
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 min-h-11 w-full rounded-lg border border-white/10 bg-[#070709] px-3.5 text-sm text-[#F4F3EF] focus:border-[#D4AF37] focus:outline-none"
              />
            </div>

            {needsSetup && (
              <div>
                <label className="block text-xs font-medium text-[#C8C5BE]">Confirm Password</label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="mt-1.5 min-h-11 w-full rounded-lg border border-white/10 bg-[#070709] px-3.5 text-sm text-[#F4F3EF] focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="min-h-11 w-full rounded-lg bg-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-[#070709] transition-colors hover:bg-[#E5C150] disabled:opacity-60"
            >
              {authBusy ? 'Authenticating...' : needsSetup ? 'Set Password & Enter' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-[#D4AF37]">
            ARCHIVE MANAGEMENT
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#F4F3EF]">Admin Dashboard</h1>
        </div>
        <button
          type="button"
          onClick={() => setAdminToken(null)}
          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/15 bg-[#141419] px-4 py-2 text-xs font-semibold text-[#F4F3EF] hover:border-[#D4AF37]/50"
        >
          <LogOut className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>

      {statusMessage && (
        <div className="mt-6 rounded-xl border border-[#D4AF37]/40 bg-[#1C170A] px-4 py-3 text-xs font-medium text-[#F0CF65]">
          {statusMessage}
        </div>
      )}
      {errorMessage && (
        <div className="mt-6 rounded-xl border border-[#A32029]/60 bg-[#221013] px-4 py-3 text-xs font-medium text-[#F4F3EF]">
          {errorMessage}
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-2" role="tablist">
        {(
          [
            ['movies', 'Movies'],
            ['awards', 'Awards'],
            ['biography', 'About Info'],
            ['upcoming', 'Upcoming'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={activeTab === key}
            onClick={() => setActiveTab(key)}
            className={`min-h-10 rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              activeTab === key
                ? 'bg-[#D4AF37] text-[#070709]'
                : 'border border-white/10 bg-[#141419] text-[#B8B5AE] hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'movies' && (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleSaveMovie}
            className="lg:col-span-5 space-y-4 rounded-2xl border border-white/10 bg-[#111116] p-6 h-fit"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#F4F3EF]">
                {editingMovieId ? 'Edit Movie Record' : 'Add New Movie'}
              </h2>
              {editingMovieId && (
                <button
                  type="button"
                  onClick={resetMovieForm}
                  className="text-xs font-medium text-[#D4AF37] hover:underline"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs text-[#9A968E]">Movie Title *</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
                />
              </div>
              <div>
                <label className="text-xs text-[#9A968E]">Release Year *</label>
                <input
                  required
                  type="number"
                  value={releaseYear}
                  onChange={(e) => setReleaseYear(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
                />
              </div>
              <div>
                <label className="text-xs text-[#9A968E]">Exact Release Date</label>
                <input
                  value={releaseDate}
                  onChange={(e) => setReleaseDate(e.target.value)}
                  placeholder="e.g. September 27, 2024"
                  className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
                />
              </div>
              <div>
                <label className="text-xs text-[#9A968E]">Director *</label>
                <input
                  required
                  value={director}
                  onChange={(e) => setDirector(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
                />
              </div>
              <div>
                <label className="text-xs text-[#9A968E]">Music Director</label>
                <input
                  value={musicDirector}
                  onChange={(e) => setMusicDirector(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
                />
              </div>
              <div>
                <label className="text-xs text-[#9A968E]">Production Company</label>
                <input
                  value={productionCompany}
                  onChange={(e) => setProductionCompany(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
                />
              </div>
              <div>
                <label className="text-xs text-[#9A968E]">Language</label>
                <input
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
                />
              </div>
              <div>
                <label className="text-xs text-[#9A968E]">Role Type</label>
                <select
                  value={roleType}
                  onChange={(e) => setRoleType(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
                >
                  <option value="Lead Actor">Lead Actor</option>
                  <option value="Child Artist">Child Artist</option>
                  <option value="Special Appearance">Special Appearance</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-[#9A968E]">Status</label>
                <select
                  value={movieStatus}
                  onChange={(e) => setMovieStatus(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
                >
                  <option value="Released">Released</option>
                  <option value="Upcoming">Upcoming</option>
                  <option value="Announced">Announced</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs text-[#9A968E]">Genres (comma separated)</label>
                <input
                  value={genresText}
                  onChange={(e) => setGenresText(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs text-[#9A968E]">Cast (comma separated)</label>
                <input
                  value={castText}
                  onChange={(e) => setCastText(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
                />
              </div>
              <div>
                <label className="text-xs text-[#9A968E]">Character Name</label>
                <input
                  value={characterName}
                  onChange={(e) => setCharacterName(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
                />
              </div>
              <div>
                <label className="text-xs text-[#9A968E]">Verified Box Office</label>
                <input
                  value={boxOffice}
                  onChange={(e) => setBoxOffice(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs text-[#9A968E]">Categories</label>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {CATEGORIES.map((cat) => {
                    const active = selectedCategories.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() =>
                          setSelectedCategories((prev) =>
                            prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
                          )
                        }
                        className={`rounded px-2.5 py-1 text-xs font-medium ${
                          active
                            ? 'bg-[#D4AF37] text-[#070709]'
                            : 'border border-white/10 bg-[#070709] text-[#9A968E]'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs text-[#9A968E]">Poster Image (Upload or URL)</label>
                <div className="mt-1 flex gap-2">
                  <input
                    value={posterUrl}
                    onChange={(e) => setPosterUrl(e.target.value)}
                    placeholder="https://... or /uploads/..."
                    className="min-h-10 flex-1 rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
                  />
                  <label className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-[#D4AF37]/40 bg-[#141419] px-3 text-xs font-semibold text-[#D4AF37] hover:bg-[#1C1C24]">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{uploadingPoster ? 'Uploading...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="sr-only"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploadingPoster(true);
                        try {
                          const url = await uploadPosterFile(file);
                          setPosterUrl(url);
                          showToast('Poster uploaded.');
                        } catch (err) {
                          showErr(err instanceof Error ? err.message : 'Upload failed');
                        } finally {
                          setUploadingPoster(false);
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs text-[#9A968E]">Official Trailer URL (YouTube)</label>
                <input
                  value={trailerUrl}
                  onChange={(e) => setTrailerUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs text-[#9A968E]">
                  Full Movie URL (YouTube, if authorized)
                </label>
                <input
                  value={fullMovieUrl}
                  onChange={(e) => setFullMovieUrl(e.target.value)}
                  placeholder="Leave blank if unavailable"
                  className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs text-[#9A968E]">
                  Authorized OTT Streaming URL (Netflix / Prime / Hotstar / Aha / Zee5)
                </label>
                <input
                  value={streamingUrl}
                  onChange={(e) => setStreamingUrl(e.target.value)}
                  placeholder="Leave blank if no authorized link"
                  className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs text-[#9A968E]">Synopsis / Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#070709] p-3 text-sm text-[#F4F3EF]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#D4AF37] px-4 py-2.5 text-sm font-semibold text-[#070709] hover:bg-[#E5C150]"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{editingMovieId ? 'Save Changes' : 'Add Movie'}</span>
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-display text-lg font-bold text-[#F4F3EF]">
              Cataloged Films ({movies.length})
            </h2>
            <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#111116]">
              {movies
                .slice()
                .sort((a, b) => b.releaseYear - a.releaseYear)
                .map((movie) => (
                  <div
                    key={movie.id}
                    className="flex items-center justify-between gap-4 px-5 py-3.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#F4F3EF]">{movie.title}</p>
                      <p className="truncate text-xs text-[#9A968E]">
                        <span className="tabular-nums">{movie.releaseYear}</span>
                        <span className="mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        <span>{movie.director}</span>
                        <span className="mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        <span>{movie.status}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => loadMovieForEdit(movie)}
                        aria-label={`Edit ${movie.title}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-[#C8C5BE] hover:border-[#D4AF37]/50 hover:text-[#D4AF37]"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMovie(movie.id)}
                        aria-label={`Delete ${movie.title}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-[#C8C5BE] hover:border-[#A32029] hover:text-[#E56B73]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'biography' && bioForm && (
        <form
          onSubmit={handleSaveBiography}
          className="mt-8 space-y-4 rounded-2xl border border-white/10 bg-[#111116] p-6"
        >
          <h2 className="font-display text-lg font-bold text-[#F4F3EF]">Update About Info</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs text-[#9A968E]">Full Name</label>
              <input
                value={bioForm.fullName}
                onChange={(e) => setBioForm({...bioForm, fullName: e.target.value})}
                className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
              />
            </div>
            <div>
              <label className="text-xs text-[#9A968E]">Date of Birth</label>
              <input
                value={bioForm.dateOfBirth}
                onChange={(e) => setBioForm({...bioForm, dateOfBirth: e.target.value})}
                className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
              />
            </div>
            <div>
              <label className="text-xs text-[#9A968E]">Birthplace</label>
              <input
                value={bioForm.birthplace}
                onChange={(e) => setBioForm({...bioForm, birthplace: e.target.value})}
                className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
              />
            </div>
            <div>
              <label className="text-xs text-[#9A968E]">Popular Names</label>
              <input
                value={bioForm.popularNames}
                onChange={(e) => setBioForm({...bioForm, popularNames: e.target.value})}
                className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
              />
            </div>
            {(
              [
                ['familyBackground', 'Family Background'],
                ['education', 'Education'],
                ['actingDebut', 'Acting Debut'],
                ['earlyCareer', 'Early Career'],
                ['majorPerformances', 'Major Performances'],
                ['panIndiaRecognition', 'Pan-India Recognition'],
                ['internationalRecognition', 'International Recognition'],
              ] as const
            ).map(([field, label]) => (
              <div key={field} className="sm:col-span-2">
                <label className="text-xs text-[#9A968E]">{label}</label>
                <textarea
                  rows={2}
                  value={String(bioForm[field] ?? '')}
                  onChange={(e) => setBioForm({...bioForm, [field]: e.target.value})}
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#070709] p-3 text-sm text-[#F4F3EF]"
                />
              </div>
            ))}
          </div>
          <button
            type="submit"
            className="min-h-11 rounded-lg bg-[#D4AF37] px-6 py-2.5 text-sm font-semibold text-[#070709] hover:bg-[#E5C150]"
          >
            Save About Info
          </button>
        </form>
      )}

      {activeTab === 'awards' && (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleAddAward}
            className="lg:col-span-5 space-y-4 rounded-2xl border border-white/10 bg-[#111116] p-6 h-fit"
          >
            <h2 className="font-display text-lg font-bold text-[#F4F3EF]">Add Award Record</h2>
            <div>
              <label className="text-xs text-[#9A968E]">Award Name *</label>
              <input
                required
                value={awardName}
                onChange={(e) => setAwardName(e.target.value)}
                className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs text-[#9A968E]">Body</label>
                <select
                  value={awardBody}
                  onChange={(e) => setAwardBody(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
                >
                  <option value="Filmfare">Filmfare</option>
                  <option value="Nandi">Nandi</option>
                  <option value="SIIMA">SIIMA</option>
                  <option value="CineMAA">CineMAA</option>
                  <option value="IIFA Utsavam">IIFA Utsavam</option>
                  <option value="International & National">International &amp; National</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-[#9A968E]">Year *</label>
                <input
                  required
                  type="number"
                  value={awardYear}
                  onChange={(e) => setAwardYear(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-[#9A968E]">Movie *</label>
              <input
                required
                value={awardMovie}
                onChange={(e) => setAwardMovie(e.target.value)}
                className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
              />
            </div>
            <div>
              <label className="text-xs text-[#9A968E]">Category *</label>
              <input
                required
                value={awardCategory}
                onChange={(e) => setAwardCategory(e.target.value)}
                className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
              />
            </div>
            <div>
              <label className="text-xs text-[#9A968E]">Result</label>
              <select
                value={awardResult}
                onChange={(e) => setAwardResult(e.target.value)}
                className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
              >
                <option value="Winner">Winner</option>
                <option value="Nominated">Nominated</option>
              </select>
            </div>
            <button
              type="submit"
              className="min-h-11 w-full rounded-lg bg-[#D4AF37] px-4 py-2.5 text-sm font-semibold text-[#070709] hover:bg-[#E5C150]"
            >
              Add Award
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-display text-lg font-bold text-[#F4F3EF]">
              Awards Archive ({awards.length})
            </h2>
            <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#111116]">
              {awards
                .slice()
                .sort((a, b) => b.year - a.year)
                .map((award) => (
                  <div
                    key={award.id}
                    className="flex items-center justify-between gap-4 px-5 py-3.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#F4F3EF]">
                        {award.awardName} — {award.movie}
                      </p>
                      <p className="truncate text-xs text-[#9A968E]">
                        <span className="tabular-nums">{award.year}</span>
                        <span className="mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        <span>{award.category}</span>
                        <span className="mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        <span>{award.result}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAward(award.id)}
                      aria-label={`Delete ${award.awardName} for ${award.movie}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-[#C8C5BE] hover:border-[#A32029] hover:text-[#E56B73] shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'upcoming' && (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleAddUpcoming}
            className="lg:col-span-5 space-y-4 rounded-2xl border border-white/10 bg-[#111116] p-6 h-fit"
          >
            <h2 className="font-display text-lg font-bold text-[#F4F3EF]">
              Add Upcoming Project
            </h2>
            <div>
              <label className="text-xs text-[#9A968E]">Project Title *</label>
              <input
                required
                value={upTitle}
                onChange={(e) => setUpTitle(e.target.value)}
                className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs text-[#9A968E]">Expected Year</label>
                <input
                  value={upYear}
                  onChange={(e) => setUpYear(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
                />
              </div>
              <div>
                <label className="text-xs text-[#9A968E]">Director *</label>
                <input
                  required
                  value={upDirector}
                  onChange={(e) => setUpDirector(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
                />
              </div>
              <div>
                <label className="text-xs text-[#9A968E]">Music Director</label>
                <input
                  value={upMusic}
                  onChange={(e) => setUpMusic(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
                />
              </div>
              <div>
                <label className="text-xs text-[#9A968E]">Production Banner</label>
                <input
                  value={upProd}
                  onChange={(e) => setUpProd(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-[#9A968E]">Status</label>
              <input
                value={upStatus}
                onChange={(e) => setUpStatus(e.target.value)}
                className="mt-1 min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] px-3 text-sm text-[#F4F3EF]"
              />
            </div>
            <div>
              <label className="text-xs text-[#9A968E]">Synopsis</label>
              <textarea
                rows={3}
                value={upSynopsis}
                onChange={(e) => setUpSynopsis(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/10 bg-[#070709] p-3 text-sm text-[#F4F3EF]"
              />
            </div>
            <button
              type="submit"
              className="min-h-11 w-full rounded-lg bg-[#D4AF37] px-4 py-2.5 text-sm font-semibold text-[#070709] hover:bg-[#E5C150]"
            >
              Add Project
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-display text-lg font-bold text-[#F4F3EF]">
              Announced Slate ({upcoming.length})
            </h2>
            <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#111116]">
              {upcoming.map((proj) => (
                <div
                  key={proj.id}
                  className="flex items-center justify-between gap-4 px-5 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#F4F3EF]">{proj.title}</p>
                    <p className="truncate text-xs text-[#9A968E]">
                      <span>{proj.expectedYear}</span>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span>{proj.director}</span>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span>{proj.status}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteUpcoming(proj.id)}
                    aria-label={`Delete ${proj.title}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-[#C8C5BE] hover:border-[#A32029] hover:text-[#E56B73] shrink-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
