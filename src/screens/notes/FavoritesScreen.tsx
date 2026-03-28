import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { StackNavigationProp } from '@react-navigation/stack';
import { FavoritesStackParamList, Note } from '../../types';
import { mockNotes } from '../../utils/mockData';
import NoteCard from '../../components/NoteCard';
import { colors } from '../../constants/colors';

type FavoritesScreenNavigationProp = StackNavigationProp<FavoritesStackParamList, 'FavoritesScreen'>;
interface FavoritesScreenProps {
  navigation: FavoritesScreenNavigationProp;
}
const FavoritesScreen: React.FC<FavoritesScreenProps> = ({ navigation }) => {
  const [favoriteNotes, setFavoriteNotes] = useState<Note[]>(() =>
    mockNotes.filter(note => note.isStarred)
  );
  const handleNotePress = (note: Note) => {
    (navigation.navigate as any)('CreateNote', { note });
  };
  const handleToggleStar = (noteId: string) => {
    const updatedNotes = favoriteNotes.map(note =>
      note.id === noteId ? { ...note, isStarred: !note.isStarred } : note
    );
    setFavoriteNotes(updatedNotes.filter(note => note.isStarred));
  };
  const handleShare = (note: Note) => {
    console.log('Share note:', note.title);
    
  };
  const handleEdit = (note: Note) => {
    (navigation.navigate as any)('CreateNote', { note });
  };
  const handleDelete = (noteId: string) => {
    const updatedNotes = favoriteNotes.filter(note => note.id !== noteId);
    setFavoriteNotes(updatedNotes);
  };
  const handleCreateNote = () => {
    (navigation.navigate as any)('CreateNote');
  };
  const renderNoteCard = useCallback(
    ({ item }: { item: Note }) => (
      <NoteCard
        note={item}
        onPress={() => handleNotePress(item)}
        onStar={handleToggleStar}
        onShare={handleShare}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    ),
    [navigation]
  );
  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <MaterialIcons name="star" size={64} color={colors.textLight} />
      <Text style={styles.emptyStateTitle}>No favorites yet</Text>
      <Text style={styles.emptyStateText}>
        Star notes to see them here
      </Text>
      <TouchableOpacity
        style={styles.createButton}
        onPress={handleCreateNote}
      >
        <Text style={styles.createButtonText}>Create First Note</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Favorites</Text>
      </View>
      <FlatList
        data={favoriteNotes}
        renderItem={renderNoteCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          favoriteNotes.length === 0 && styles.listContentEmpty,
        ]}
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={handleCreateNote}
        activeOpacity={0.8}
      >
        <MaterialIcons name="add" size={28} color={colors.textWhite} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundLight,
  },
  header: {
    backgroundColor: colors.background,
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  listContent: {
    padding: 16,
  },
  listContentEmpty: {
    flex: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.textPrimary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  createButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  createButtonText: {
    color: colors.textWhite,
    fontSize: 16,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
});

export default FavoritesScreen;