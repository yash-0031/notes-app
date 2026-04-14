import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Note } from '../../types';
import { formatTimestamp } from '../../utils/date';
import { colors } from '../../constants/colors';
import { useNotes } from '../../context/NotesContext';

const SharedNotesScreen = () => {
  const navigation = useNavigation<any>();
  const { sharedNotes, isLoading, error, fetchSharedNotes } = useNotes();
  const [searchQuery, setSearchQuery] = useState('');

  useFocusEffect(
    useCallback(() => {
      void fetchSharedNotes().catch(() => undefined);
    }, [fetchSharedNotes])
  );

  useEffect(() => {
    if (error) {
      Alert.alert('Shared notes error', error);
    }
  }, [error]);

  const filteredNotes = useMemo(() => {
    if (!searchQuery.trim()) return sharedNotes;

    const query = searchQuery.toLowerCase();
    return sharedNotes.filter(
      (item) =>
        item.title.toLowerCase().includes(query) ||
        (item.content ?? '').toLowerCase().includes(query)
    );
  }, [sharedNotes, searchQuery]);

  const openSharedNote = useCallback(
    (note: Note) => {
      navigation.navigate('Home' as never, {
        screen: 'CreateNote',
        params: { note },
      } as never);
    },
    [navigation]
  );

  const renderSharedNote = ({ item }: { item: Note }) => (
    <TouchableOpacity style={styles.noteCard} onPress={() => openSharedNote(item)}>
      <View style={styles.noteHeader}>
        <View style={styles.avatarInitials}>
          <MaterialIcons name="share" size={18} color={colors.textWhite} />
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>Shared note</Text>
          <Text style={styles.sharedTime}>
            Opened {formatTimestamp(item.updatedAt ?? item.createdAt)}
          </Text>
        </View>
      </View>
      <View style={styles.noteContent}>
        <Text style={styles.noteTitle} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.notePreview} numberOfLines={3}>
          {item.content ?? 'Tap to load the full note.'}
        </Text>
      </View>
      <View style={styles.openRow}>
        <Text style={styles.openText}>Open note</Text>
        <MaterialIcons name="chevron-right" size={20} color={colors.primary} />
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => {
    if (searchQuery.trim()) {
      return (
        <View style={styles.emptyState}>
          <MaterialIcons name="search-off" size={64} color={colors.textLight} />
          <Text style={styles.emptyStateTitle}>No results found</Text>
          <Text style={styles.emptyStateText}>
            Try a different search term
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.emptyState}>
        <MaterialIcons name="share" size={64} color={colors.textLight} />
        <Text style={styles.emptyStateTitle}>
          {isLoading ? 'Loading shared notes' : 'No shared notes'}
        </Text>
        <Text style={styles.emptyStateText}>
          {isLoading ? 'Pulling in notes shared with you.' : 'Shared notes will appear here.'}
        </Text>
        {isLoading ? <ActivityIndicator color={colors.primary} /> : null}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.backButton}>
          <MaterialIcons name="share" size={24} color={colors.textPrimary} />
        </View>
        <Text style={styles.headerTitle}>Shared Notes</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <MaterialIcons name="search" size={24} color={colors.textLight} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by title or content..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor={colors.placeholder}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <MaterialIcons name="close" size={20} color={colors.textLight} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <FlatList
        data={filteredNotes}
        renderItem={renderSharedNote}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background,
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  placeholder: {
    width: 40,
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
    paddingHorizontal: 16,
    height: 44,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: colors.textPrimary,
  },
  listContent: {
    padding: 16,
  },
  noteCard: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  noteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarInitials: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  sharedTime: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  noteContent: {
    marginBottom: 12,
  },
  noteTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 6,
  },
  notePreview: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  openRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 10,
  },
  openText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '600',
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
  },
});

export default SharedNotesScreen;
