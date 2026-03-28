import React, { useState, useMemo, useEffect } from 'react';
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
} from 'react-native';
import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { HomeStackParamList, Note } from '../../types';
import { formatTimestamp } from '../../utils/mockData';
import Button from '../../components/Button';
import { colors } from '../../constants/colors';

type CreateNoteScreenNavigationProp = StackNavigationProp<HomeStackParamList, 'CreateNote'>;

type CreateNoteScreenRouteProp = RouteProp<HomeStackParamList, 'CreateNote'>;

interface CreateNoteScreenProps {
  navigation: CreateNoteScreenNavigationProp;
  route: CreateNoteScreenRouteProp;
}
const CreateNoteScreen: React.FC<CreateNoteScreenProps> = ({ navigation, route }) => {
  const { note } = route.params || {};
  const isEditMode = note !== undefined;
  const [title, setTitle] = useState(note?.title || '');
  const [content, setContent] = useState(note?.content || '');
  const [category, setCategory] = useState(note?.category || 'Science');
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const categories: Array<Note['category']> = [
    'Science',
    'Humanities',
    'Technology',
    'Arts',
    'Other',
  ];
  useEffect(() => {
    const changed = title !== (note?.title || '') || content !== (note?.content || '');
    setHasChanges(changed);
  }, [title, content, note]);
  const wordCount = useMemo(() => {
    if (!content.trim()) return 0;
    return content.trim().split(/\s+/).length;
  }, [content]);
  const handleSave = () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }
    if (!content.trim()) {
      Alert.alert('Error', 'Please enter some content');
      return;
    }
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      // In a real app, save to backend
      console.log('Saving note:', { title, content, category });
      navigation.goBack();
    }, 1000);
  };
  const handleCancel = () => {
    if (hasChanges === true) {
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
  const handleCategorySelect = (selectedCategory: Note['category']) => {
    setCategory(selectedCategory);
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
          <Text style={[styles.saveButton, !title.trim() && styles.saveButtonDisabled]}>
            Save
          </Text>
        </TouchableOpacity>
      </View>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <TextInput
          style={styles.titleInput}
          placeholder="Note Title"
          placeholderTextColor={colors.placeholder}
          value={title}
          onChangeText={setTitle}
          autoFocus={isEditMode === false}
        />
        <View style={styles.metadata}>
          <Text style={styles.dateText}>
            {note ? formatTimestamp(note.updatedAt) : 'Just now'}
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoryScroll}
          >
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryChip,
                  category === cat && styles.categoryChipActive,
                ]}
                onPress={() => handleCategorySelect(cat)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    category === cat && styles.categoryTextActive,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
        <TextInput
          style={styles.contentInput}
          placeholder="Start writing your note..."
          placeholderTextColor={colors.placeholder}
          value={content}
          onChangeText={setContent}
          multiline={true}
          textAlignVertical="top"
        />
        <View style={styles.footer}>
          <Text style={styles.wordCount}>{wordCount} words</Text>
          <View style={styles.formattingToolbar}>
            <TouchableOpacity style={styles.formatButton}>
              <Text style={styles.formatButtonText}>B</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.formatButton}>
              <Text style={[styles.formatButtonText, styles.italicText]}>I</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.formatButton}>
              <Text style={styles.formatButtonText}>•</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.formatButton}>
              <Text style={styles.formatButtonText}>"</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
      {isSaving === true ? (
        <View style={styles.loadingOverlay}>
          <Text style={styles.savingText}>Saving...</Text>
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex:1,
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
  titleInput: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 16,
  },
  metadata: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  dateText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginRight: 16,
  },
  categoryScroll: {
    flex: 1,
  },
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: colors.inputBackground,
    marginRight: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  categoryTextActive: {
    color: colors.textWhite,
  },
  contentInput: {
    fontSize: 18,
    color: colors.textPrimary,
    lineHeight: 28,
    minHeight: 400,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.background,
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  wordCount: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 12,
    textAlign: 'center',
  },
  formattingToolbar: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  formatButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.inputBackground,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 8,
  },
  formatButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  italicText: {
    fontStyle: 'italic',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  savingText: {
    color: colors.textWhite,
    fontSize: 18,
    fontWeight: '600',
  },
});

export default CreateNoteScreen;