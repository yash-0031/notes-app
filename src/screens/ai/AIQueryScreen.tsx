import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { QueryIndexStatus, QuerySource } from '../../types';
import SourceCard from '../../components/SourceCard';
import { colors } from '../../constants/colors';
import { extractApiErrorMessage } from '../../utils/errors';
import { useNotes } from '../../context/NotesContext';
import apiClient from '../../services/api';

interface QueryHistoryItem {
  timestamp: number;
  question: string;
  answer: string;
  sources: QuerySource[];
}

const suggestedQuestions = [
  'What are my key takeaways from last week?',
  'Summarize my project notes',
  'What deadlines are coming up?',
];

const AIQueryScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { queryNotes } = useNotes();
  const [question, setQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentAnswer, setCurrentAnswer] = useState<string | null>(null);
  const [currentSources, setCurrentSources] = useState<QuerySource[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<QueryHistoryItem[]>([]);
  const [indexStatus, setIndexStatus] = useState<QueryIndexStatus | null>(null);
  const [isIndexLoading, setIsIndexLoading] = useState(true);
  const [indexError, setIndexError] = useState<string | null>(null);

  const trimmedQuestion = question.trim();
  const canAsk =
    trimmedQuestion.length >= 3 &&
    !isLoading &&
    !!indexStatus?.isReady &&
    !isIndexLoading &&
    !indexError;
  const isNoNotesResponse = useMemo(() => {
    if (!currentAnswer) return false;
    const lower = currentAnswer.toLowerCase();
    return (
      lower.includes("don't have any notes yet") ||
      lower.includes('create some notes first') ||
      lower.includes("couldn't find any relevant information")
    );
  }, [currentAnswer]);

  useEffect(() => {
    let active = true;

    const loadStatus = async () => {
      if (active) {
        setIsIndexLoading(true);
      }

      try {
        const response = await apiClient.get<{
          total_notes: number;
          indexed_notes: number;
          pending_notes: number;
          is_ready: boolean;
          search_window_limit: number;
          accessible_total_notes: number;
        }>('/query/status');

        if (!active) {
          return;
        }

        setIndexStatus({
          totalNotes: response.data.total_notes,
          indexedNotes: response.data.indexed_notes,
          pendingNotes: response.data.pending_notes,
          isReady: response.data.is_ready,
          searchWindowLimit: response.data.search_window_limit,
          accessibleTotalNotes: response.data.accessible_total_notes,
        });
        setIndexError(null);
      } catch (statusError) {
        if (!active) {
          return;
        }
        setIndexError(extractApiErrorMessage(statusError, 'Unable to check AI indexing status.'));
      } finally {
        if (active) {
          setIsIndexLoading(false);
        }
      }
    };

    void loadStatus();

    const intervalId = setInterval(() => {
      void loadStatus();
    }, 5000);

    return () => {
      active = false;
      clearInterval(intervalId);
    };
  }, []);

  const handleAsk = async (nextQuestion?: string) => {
    const askedQuestion = (nextQuestion ?? question).trim();
    if (askedQuestion.length < 3) {
      setError('Question must be at least 3 characters.');
      return;
    }

    Keyboard.dismiss();
    setIsLoading(true);
    setError(null);
    setCurrentAnswer(null);
    setCurrentSources([]);

    try {
      const response = await queryNotes(askedQuestion, 5);
      const sources = response.sources;
      setCurrentAnswer(response.answer);
      setCurrentSources(sources);
      setHistory((previous) => [
        {
          timestamp: Date.now(),
          question: askedQuestion,
          answer: response.answer,
          sources,
        },
        ...previous,
      ]);
      setQuestion('');
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Failed to process your question. Please try again.'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestedQuestion = (suggestedQuestion: string) => {
    setQuestion(suggestedQuestion);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <Text style={styles.title}>Ask Your Notes</Text>
          <Text style={styles.subtitle}>
            Search across your notes and get answers grounded in what you already wrote.
          </Text>
        </View>

        <View style={styles.queryCard}>
          <View style={styles.indexCard}>
            <View style={styles.indexHeader}>
              <Text style={styles.sectionLabel}>AI Index</Text>
              {isIndexLoading ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <View
                  style={[
                    styles.indexBadge,
                    indexStatus?.isReady ? styles.indexBadgeReady : styles.indexBadgePending,
                  ]}
                >
                  <Text
                    style={[
                      styles.indexBadgeText,
                      indexStatus?.isReady
                        ? styles.indexBadgeTextReady
                        : styles.indexBadgeTextPending,
                    ]}
                  >
                    {indexStatus?.isReady ? 'Ready' : 'Indexing'}
                  </Text>
                </View>
              )}
            </View>

            {indexError ? (
              <Text style={styles.indexError}>{indexError}</Text>
            ) : indexStatus ? (
              <>
                <Text style={styles.indexText}>
                  {indexStatus.totalNotes === 0
                    ? 'Create some notes first so AI can build its search index.'
                    : indexStatus.isReady
                      ? `Indexed ${indexStatus.indexedNotes} of ${indexStatus.totalNotes} notes in your latest ${indexStatus.searchWindowLimit} accessible notes. You can ask questions now.`
                      : `Indexed ${indexStatus.indexedNotes} of ${indexStatus.totalNotes} notes in your latest ${indexStatus.searchWindowLimit} accessible notes. Please wait until indexing completes.`}
                </Text>
                {indexStatus.accessibleTotalNotes > indexStatus.totalNotes ? (
                  <Text style={styles.indexHint}>
                    AI currently searches your latest {indexStatus.searchWindowLimit} accessible
                    notes out of {indexStatus.accessibleTotalNotes} total.
                  </Text>
                ) : null}
                {indexStatus.totalNotes > 0 ? (
                  <View style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${Math.max(
                            8,
                            Math.round(
                              (indexStatus.indexedNotes / indexStatus.totalNotes) * 100
                            )
                          )}%`,
                        },
                      ]}
                    />
                  </View>
                ) : null}
              </>
            ) : null}
          </View>

          <Text style={styles.sectionLabel}>Your question</Text>
          <TextInput
            style={styles.input}
            placeholder="Ask anything about your notes..."
            placeholderTextColor={colors.placeholder}
            value={question}
            onChangeText={setQuestion}
            multiline
            textAlignVertical="top"
            editable={!isLoading && !!indexStatus?.isReady}
          />

          <TouchableOpacity
            style={[styles.askButton, !canAsk && styles.askButtonDisabled]}
            onPress={() => handleAsk()}
            disabled={!canAsk}
            activeOpacity={0.85}
          >
            {isLoading ? (
              <ActivityIndicator color={colors.textWhite} />
            ) : (
              <Text style={styles.askButtonText}>Ask</Text>
            )}
          </TouchableOpacity>
        </View>

        {!currentAnswer && !error && !isLoading ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Try a prompt</Text>
            <Text style={styles.emptyText}>
              Ask anything about your notes. I’ll search through them and answer from the
              most relevant chunks.
            </Text>
            <View style={styles.suggestionList}>
              {suggestedQuestions.map((item) => (
                <TouchableOpacity
                  key={item}
                  style={styles.suggestionChip}
                  onPress={() => handleSuggestedQuestion(item)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.suggestionText}>{item}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : null}

        {isLoading ? (
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingTitle}>Searching through your notes...</Text>
            <Text style={styles.loadingText}>This can take a few seconds.</Text>
          </View>
        ) : null}

        {error ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorTitle}>Unable to answer right now</Text>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => handleAsk()}
              activeOpacity={0.85}
              disabled={!trimmedQuestion}
            >
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {currentAnswer ? (
          <View style={styles.answerCard}>
            <View style={styles.answerHeader}>
              <Text style={styles.answerLabel}>AI Answer</Text>
              {isNoNotesResponse ? (
                <TouchableOpacity
                  style={styles.notesButton}
                  onPress={() => navigation.navigate('Home')}
                  activeOpacity={0.85}
                >
                  <Text style={styles.notesButtonText}>Go to Notes</Text>
                </TouchableOpacity>
              ) : null}
            </View>
            <Text style={styles.answerText} selectable>
              {currentAnswer}
            </Text>
          </View>
        ) : null}

        {currentSources.length > 0 ? (
          <View style={styles.sourcesSection}>
            <Text style={styles.sectionLabel}>Sources ({currentSources.length})</Text>
            {currentSources.map((source) => (
              <SourceCard key={source.noteId} source={source} />
            ))}
          </View>
        ) : currentAnswer ? (
          <View style={styles.noSourcesCard}>
            <Text style={styles.noSourcesTitle}>No sources returned</Text>
            <Text style={styles.noSourcesText}>
              The model answered, but the backend did not return source chunks for this query.
            </Text>
          </View>
        ) : null}

        {history.length > 0 ? (
          <View style={styles.historySection}>
            <Text style={styles.sectionLabel}>Previous questions</Text>
            {history.slice(0, 5).map((item) => (
              <TouchableOpacity
                key={`${item.timestamp}-${item.question}`}
                style={styles.historyItem}
                onPress={() => handleAsk(item.question)}
                activeOpacity={0.85}
              >
                <Text style={styles.historyQuestion} numberOfLines={2}>
                  {item.question}
                </Text>
                <Text style={styles.historyMeta}>{item.sources.length} sources</Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundLight,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  hero: {
    marginBottom: 16,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  queryCard: {
    backgroundColor: colors.background,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
    shadowColor: colors.shadow,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  indexCard: {
    marginBottom: 14,
    padding: 14,
    borderRadius: 16,
    backgroundColor: colors.inputBackground,
    borderWidth: 1,
    borderColor: colors.border,
  },
  indexHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  indexBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  indexBadgeReady: {
    backgroundColor: '#E8FBF4',
  },
  indexBadgePending: {
    backgroundColor: '#FFF6E8',
  },
  indexBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  indexBadgeTextReady: {
    color: colors.success,
  },
  indexBadgeTextPending: {
    color: '#B7791F',
  },
  indexText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  indexHint: {
    marginTop: 8,
    fontSize: 12,
    lineHeight: 18,
    color: colors.textLight,
  },
  indexError: {
    color: colors.danger,
    fontSize: 14,
    lineHeight: 20,
  },
  progressTrack: {
    height: 10,
    borderRadius: 999,
    backgroundColor: '#E9EDF2',
    marginTop: 12,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: colors.primary,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  input: {
    minHeight: 104,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: colors.inputBackground,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.textPrimary,
    lineHeight: 22,
  },
  askButton: {
    marginTop: 12,
    alignSelf: 'flex-end',
    paddingHorizontal: 18,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 92,
  },
  askButtonDisabled: {
    opacity: 0.5,
  },
  askButtonText: {
    color: colors.textWhite,
    fontSize: 15,
    fontWeight: '700',
  },
  emptyState: {
    backgroundColor: colors.background,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
    marginBottom: 14,
  },
  suggestionList: {
    gap: 10,
  },
  suggestionChip: {
    backgroundColor: colors.inputBackground,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  suggestionText: {
    fontSize: 14,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  loadingCard: {
    backgroundColor: colors.background,
    borderRadius: 20,
    padding: 22,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  loadingTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 12,
    marginBottom: 6,
  },
  loadingText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  errorCard: {
    backgroundColor: '#FFF3F3',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#FFD0D0',
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#B42318',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#B42318',
  },
  retryButton: {
    marginTop: 14,
    alignSelf: 'flex-start',
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  retryText: {
    color: colors.textWhite,
    fontSize: 14,
    fontWeight: '700',
  },
  answerCard: {
    backgroundColor: colors.background,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 5,
    borderLeftColor: colors.primary,
    marginBottom: 16,
  },
  answerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 10,
  },
  answerLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  notesButton: {
    backgroundColor: colors.inputBackground,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  notesButtonText: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  answerText: {
    fontSize: 15,
    lineHeight: 24,
    color: colors.textPrimary,
  },
  sourcesSection: {
    marginBottom: 16,
  },
  noSourcesCard: {
    backgroundColor: colors.background,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  noSourcesTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 6,
  },
  noSourcesText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  historySection: {
    marginBottom: 12,
  },
  historyItem: {
    backgroundColor: colors.background,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginBottom: 10,
  },
  historyQuestion: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textPrimary,
    fontWeight: '600',
    marginBottom: 6,
  },
  historyMeta: {
    fontSize: 12,
    color: colors.textSecondary,
  },
});

export default AIQueryScreen;
