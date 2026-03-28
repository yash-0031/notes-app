import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Note } from '../types';
import { colors } from '../constants/colors';
import { formatTimestamp } from '../utils/mockData';


interface NoteCardProps {
  note: Note;
  onPress: () => void;
  onStar: (noteId: string) => void;
  onShare: (note: Note) => void;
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
  const getCategoryColor = () => {
    switch (note.category) {
      case 'Science':
        return colors.science;
      case 'Humanities':
        return colors.humanities;
      case 'Technology':
        return colors.technology;
      case 'Arts':
        return colors.arts;
      default:
        return colors.other;
    }
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.title} numberOfLines={2}>
            {note.title}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => onStar(note.id)}
          style={styles.starButton}
        >
          <MaterialIcons
            name={note.isStarred === true ? 'star' : 'star-border'}
            size={24}
            color={note.isStarred === true ? colors.warning : colors.textLight}
          />
        </TouchableOpacity>
      </View>
      <View style={styles.metadata}>
        <View
          style={[styles.categoryBadge, { backgroundColor: getCategoryColor() }]}
        >
          <Text style={styles.categoryText}>{note.category}</Text>
        </View>
        <Text style={styles.timestamp}>{formatTimestamp(note.updatedAt)}</Text>
      </View>
      <Text style={styles.preview} numberOfLines={2}>
        {note.content}
      </Text>
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => onEdit(note)}
        >
          <MaterialIcons
            name="edit"
            size={20}
            color={colors.textSecondary}
          />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => onShare(note)}
        >
          <MaterialIcons
            name="share"
            size={20}
            color={colors.textSecondary}
          />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => onDelete(note.id)}
        >
          <MaterialIcons
            name="delete"
            size={20}
            color={colors.danger}
          />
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
  
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 8,
  },
  
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textWhite,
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