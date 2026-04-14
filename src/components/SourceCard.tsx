import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { QuerySource } from '../types';
import { colors } from '../constants/colors';

interface SourceCardProps {
  source: QuerySource;
  onPress?: (noteId: string) => void;
}

const SourceCard: React.FC<SourceCardProps> = ({ source, onPress }) => {
  const relevancePercent = Math.max(0, Math.min(100, Math.round(source.similarityScore * 100)));

  const getRelevanceColor = (score: number) => {
    if (score >= 0.9) return colors.success;
    if (score >= 0.7) return colors.info;
    if (score >= 0.5) return colors.warning;
    return colors.textSecondary;
  };

  return (
    <TouchableOpacity
      style={styles.container}
      activeOpacity={onPress ? 0.75 : 1}
      disabled={!onPress}
      onPress={() => onPress?.(source.noteId)}
    >
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={1}>
          {source.noteTitle}
        </Text>
        <View
          style={[
            styles.badge,
            { backgroundColor: getRelevanceColor(source.similarityScore) },
          ]}
        >
          <Text style={styles.badgeText}>{relevancePercent}%</Text>
        </View>
      </View>

      <Text style={styles.chunk} numberOfLines={3}>
        "{source.chunkText}"
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginBottom: 12,
    shadowColor: colors.shadow,
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 10,
    gap: 12,
  },
  title: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  badge: {
    minWidth: 54,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    alignItems: 'center',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textWhite,
  },
  chunk: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
});

export default SourceCard;
