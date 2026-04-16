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
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import ShareDialog from '../../components/ShareDialog';
import { Note, Share } from '../../types';
import { formatTimestamp } from '../../utils/date';
import { colors } from '../../constants/colors';
import { useNotes } from '../../context/NotesContext';
import { useAuth } from '../../context/AuthContext';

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
  const {
    createNote,
    updateNote,
    getNote,
    shareNote,
    fetchNoteShares,
    updateSharePermission,
    revokeShare,
  } = useNotes();
  const { user } = useAuth();
  const [currentNote, setCurrentNote] = useState<Note | null>(note ?? null);
  const [title, setTitle] = useState(note?.title || '');
  const [content, setContent] = useState(note?.content || '');
  const [isSaving, setIsSaving] = useState(false);
  const [isHydrating, setIsHydrating] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [shares, setShares] = useState<Share[]>([]);
  const [isSharesLoading, setIsSharesLoading] = useState(false);
  const [isShareActionLoading, setIsShareActionLoading] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);
  const [shareSuccess, setShareSuccess] = useState<string | null>(null);
  const [isShareDialogVisible, setIsShareDialogVisible] = useState(false);
  const isReadOnlySharedNote = currentNote?.sharePermission === 'VIEWER';
  const isOwner = currentNote?.userId === user?.id;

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

  useEffect(() => {
    if (!currentNote?.id || !isOwner) {
      setShares([]);
      setShareError(null);
      setShareSuccess(null);
      return;
    }

    let active = true;
    setIsSharesLoading(true);
    setShareError(null);

    void fetchNoteShares(currentNote.id)
      .then((loadedShares) => {
        if (active) {
          setShares(loadedShares);
        }
      })
      .catch(() => {
        if (active) {
          setShareError('Unable to load sharing details right now.');
        }
      })
      .finally(() => {
        if (active) {
          setIsSharesLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [currentNote?.id, fetchNoteShares, isOwner]);

  const wordCount = useMemo(() => {
    if (!content.trim()) return 0;
    return content.trim().split(/\s+/).length;
  }, [content]);

  const detailTimestamp =
    currentNote?.updatedAt ?? currentNote?.createdAt ?? new Date().toISOString();

  const showNativeAlert = (titleText: string, message: string) => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.alert(message);
      return;
    }
    Alert.alert(titleText, message);
  };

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
        const updated = await updateNote(currentNote.id, {
          title: title.trim(),
          content: content.trim(),
        });
        setCurrentNote((previous) =>
          previous?.sharePermission
            ? { ...updated, sharePermission: previous.sharePermission }
            : updated
        );
        navigation.goBack();
      } else {
        const created = await createNote(title.trim(), content.trim());
        setCurrentNote(created);
        navigation.goBack();
        return;
      }
      setHasChanges(false);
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

  const handleShareSubmit = async (email: string, permission: 'VIEWER' | 'EDITOR') => {
    if (!currentNote?.id) {
      return;
    }

    setIsShareActionLoading(true);
    setShareError(null);
    setShareSuccess(null);

    try {
      await shareNote(currentNote.id, email, permission);
      const updatedShares = await fetchNoteShares(currentNote.id);
      setShares(updatedShares);
      setCurrentNote((previous) =>
        previous ? { ...previous, shareCount: updatedShares.length } : previous
      );
      setIsShareDialogVisible(false);
      setShareSuccess(`Shared with ${email}.`);
      showNativeAlert('Shared', `The note was shared with ${email}.`);
    } catch {
      setShareError('Unable to share this note right now.');
    } finally {
      setIsShareActionLoading(false);
    }
  };

  const handlePermissionChange = async (shareId: string, permission: 'VIEWER' | 'EDITOR') => {
    if (!currentNote?.id) {
      return;
    }

    setIsShareActionLoading(true);
    setShareError(null);
    setShareSuccess(null);

    try {
      const updatedShare = await updateSharePermission(currentNote.id, shareId, permission);
      setShares((previous) =>
        previous.map((share) => (share.id === shareId ? updatedShare : share))
      );
      setShareSuccess(`Access updated to ${permission.toLowerCase()}.`);
    } catch {
      setShareError('Unable to update sharing permission.');
    } finally {
      setIsShareActionLoading(false);
    }
  };

  const handleRevokeShare = (share: Share) => {
    const performRevoke = async () => {
      if (!currentNote?.id) {
        return;
      }

      setIsShareActionLoading(true);
      setShareError(null);
      setShareSuccess(null);
      try {
        await revokeShare(currentNote.id, share.id);
        setShares((previous) => previous.filter((item) => item.id !== share.id));
        setCurrentNote((previous) =>
          previous ? { ...previous, shareCount: Math.max(0, previous.shareCount - 1) } : previous
        );
        setShareSuccess(`Removed access for ${share.sharedWithEmail ?? 'recipient'}.`);
      } catch {
        setShareError('Unable to revoke sharing right now.');
      } finally {
        setIsShareActionLoading(false);
      }
    };

    const message = `Remove access for ${share.sharedWithEmail ?? 'this recipient'}?`;
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      if (window.confirm(message)) {
        void performRevoke();
      }
      return;
    }

    Alert.alert('Revoke share?', message, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Revoke', style: 'destructive', onPress: () => void performRevoke() },
    ]);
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

        <View style={styles.heroCard}>
          <Text style={styles.sectionLabel}>Title</Text>
          <TextInput
            style={styles.titleInput}
            placeholder="Note Title"
            placeholderTextColor={colors.placeholder}
            value={title}
            onChangeText={setTitle}
            autoFocus={!note}
            editable={!isHydrating && !isReadOnlySharedNote}
          />

          <View style={styles.metadataRow}>
            <View style={styles.metaPill}>
              <MaterialIcons name="schedule" size={14} color={colors.textSecondary} />
              <Text style={styles.metaPillText}>{formatTimestamp(detailTimestamp)}</Text>
            </View>
            <View style={styles.metaPill}>
              <MaterialIcons name="notes" size={14} color={colors.textSecondary} />
              <Text style={styles.metaPillText}>{wordCount} words</Text>
            </View>
            {currentNote?.shareCount ? (
              <View style={styles.metaPill}>
                <MaterialIcons name="share" size={14} color={colors.primary} />
                <Text style={[styles.metaPillText, styles.metaPillTextAccent]}>
                  Shared {currentNote.shareCount}
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.editorCard}>
          <View style={styles.editorHeader}>
            <Text style={styles.sectionLabel}>Description</Text>
            <Text style={styles.editorHint}>Plain text note</Text>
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
        </View>

        {currentNote && isOwner ? (
          <View style={styles.shareCard}>
            <View style={styles.shareHeader}>
              <View style={styles.shareHeaderText}>
                <Text style={styles.sectionLabel}>Sharing</Text>
                <Text style={styles.shareSubtitle}>
                  Control who can view or edit this note.
                </Text>
              </View>
              <TouchableOpacity
                style={styles.addShareButton}
                onPress={() => {
                  setShareError(null);
                  setShareSuccess(null);
                  setIsShareDialogVisible(true);
                }}
                disabled={isShareActionLoading}
              >
                <MaterialIcons name="person-add-alt-1" size={18} color={colors.textWhite} />
                <Text style={styles.addShareText}>Add</Text>
              </TouchableOpacity>
            </View>

            {shareSuccess ? <Text style={styles.shareSuccess}>{shareSuccess}</Text> : null}
            {shareError ? <Text style={styles.shareError}>{shareError}</Text> : null}

            {isSharesLoading ? (
              <View style={styles.shareLoadingRow}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={styles.shareLoadingText}>Loading current shares…</Text>
              </View>
            ) : shares.length > 0 ? (
              shares.map((share) => (
                <View key={share.id} style={styles.shareRow}>
                  <View style={styles.shareIdentity}>
                    <View style={styles.shareAvatar}>
                      <MaterialIcons name="mail-outline" size={18} color={colors.primary} />
                    </View>
                    <View style={styles.shareMeta}>
                      <Text style={styles.shareEmail}>
                        {share.sharedWithEmail ?? 'Shared user'}
                      </Text>
                      <Text style={styles.shareCreatedAt}>
                        Since {formatTimestamp(share.createdAt)}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.shareActions}>
                    <View style={styles.permissionToggleRow}>
                      <TouchableOpacity
                        style={[
                          styles.permissionToggle,
                          share.permission === 'VIEWER' && styles.permissionToggleActive,
                        ]}
                        disabled={isShareActionLoading}
                        onPress={() => {
                          void handlePermissionChange(share.id, 'VIEWER');
                        }}
                      >
                        <Text
                          style={[
                            styles.permissionToggleText,
                            share.permission === 'VIEWER' && styles.permissionToggleTextActive,
                          ]}
                        >
                          Viewer
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          styles.permissionToggle,
                          share.permission === 'EDITOR' && styles.permissionToggleActive,
                        ]}
                        disabled={isShareActionLoading}
                        onPress={() => {
                          void handlePermissionChange(share.id, 'EDITOR');
                        }}
                      >
                        <Text
                          style={[
                            styles.permissionToggleText,
                            share.permission === 'EDITOR' && styles.permissionToggleTextActive,
                          ]}
                        >
                          Editor
                        </Text>
                      </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                      style={styles.revokeButton}
                      disabled={isShareActionLoading}
                      onPress={() => handleRevokeShare(share)}
                    >
                      <MaterialIcons name="person-remove" size={16} color={colors.danger} />
                      <Text style={styles.revokeText}>Revoke</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.shareEmptyState}>
                <MaterialIcons name="groups" size={28} color={colors.textLight} />
                <Text style={styles.shareEmptyTitle}>No active shares yet</Text>
                <Text style={styles.shareEmptyText}>
                  Add a collaborator to share this note from here.
                </Text>
              </View>
            )}
          </View>
        ) : null}
      </ScrollView>
      <ShareDialog
        visible={isShareDialogVisible}
        isLoading={isShareActionLoading}
        error={shareError}
        onClose={() => {
          setShareError(null);
          setIsShareDialogVisible(false);
        }}
        onSubmit={handleShareSubmit}
      />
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
    paddingBottom: 120,
  },
  hydration: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  hydrationText: {
    marginLeft: 10,
    color: colors.textSecondary,
  },
  readOnlyBanner: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: colors.inputBackground,
    marginBottom: 16,
  },
  readOnlyText: {
    color: colors.textSecondary,
  },
  heroCard: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    backgroundColor: colors.background,
    padding: 20,
    marginBottom: 18,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: colors.textSecondary,
    marginBottom: 10,
  },
  titleInput: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 18,
  },
  metadataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.inputBackground,
    marginRight: 10,
    marginBottom: 8,
  },
  metaPillText: {
    marginLeft: 6,
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  metaPillTextAccent: {
    color: colors.primary,
  },
  editorCard: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    backgroundColor: colors.background,
    padding: 18,
  },
  editorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  editorHint: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  contentInput: {
    fontSize: 16,
    color: colors.textPrimary,
    minHeight: 400,
    lineHeight: 24,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: colors.backgroundLight,
  },
  shareCard: {
    marginTop: 18,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    backgroundColor: colors.background,
    padding: 18,
  },
  shareHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  shareHeaderText: {
    flex: 1,
    marginRight: 12,
  },
  shareSubtitle: {
    color: colors.textSecondary,
    lineHeight: 20,
  },
  addShareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  addShareText: {
    marginLeft: 6,
    color: colors.textWhite,
    fontWeight: '700',
  },
  shareSuccess: {
    color: colors.success,
    marginBottom: 10,
  },
  shareError: {
    color: colors.danger,
    marginBottom: 10,
  },
  shareLoadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  shareLoadingText: {
    marginLeft: 10,
    color: colors.textSecondary,
  },
  shareRow: {
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  shareIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  shareAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#EEF0FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  shareMeta: {
    flex: 1,
  },
  shareEmail: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  shareCreatedAt: {
    marginTop: 4,
    fontSize: 13,
    color: colors.textSecondary,
  },
  shareActions: {
    marginTop: 12,
  },
  permissionToggleRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  permissionToggle: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: colors.inputBackground,
    marginRight: 8,
  },
  permissionToggleActive: {
    borderColor: colors.primary,
    backgroundColor: '#EEF0FF',
  },
  permissionToggleText: {
    fontWeight: '600',
    color: colors.textSecondary,
  },
  permissionToggleTextActive: {
    color: colors.primary,
  },
  revokeButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FFD7D7',
    backgroundColor: '#FFF5F5',
  },
  revokeText: {
    marginLeft: 6,
    color: colors.danger,
    fontWeight: '700',
  },
  shareEmptyState: {
    alignItems: 'center',
    paddingVertical: 18,
  },
  shareEmptyTitle: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  shareEmptyText: {
    marginTop: 6,
    textAlign: 'center',
    color: colors.textSecondary,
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
