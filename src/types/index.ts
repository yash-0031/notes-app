export interface User {
  id: string;
  email: string;
  fullName?: string;
  createdAt: string;
}

export interface Note {
  id: string;
  userId: string;
  title: string;
  content?: string;
  isArchived: boolean;
  isIndexed: boolean;
  isStarred: boolean;
  sharePermission?: 'VIEWER' | 'EDITOR';
  shareCount: number;
  updatedAt?: string;
  createdAt: string;
}

export interface ApiUser {
  id: string;
  email: string;
  full_name?: string;
  created_at: string;
}

export interface ApiNote {
  id: string;
  user_id: string;
  title: string;
  content?: string;
  is_archived: boolean;
  is_indexed?: boolean;
  share_permission?: 'VIEWER' | 'EDITOR';
  share_count?: number;
  updated_at?: string;
  created_at: string;
}

export interface ApiError {
  error: string;
  message: string | Record<string, string[]>;
  status_code: number;
}

export interface ApiPaginatedNotes {
  notes: ApiNote[];
  pagination: {
    page: number;
    per_page: number;
    total: number;
    pages: number;
    has_next: boolean;
    has_prev: boolean;
  };
}

export interface ApiAuthResponse {
  access_token: string;
  refresh_token: string;
  user: ApiUser;
}

export interface ApiShare {
  id: string;
  note_id: string;
  shared_with_user_id: string;
  shared_with_email?: string;
  permission: 'VIEWER' | 'EDITOR';
  created_at: string;
}

export interface Share {
  id: string;
  noteId: string;
  sharedWithUserId: string;
  sharedWithEmail?: string;
  permission: 'VIEWER' | 'EDITOR';
  createdAt: string;
}

export interface ApiQuerySource {
  note_id: string;
  note_title: string;
  chunk_text: string;
  similarity_score: number;
}

export interface ApiQueryResponse {
  answer: string;
  sources: ApiQuerySource[];
}

export interface QuerySource {
  noteId: string;
  noteTitle: string;
  chunkText: string;
  similarityScore: number;
}

export interface QueryResponse {
  answer: string;
  sources: QuerySource[];
}

export interface QueryIndexStatus {
  totalNotes: number;
  indexedNotes: number;
  pendingNotes: number;
  isReady: boolean;
  searchWindowLimit: number;
  accessibleTotalNotes: number;
}

export type RootStackParamList = {
  Auth: undefined;
  MainTabs: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  SignUp: undefined;
};

export type MainTabsParamList = {
  Home: undefined;
  Favorites: undefined;
  AI: undefined;
  Shared: undefined;
  MoreOptions: undefined;
};

export type HomeStackParamList = {
  HomeScreen: undefined;
  CreateNote: { note?: Note };
};

export type FavoritesStackParamList = {
  FavoritesScreen: undefined;
  CreateNote: { note?: Note };
};

export type SharedStackParamList = {
  SharedNotes: undefined;
};
