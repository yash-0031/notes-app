import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { StackNavigationProp } from '@react-navigation/stack';
import { FavoritesStackParamList, Note } from '../../types';
import NoteCard from '../../components/NoteCard';
import ShareDialog from '../../components/ShareDialog';
import { colors } from '../../constants/colors';
import { useNotes } from '../../context/NotesContext';
import { extractApiErrorMessage } from '../../utils/errors';

interface FavoritesScreenProps {
  navigation: StackNavigationProp<FavoritesStackParamList, 'FavoritesScreen'>;
}

const FavoritesScreen: React.FC<FavoritesScreenProps> = ({ navigation }) => {
  const {
    notes,
    isLoading,
    fetchNotes,
    archiveNote,
    toggleStar,
    shareNote,
  } = useNotes();
  const [shareNoteId, setShareNoteId] = useState<string | null>(null);
  const [shareError, setShareError] = useState<string | null>(null);
  const [shareSuccess, setShareSuccess] = useState<string | null>(null);
  const [isSharing, setIsSharing] = useState(false);

  useEffect(() => {
    if (notes.length === 0) {
      void fetchNotes().catch(() => undefined);
    }
  }, [fetchNotes, notes.length]);

  const favoriteNotes = useMemo(
    () => notes.filter((note) => note.isStarred && !note.isArchived),
    [notes]
  );

  const handleDelete = (noteId: string) => {
    Alert.alert('Archive note?', 'This removes it from your active list.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Archive',
        style: 'destructive',
        onPress: () => {
          void archiveNote(noteId).catch((archiveError) => {
            Alert.alert('Unable to archive note', extractApiErrorMessage(archiveError));
          });
        },
      },
    ]);
  };

  const handleShareSubmit = async (email: string, permission: 'VIEWER' | 'EDITOR') => {
    if (!shareNoteId) {
      return;
    }

    setIsSharing(true);
    setShareError(null);
    setShareSuccess(null);
    try {
      await shareNote(shareNoteId, email, permission);
      setShareNoteId(null);
      const message = `The note was shared with ${email}.`;
      setShareSuccess(message);
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        window.alert(message);
      } else {
        Alert.alert('Shared', message);
      }
    } catch (shareRequestError) {
      const message = extractApiErrorMessage(shareRequestError, 'Failed to share note');
      setShareError(message);
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        window.alert(message);
      }
    } finally {
      setIsSharing(false);
    }
  };

  const renderNoteCard = ({ item }: { item: Note }) => (
    <NoteCard
      note={item}
      onPress={() => navigation.navigate('CreateNote', { note: item })}
      onStar={(noteId) => {
        void toggleStar(noteId);
      }}
      onShare={setShareNoteId}
      onEdit={(note) => navigation.navigate('CreateNote', { note })}
      onDelete={handleDelete}
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <MaterialIcons name="star-border" size={64} color={colors.textLight} />
      <Text style={styles.emptyStateTitle}>No favorites yet</Text>
      <Text style={styles.emptyStateText}>Star notes to keep them within easy reach.</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Favorites</Text>
        <Text style={styles.headerSubtitle}>Your starred notes live here.</Text>
        {shareSuccess ? <Text style={styles.successText}>{shareSuccess}</Text> : null}
      </View>

      {isLoading && notes.length === 0 ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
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
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('CreateNote', {})}
        activeOpacity={0.85}
      >
        <MaterialIcons name="add" size={28} color={colors.textWhite} />
      </TouchableOpacity>

      <ShareDialog
        visible={shareNoteId !== null}
        isLoading={isSharing}
        error={shareError}
        onClose={() => {
          setShareError(null);
          setShareNoteId(null);
        }}
        onSubmit={handleShareSubmit}
      />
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
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  headerSubtitle: {
    marginTop: 4,
    color: colors.textSecondary,
  },
  successText: {
    marginTop: 8,
    color: colors.success,
    fontSize: 13,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 16,
    paddingBottom: 96,
  },
  listContentEmpty: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  emptyStateTitle: {
    marginTop: 16,
    marginBottom: 8,
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  emptyStateText: {
    color: colors.textSecondary,
    textAlign: 'center',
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
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 6,
  },
});

export default FavoritesScreen;
