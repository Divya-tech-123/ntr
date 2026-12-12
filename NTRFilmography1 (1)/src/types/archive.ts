export type PosterTheme = 'crimson' | 'coastal' | 'gold' | 'emerald' | 'classic';

export interface Song {
  id: string;
  title: string;
  singer: string;
  musicDirector: string;
  type: string;
  youtubeUrl?: string;
  videoUrl?: string;
  audioUrl?: string;
}

export interface Movie {
  id: string;
  title: string;
  releaseYear: number;
  releaseDate: string;
  director: string;
  genres: string[];
  categories: string[];
  language: string;
  roleType: string;
  characterName?: string;
  description: string;
  cast: string[];
  musicDirector: string;
  productionCompany: string;
  status: string;
  boxOffice?: string;
  posterUrl?: string;
  posterTheme?: PosterTheme;
  highlights?: string[];
  trailerUrl?: string;
  trailerType?: string;
  trailerLabel?: string;
  promoTrailerUrl?: string;
  promoTrailerLabel?: string;
  fullMovieUrl?: string;
  streamUrl?: string;
  streamingUrl?: string;
  songs?: Song[];
}

export interface TimelineEntry {
  year: string;
  title: string;
  description: string;
}

export interface Biography {
  fullName: string;
  popularNames: string;
  dateOfBirth: string;
  birthplace: string;
  familyBackground: string;
  education: string;
  actingDebut: string;
  earlyCareer: string;
  careerGrowth: string;
  majorPerformances: string;
  panIndiaRecognition: string;
  internationalRecognition: string;
  timeline?: TimelineEntry[];
}

export interface Award {
  id: string;
  awardName: string;
  body: string;
  year: number;
  movie: string;
  category: string;
  result: 'Winner' | 'Nominated' | string;
}

export interface UpcomingProject {
  id: string;
  title: string;
  expectedYear: string;
  director: string;
  musicDirector?: string;
  productionCompany?: string;
  language?: string;
  status: string;
  synopsis?: string;
  backdropUrl?: string;
}

export interface ArchiveData {
  movies: Movie[];
  biography: Biography;
  awards: Award[];
  upcoming: UpcomingProject[];
}
