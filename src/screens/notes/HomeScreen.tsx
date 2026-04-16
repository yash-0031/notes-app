import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { StackNavigationProp } from '@react-navigation/stack';
import { HomeStackParamList, Note } from '../../types';
import NoteCard from '../../components/NoteCard';
import ShareDialog from '../../components/ShareDialog';
import { colors } from '../../constants/colors';
import { useNotes } from '../../context/NotesContext';
import { extractApiErrorMessage } from '../../utils/errors';

interface HomeScreenProps {
  navigation: StackNavigationProp<HomeStackParamList, 'HomeScreen'>;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const {
    notes,
    pagination,
    isLoading,
    error,
    fetchNotes,
    archiveNote,
    toggleStar,
    shareNote,
  } = useNotes();
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [shareNoteId, setShareNoteId] = useState<string | null>(null);
  const [shareError, setShareError] = useState<string | null>(null);
  const [shareSuccess, setShareSuccess] = useState<string | null>(null);
  const [isSharing, setIsSharing] = useState(false);

  const loadNotes = useCallback(
    async (query = '') => {
      try {
        await fetchNotes(1, query.trim() || undefined);
      } catch (loadError) {
        Alert.alert('Unable to load notes', extractApiErrorMessage(loadError, 'Failed to load notes'));
      }
    },
    [fetchNotes]
  );

  useEffect(() => {
    void loadNotes();
  }, [loadNotes]);

  const visibleNotes = useMemo(
    () => notes.filter((note) => !note.isArchived),
    [notes]
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadNotes(searchQuery);
    setRefreshing(false);
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    await loadNotes(query);
  };

  const handleToggleStar = async (noteId: string) => {
    try {
      await toggleStar(noteId);
    } catch (toggleError) {
      Alert.alert('Unable to update favorite', extractApiErrorMessage(toggleError));
    }
  };

  const handleDelete = (noteId: string) => {
    Alert.alert('Archive note?', 'You can still access archived notes from the backend later.', [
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

  const handleLoadMore = async () => {
    if (isLoading || !pagination.hasNext) {
      return;
    }

    try {
      await fetchNotes(pagination.page + 1, searchQuery.trim() || undefined);
    } catch {
      // Home screen already surfaces the latest context error state.
    }
  };

  const renderNoteCard = ({ item }: { item: Note }) => (
    <NoteCard
      note={item}
      onPress={() => navigation.navigate('CreateNote', { note: item })}
      onStar={(noteId) => {
        void handleToggleStar(noteId);
      }}
      onShare={setShareNoteId}
      onEdit={(note) => navigation.navigate('CreateNote', { note })}
      onDelete={handleDelete}
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <MaterialIcons
        name={searchQuery.trim() ? 'search-off' : 'note-add'}
        size={64}
        color={colors.textLight}
      />
      <Text style={styles.emptyStateTitle}>
        {searchQuery.trim() ? 'No notes found' : 'No notes yet'}
      </Text>
      <Text style={styles.emptyStateText}>
        {searchQuery.trim()
          ? 'Try a different search term.'
          : 'Create your first note to get started.'}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Notes</Text>
        <Text style={styles.headerSubtitle}>Everything you have written, in one place.</Text>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <MaterialIcons name="search" size={20} color={colors.textLight} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search notes..."
            placeholderTextColor={colors.placeholder}
            value={searchQuery}
            onChangeText={(value) => {
              void handleSearch(value);
            }}
            autoCorrect={false}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => void handleSearch('')}>
              <MaterialIcons name="close" size={18} color={colors.textLight} />
            </TouchableOpacity>
          ) : null}
        </View>
        {shareSuccess ? <Text style={styles.successText}>{shareSuccess}</Text> : null}
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
      </View>

      {isLoading && visibleNotes.length === 0 ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={visibleNotes}
          renderItem={renderNoteCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.listContent,
            visibleNotes.length === 0 && styles.listContentEmpty,
          ]}
          ListEmptyComponent={renderEmptyState}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => void handleRefresh()} />
          }
          onEndReached={() => {
            void handleLoadMore();
          }}
          onEndReachedThreshold={0.35}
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
  searchContainer: {
    backgroundColor: colors.background,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.inputBackground,
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 46,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: colors.textPrimary,
  },
  errorText: {
    color: colors.danger,
    marginTop: 10,
    fontSize: 13,
  },
  successText: {
    color: colors.success,
    marginTop: 10,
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
    paddingVertical: 80,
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

export default HomeScreen;
