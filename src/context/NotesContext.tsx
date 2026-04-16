import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import apiClient from '../services/api';
import {
  ApiNote,
  ApiPaginatedNotes,
  ApiQueryResponse,
  ApiShare,
  Note,
  QueryResponse,
  Share,
} from '../types';
import favoritesStorage from '../utils/favoritesStorage';
import { mapNote, mapQuerySource, mapShare } from '../utils/mappers';
import { useAuth } from './AuthContext';

interface Pagination {
  page: number;
  pages: number;
  total: number;
  hasNext: boolean;
  hasPrev: boolean;
}

interface NotesContextType {
  notes: Note[];
  sharedNotes: Note[];
  pagination: Pagination;
  isLoading: boolean;
  error: string | null;
  fetchNotes: (page?: number, search?: string) => Promise<void>;
  fetchSharedNotes: () => Promise<void>;
  getNote: (noteId: string) => Promise<Note>;
  createNote: (title: string, content?: string) => Promise<Note>;
  updateNote: (noteId: string, data: Partial<Note>) => Promise<Note>;
  archiveNote: (noteId: string) => Promise<void>;
  toggleStar: (noteId: string) => Promise<void>;
  shareNote: (noteId: string, email: string, permission: 'VIEWER' | 'EDITOR') => Promise<void>;
  fetchNoteShares: (noteId: string) => Promise<Share[]>;
  updateSharePermission: (
    noteId: string,
    shareId: string,
    permission: 'VIEWER' | 'EDITOR'
  ) => Promise<Share>;
  revokeShare: (noteId: string, shareId: string) => Promise<void>;
  searchNotes: (query: string) => Promise<void>;
  queryNotes: (question: string, topK?: number) => Promise<QueryResponse>;
}

const defaultPagination: Pagination = {
  page: 1,
  pages: 1,
  total: 0,
  hasNext: false,
  hasPrev: false,
};

const NotesContext = createContext<NotesContextType | undefined>(undefined);

export const NotesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [sharedNotes, setSharedNotes] = useState<Note[]>([]);
  const [pagination, setPagination] = useState<Pagination>(defaultPagination);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const latestRequestId = useRef(0);

  useEffect(() => {
    favoritesStorage.setScope(user?.id);
    setNotes([]);
    setSharedNotes([]);
    setPagination(defaultPagination);
    setError(null);
  }, [user?.id]);

  const fetchNotes = useCallback(async (page = 1, search?: string) => {
    const requestId = latestRequestId.current + 1;
    latestRequestId.current = requestId;
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.get<ApiPaginatedNotes>('/notes', {
        params: {
          page,
          per_page: 20,
          ...(search ? { search } : {}),
        },
      });
      const favoriteIds = await favoritesStorage.getFavorites();
      const mappedNotes = response.data.notes.map((apiNote: ApiNote) =>
        mapNote(apiNote, favoriteIds.includes(apiNote.id))
      );

      if (latestRequestId.current !== requestId) {
        return;
      }

      if (page > 1) {
        setNotes((previous) => {
          const merged = [...previous, ...mappedNotes];
          const deduped = new Map(merged.map((note) => [note.id, note]));
          return Array.from(deduped.values());
        });
      } else {
        setNotes(mappedNotes);
      }

      setPagination({
        page: response.data.pagination.page,
        pages: response.data.pagination.pages,
        total: response.data.pagination.total,
        hasNext: response.data.pagination.has_next,
        hasPrev: response.data.pagination.has_prev,
      });
    } catch (err: any) {
      if (latestRequestId.current !== requestId) {
        return;
      }
      setError(err.response?.data?.message || 'Failed to fetch notes');
      throw err;
    } finally {
      if (latestRequestId.current === requestId) {
        setIsLoading(false);
      }
    }
  }, []);

  const fetchSharedNotes = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.get<{ notes: ApiNote[] }>('/shared');
      const favoriteIds = await favoritesStorage.getFavorites();
      setSharedNotes(
        response.data.notes.map((apiNote) => mapNote(apiNote, favoriteIds.includes(apiNote.id)))
      );
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch shared notes');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getNote = useCallback(async (noteId: string): Promise<Note> => {
    setError(null);
    try {
      const favoriteIds = await favoritesStorage.getFavorites();
      const response = await apiClient.get<{ note: ApiNote }>(`/notes/${noteId}`);
      return mapNote(response.data.note, favoriteIds.includes(response.data.note.id));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch note');
      throw err;
    }
  }, []);

  const createNote = useCallback(async (title: string, content?: string): Promise<Note> => {
    try {
      const response = await apiClient.post<{ note: ApiNote }>('/notes', { title, content });
      const newNote = mapNote(response.data.note, false);
      setNotes((previous) => [newNote, ...previous]);
      return newNote;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create note');
      throw err;
    }
  }, []);

  const updateNote = useCallback(async (noteId: string, data: Partial<Note>): Promise<Note> => {
    const payload: Record<string, unknown> = {};
    if (data.title !== undefined) {
      payload.title = data.title;
    }
    if (data.content !== undefined) {
      payload.content = data.content;
    }
    if (data.isArchived !== undefined) {
      payload.is_archived = data.isArchived;
    }

    try {
      const response = await apiClient.put<{ note: ApiNote }>(`/notes/${noteId}`, payload);
      let updatedNote: Note | null = null;

      setNotes((previous) =>
        previous.map((note) => {
          if (note.id !== noteId) {
            return note;
          }

          updatedNote = mapNote(response.data.note, note.isStarred);
          return { ...note, ...updatedNote };
        })
      );

      setSharedNotes((previous) =>
        previous.map((note) => {
          if (note.id !== noteId) {
            return note;
          }

          const mappedShared = mapNote(response.data.note, note.isStarred);
          return { ...note, ...mappedShared };
        })
      );

      if (!updatedNote) {
        updatedNote = mapNote(response.data.note, false);
      }

      return updatedNote;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update note');
      throw err;
    }
  }, []);

  const archiveNote = useCallback(async (noteId: string) => {
    try {
      await apiClient.delete(`/notes/${noteId}`);
      setNotes((previous) => previous.filter((note) => note.id !== noteId));
      setSharedNotes((previous) => previous.filter((note) => note.id !== noteId));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to archive note');
      throw err;
    }
  }, []);

  const toggleStar = useCallback(async (noteId: string) => {
    const isFavorite = await favoritesStorage.toggleFavorite(noteId);
    setNotes((previous) =>
      previous.map((note) => (note.id === noteId ? { ...note, isStarred: isFavorite } : note))
    );
    setSharedNotes((previous) =>
      previous.map((note) => (note.id === noteId ? { ...note, isStarred: isFavorite } : note))
    );
  }, []);

  const shareNote = useCallback(
    async (noteId: string, email: string, permission: 'VIEWER' | 'EDITOR') => {
      try {
        const response = await apiClient.post<{ note: ApiNote }>(`/notes/${noteId}/share`, {
          email,
          permission,
        });
        setNotes((previous) =>
          previous.map((note) =>
            note.id === noteId
              ? { ...note, ...mapNote(response.data.note, note.isStarred) }
              : note
          )
        );
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to share note');
        throw err;
      }
    },
    []
  );

  const revokeShare = useCallback(async (noteId: string, shareId: string) => {
    try {
      await apiClient.delete(`/notes/${noteId}/share/${shareId}`);
      setSharedNotes((previous) => previous.filter((note) => note.id !== noteId));
      setNotes((previous) =>
        previous.map((note) =>
          note.id === noteId
            ? { ...note, shareCount: Math.max(0, note.shareCount - 1) }
            : note
        )
      );
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to revoke share');
      throw err;
    }
  }, []);

  const fetchNoteShares = useCallback(async (noteId: string): Promise<Share[]> => {
    try {
      const response = await apiClient.get<{ shares: ApiShare[] }>(`/notes/${noteId}/shares`);
      return response.data.shares.map(mapShare);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch note shares');
      throw err;
    }
  }, []);

  const updateSharePermission = useCallback(
    async (
      noteId: string,
      shareId: string,
      permission: 'VIEWER' | 'EDITOR'
    ): Promise<Share> => {
      try {
        const response = await apiClient.put<{ share: ApiShare; note: ApiNote }>(
          `/notes/${noteId}/share/${shareId}`,
          { permission }
        );
        setNotes((previous) =>
          previous.map((note) =>
            note.id === noteId
              ? { ...note, ...mapNote(response.data.note, note.isStarred) }
              : note
          )
        );
        return mapShare(response.data.share);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to update share');
        throw err;
      }
    },
    []
  );

  const searchNotes = useCallback(
    async (query: string) => {
      await fetchNotes(1, query);
    },
    [fetchNotes]
  );

  const queryNotes = useCallback(async (question: string, topK = 5): Promise<QueryResponse> => {
    setError(null);
    try {
      const response = await apiClient.post<ApiQueryResponse>('/query', {
        question,
        top_k: topK,
      });

      return {
        answer: response.data.answer,
        sources: response.data.sources.map(mapQuerySource),
      };
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to query notes');
      throw err;
    }
  }, []);

  const value = useMemo<NotesContextType>(
    () => ({
      notes,
      sharedNotes,
      pagination,
      isLoading,
      error,
      fetchNotes,
      fetchSharedNotes,
      getNote,
      createNote,
      updateNote,
      archiveNote,
      toggleStar,
      shareNote,
      fetchNoteShares,
      updateSharePermission,
      revokeShare,
      searchNotes,
      queryNotes,
    }),
    [
      archiveNote,
      createNote,
      error,
      fetchNotes,
      fetchSharedNotes,
      getNote,
      isLoading,
      notes,
      pagination,
      queryNotes,
      fetchNoteShares,
      revokeShare,
      searchNotes,
      shareNote,
      sharedNotes,
      toggleStar,
      updateSharePermission,
      updateNote,
    ]
  );

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>;
};

export function useNotes(): NotesContextType {
  const context = useContext(NotesContext);
  if (!context) {
    throw new Error('useNotes must be used within a NotesProvider');
  }
  return context;
}

export default NotesContext;
