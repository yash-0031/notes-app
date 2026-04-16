import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Note } from '../../types';
import { formatTimestamp } from '../../utils/date';
import { colors } from '../../constants/colors';
import { useNotes } from '../../context/NotesContext';

interface CreateNoteScreenProps {
  navigation: {
    goBack: () => void;
  };
  route: {
    params?: {
      note?: Note;
    };
  };
}

const CreateNoteScreen: React.FC<CreateNoteScreenProps> = ({ navigation, route }) => {
  const { note } = route.params || {};
  const { createNote, updateNote, getNote } = useNotes();
  const [currentNote, setCurrentNote] = useState<Note | null>(note ?? null);
  const [title, setTitle] = useState(note?.title || '');
  const [content, setContent] = useState(note?.content || '');
  const [isSaving, setIsSaving] = useState(false);
  const [isHydrating, setIsHydrating] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const isReadOnlySharedNote = currentNote?.sharePermission === 'VIEWER';

  useEffect(() => {
    setCurrentNote(note ?? null);
    setTitle(note?.title || '');
    setContent(note?.content || '');
    setHasChanges(false);
  }, [note?.id]);

  useEffect(() => {
    const changed =
      title !== (currentNote?.title || '') || content !== (currentNote?.content || '');
    setHasChanges(changed);
  }, [content, currentNote, title]);

  useEffect(() => {
    if (!currentNote?.id || currentNote.content !== undefined) {
      return;
    }

    let active = true;
    setIsHydrating(true);

    void getNote(currentNote.id)
      .then((hydrated) => {
        if (!active) {
          return;
        }

        setCurrentNote((previous) =>
          previous?.sharePermission
            ? { ...hydrated, sharePermission: previous.sharePermission }
            : hydrated
        );
        setTitle(hydrated.title);
        setContent(hydrated.content ?? '');
      })
      .catch(() => {
        if (active) {
          Alert.alert('Error', 'Unable to load the full note.');
        }
      })
      .finally(() => {
        if (active) {
          setIsHydrating(false);
        }
      });

    return () => {
      active = false;
    };
  }, [currentNote?.content, currentNote?.id, getNote]);

  const wordCount = useMemo(() => {
    if (!content.trim()) return 0;
    return content.trim().split(/\s+/).length;
  }, [content]);

  const handleSave = async () => {
    if (isHydrating) {
      return;
    }

    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    if (!content.trim()) {
      Alert.alert('Error', 'Please enter some content');
      return;
    }

    if (isReadOnlySharedNote) {
      Alert.alert('Read-only note', 'This shared note can be viewed, but not edited.');
      return;
    }

    setIsSaving(true);
    try {
      if (currentNote) {
        await updateNote(currentNote.id, {
          title: title.trim(),
          content: content.trim(),
        });
      } else {
        await createNote(title.trim(), content.trim());
      }
      navigation.goBack();
    } catch {
      Alert.alert('Error', 'Unable to save the note right now.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (hasChanges) {
      Alert.alert(
        'Discard Changes?',
        'You have unsaved changes. Are you sure you want to discard them?',
        [
          {
            text: 'Keep Editing',
            style: 'cancel',
          },
          {
            text: 'Discard',
            style: 'destructive',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } else {
      navigation.goBack();
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={handleCancel}>
          <Text style={styles.cancelButton}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleSave}>
          <Text
            style={[
              styles.saveButton,
              (!title.trim() || isHydrating || isReadOnlySharedNote) && styles.saveButtonDisabled,
            ]}
          >
            {isReadOnlySharedNote ? 'Read only' : 'Save'}
          </Text>
        </TouchableOpacity>
      </View>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {isHydrating ? (
          <View style={styles.hydration}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={styles.hydrationText}>Loading full note…</Text>
          </View>
        ) : null}

        {isReadOnlySharedNote ? (
          <View style={styles.readOnlyBanner}>
            <Text style={styles.readOnlyText}>
              This note was shared with view-only access.
            </Text>
          </View>
        ) : null}

        <TextInput
          style={styles.titleInput}
          placeholder="Note Title"
          placeholderTextColor={colors.placeholder}
          value={title}
          onChangeText={setTitle}
          autoFocus={!note}
          editable={!isHydrating && !isReadOnlySharedNote}
        />

        <View style={styles.metadata}>
          <Text style={styles.dateText}>
            {formatTimestamp(currentNote?.updatedAt ?? currentNote?.createdAt ?? new Date().toISOString())}
          </Text>
        </View>

        <TextInput
          style={styles.contentInput}
          placeholder="Start writing your note..."
          placeholderTextColor={colors.placeholder}
          value={content}
          onChangeText={setContent}
          multiline
          textAlignVertical="top"
          editable={!isHydrating && !isReadOnlySharedNote}
        />

        <View style={styles.footer}>
          <Text style={styles.wordCount}>{wordCount} words</Text>
          <Text style={styles.footerHint}>Plain text note</Text>
        </View>
      </ScrollView>
      {isSaving ? (
        <View style={styles.loadingOverlay}>
          <Text style={styles.savingText}>Saving...</Text>
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  cancelButton: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  saveButton: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: '600',
  },
  saveButtonDisabled: {
    color: colors.textLight,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 100,
  },
  hydration: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  readOnlyBanner: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: colors.inputBackground,
    marginBottom: 16,
  },
  readOnlyText: {
    color: colors.textSecondary,
  },
  hydrationText: {
    marginLeft: 10,
    color: colors.textSecondary,
  },
  titleInput: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 16,
  },
  metadata: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  dateText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginRight: 16,
  },
  contentInput: {
    fontSize: 16,
    color: colors.textPrimary,
    minHeight: 400,
    lineHeight: 24,
    textAlignVertical: 'top',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
  },
  wordCount: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  footerHint: {
    fontSize: 13,
    color: colors.textLight,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  savingText: {
    fontSize: 18,
    color: colors.primary,
    fontWeight: '600',
  },
});

export default CreateNoteScreen;
