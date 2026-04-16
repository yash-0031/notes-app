import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Note } from '../types';
import { colors } from '../constants/colors';
import { formatTimestamp } from '../utils/date';

interface NoteCardProps {
  note: Note;
  onPress: () => void;
  onStar: (noteId: string) => void;
  onShare: (noteId: string) => void;
  onEdit: (note: Note) => void;
  onDelete: (noteId: string) => void;
}

const NoteCard: React.FC<NoteCardProps> = ({
  note,
  onPress,
  onStar,
  onShare,
  onEdit,
  onDelete,
}) => {
  const timestamp = note.updatedAt ?? note.createdAt;
  const preview = note.content?.trim() || 'No content yet. Tap to open the note.';

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.title} numberOfLines={2}>
            {note.title}
          </Text>
        </View>
        <TouchableOpacity onPress={() => onStar(note.id)} style={styles.starButton}>
          <MaterialIcons
            name={note.isStarred ? 'star' : 'star-border'}
            size={24}
            color={note.isStarred ? colors.warning : colors.textLight}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.metadata}>
        <View style={styles.noteBadge}>
          <Text style={styles.noteBadgeText}>
            {note.isArchived ? 'Archived' : 'Active'}
          </Text>
        </View>
        <View
          style={[
            styles.aiBadge,
            note.isIndexed ? styles.aiBadgeReady : styles.aiBadgePending,
          ]}
        >
          <MaterialIcons
            name={note.isIndexed ? 'auto-awesome' : 'hourglass-empty'}
            size={12}
            color={note.isIndexed ? colors.success : '#B7791F'}
          />
          <Text
            style={[
              styles.aiBadgeText,
              note.isIndexed ? styles.aiBadgeTextReady : styles.aiBadgeTextPending,
            ]}
          >
            {note.isIndexed ? 'AI Indexed' : 'AI Pending'}
          </Text>
        </View>
        {note.shareCount > 0 ? (
          <View style={styles.sharedBadge}>
            <MaterialIcons name="share" size={12} color={colors.primary} />
            <Text style={styles.sharedBadgeText}>
              Shared {note.shareCount}
            </Text>
          </View>
        ) : null}
        <Text style={styles.timestamp}>{formatTimestamp(timestamp)}</Text>
      </View>

      <Text style={styles.preview} numberOfLines={2}>
        {preview}
      </Text>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionButton} onPress={() => onEdit(note)}>
          <MaterialIcons name="edit" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={() => onShare(note.id)}>
          <MaterialIcons name="share" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={() => onDelete(note.id)}>
          <MaterialIcons name="archive" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  headerLeft: {
    flex: 1,
    marginRight: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
    lineHeight: 24,
  },
  starButton: {
    padding: 4,
  },
  metadata: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  noteBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 8,
    backgroundColor: colors.inputBackground,
  },
  sharedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 8,
    backgroundColor: '#EEF0FF',
  },
  aiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 8,
  },
  aiBadgeReady: {
    backgroundColor: '#E8FBF4',
  },
  aiBadgePending: {
    backgroundColor: '#FFF6E8',
  },
  noteBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  sharedBadgeText: {
    marginLeft: 4,
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
  aiBadgeText: {
    marginLeft: 4,
    fontSize: 12,
    fontWeight: '600',
  },
  aiBadgeTextReady: {
    color: colors.success,
  },
  aiBadgeTextPending: {
    color: '#B7791F',
  },
  timestamp: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  preview: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: 12,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
  },
  actionButton: {
    padding: 8,
    marginLeft: 4,
  },
});

export default NoteCard;
