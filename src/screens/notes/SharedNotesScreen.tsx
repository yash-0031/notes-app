import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Image,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SharedNote } from '../../types';
import { mockSharedNotes, formatTimestamp } from '../../utils/mockData';
import { colors } from '../../constants/colors';
const SharedNotesScreen = () => {
  const [sharedNotes, setSharedNotes] = useState<SharedNote[]>(mockSharedNotes);
  const [searchQuery, setSearchQuery] = useState('');
  const filteredNotes = useMemo(() => {
    if (!searchQuery.trim()) return sharedNotes;
    
    const query = searchQuery.toLowerCase();
    return sharedNotes.filter(
      item =>
        item.sharedWith.name.toLowerCase().includes(query) ||
        item.note.title.toLowerCase().includes(query)
    );
  }, [sharedNotes, searchQuery]);
  const handleStopSharing = (sharedNoteId: string) => {
    const updatedNotes = sharedNotes.filter(note => note.id !== sharedNoteId);
    setSharedNotes(updatedNotes);
  };
  const renderAvatar = (user: { name: string; avatar?: string }) => {
    if (user.avatar) {
      return (
        <Image
          source={{ uri: user.avatar }}
          style={styles.avatar}
        />
      );
    }
    
    const initials = user.name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
    
    return (
      <View style={[styles.avatar, styles.avatarInitials]}>
        <Text style={styles.avatarText}>{initials}</Text>
      </View>
    );
  };
  const renderSharedNote = ({ item }: { item: SharedNote }) => (
    <View style={styles.noteCard}>
      <View style={styles.noteHeader}>
        {renderAvatar(item.sharedWith)}
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{item.sharedWith.name}</Text>
          <Text style={styles.sharedTime}>
            Shared {formatTimestamp(item.sharedAt)}
          </Text>
        </View>
      </View>
      <View style={styles.noteContent}>
        <Text style={styles.noteTitle} numberOfLines={2}>
          {item.note.title}
        </Text>
        <Text style={styles.notePreview} numberOfLines={2}>
          {item.note.content}
        </Text>
      </View>
      <TouchableOpacity
        style={styles.stopSharingButton}
        onPress={() => handleStopSharing(item.id)}
      >
        <MaterialIcons name="person-remove" size={18} color={colors.danger} />
        <Text style={styles.stopSharingText}>Stop Sharing</Text>
      </TouchableOpacity>
    </View>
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
        <Text style={styles.emptyStateTitle}>No shared notes</Text>
        <Text style={styles.emptyStateText}>
          Share notes with friends to see them here
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton}>
          <MaterialIcons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Shared Notes</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <MaterialIcons name="search" size={24} color={colors.textLight} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name or note..."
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
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
  },
  avatarInitials: {
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: colors.textWhite,
    fontSize: 16,
    fontWeight: '700',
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
  stopSharingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: colors.inputBackground,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.danger,
  },
  stopSharingText: {
    color: colors.danger,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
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