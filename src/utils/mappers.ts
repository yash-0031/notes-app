import {
  ApiNote,
  ApiQuerySource,
  ApiShare,
  ApiUser,
  Note,
  QuerySource,
  Share,
  User,
} from '../types';

export function mapUser(api: ApiUser): User {
  return {
    id: api.id,
    email: api.email,
    fullName: api.full_name,
    createdAt: api.created_at,
  };
}

export function mapNote(api: ApiNote, isStarred = false): Note {
  return {
    id: api.id,
    userId: api.user_id,
    title: api.title,
    content: api.content,
    isArchived: api.is_archived,
    isIndexed: api.is_indexed ?? false,
    isStarred,
    sharePermission: api.share_permission,
    shareCount: api.share_count ?? 0,
    updatedAt: api.updated_at,
    createdAt: api.created_at,
  };
}

export function mapQuerySource(api: ApiQuerySource): QuerySource {
  return {
    noteId: api.note_id,
    noteTitle: api.note_title,
    chunkText: api.chunk_text,
    similarityScore: api.similarity_score,
  };
}

export function mapShare(api: ApiShare): Share {
  return {
    id: api.id,
    noteId: api.note_id,
    sharedWithUserId: api.shared_with_user_id,
    sharedWithEmail: api.shared_with_email,
    permission: api.permission,
    createdAt: api.created_at,
  };
}
