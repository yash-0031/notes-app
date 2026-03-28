import React, { useState, useCallback, useMemo } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput } from 'react-native'
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { StackNavigationProp } from "@react-navigation/stack";
import { HomeStackParamList, Note } from "../../types";
import { mockNotes, formatTimestamp } from '../../utils/mockData';
import NoteCard from '../../components/NoteCard';
import { colors } from "../../constants/colors";

type HomeScreenNavigationProp = StackNavigationProp<HomeStackParamList, 'HomeScreen'>;

interface HomeScreenProps {
    navigation: HomeScreenNavigationProp;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {

    const [notes, setNotes] = useState<Note[]>(mockNotes);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectNote, setSelectNote] = useState<Note | null>(null);

    const filteredNotes = useMemo(() => {
        if (!searchQuery.trim()) return notes;

        const query = searchQuery.toLowerCase();
        return notes.filter(
            note =>
                note.title.toLowerCase().includes(query) ||
                note.content.toLowerCase().includes(query)
        );
    }, [notes, searchQuery]);

    const handleNotePress = (note: Note) => {
        (navigation.navigate as any)('CreateNote', { note });
    };

    const handleToggleStar = (noteId: string) => {
        const updatedNote = notes.map(note =>
            note.id === noteId ? { ...note, isStarred: !note.isStarred } : note
        );
        setNotes(updatedNote);
    };

    const handleShare = (note: Note) => {
        console.log('Share note:', note.title);
    };

    const handleEdit = (note: Note) => {
        (navigation.navigate as any)('CreateNote', { note });
    };

    const handleDelete = (noteId: string) => {
        const updatedNotes = notes.filter(note => note.id !== noteId);
        setNotes(updatedNotes);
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

    const renderEmptyState = () => {
        if (searchQuery.trim().length > 0) {
            return (
                <View style={styles.emptyState}>
                    <MaterialIcons name="search-off" size={64} color={colors.textLight} />
                    <Text style={styles.emptyStateTitle}>No notes found</Text>
                    <Text style={styles.emptyStateText}>
                        Try a different search term
                    </Text>
                </View>
            );
        }

        return (
            <View style={styles.emptyState}>
                <MaterialIcons name="note-add" size={64} color={colors.textLight} />
                <Text style={styles.emptyStateTitle}>No notes yet</Text>
                <Text style={styles.emptyStateText}>
                    Create your first note to get started
                </Text>
                <TouchableOpacity
                    style={styles.createButton}
                    onPress={handleCreateNote}
                >
                    <Text style={styles.createButtonText}>Create First Note</Text>
                </TouchableOpacity>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>My Notes</Text>
            </View>
            <View style={styles.searchContainer}>
                <View style={styles.searchBar}>
                    <MaterialIcons name="search" size={24} color={colors.textLight} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search notes..."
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
                renderItem={renderNoteCard}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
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

export default HomeScreen;