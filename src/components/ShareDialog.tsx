import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Input from './Input';
import Button from './Button';
import { colors } from '../constants/colors';

interface ShareDialogProps {
  visible: boolean;
  isLoading: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (email: string, permission: 'VIEWER' | 'EDITOR') => Promise<void>;
}

const ShareDialog: React.FC<ShareDialogProps> = ({
  visible,
  isLoading,
  error,
  onClose,
  onSubmit,
}) => {
  const [email, setEmail] = useState('');
  const [permission, setPermission] = useState<'VIEWER' | 'EDITOR'>('VIEWER');
  const [fieldError, setFieldError] = useState('');

  useEffect(() => {
    if (!visible) {
      setEmail('');
      setPermission('VIEWER');
      setFieldError('');
    }
  }, [visible]);

  const handleSubmit = async () => {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setFieldError('Enter a valid email address');
      return;
    }

    setFieldError('');
    await onSubmit(trimmedEmail, permission);
  };

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.center}
        >
          <View style={styles.card}>
            <View style={styles.header}>
              <View style={styles.iconWrap}>
                <MaterialIcons name="share" size={22} color={colors.primary} />
              </View>
              <TouchableOpacity onPress={onClose} style={styles.closeButton} disabled={isLoading}>
                <MaterialIcons name="close" size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.title}>Share note</Text>
            <Text style={styles.subtitle}>
              Invite someone by email and choose how much access they should have.
            </Text>

            <Input
              label="Recipient email"
              placeholder="friend@example.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              icon="email"
              error={fieldError}
            />

            <Text style={styles.permissionLabel}>Permission</Text>
            <View style={styles.permissionRow}>
              <TouchableOpacity
                style={[
                  styles.permissionChip,
                  permission === 'VIEWER' && styles.permissionChipActive,
                ]}
                onPress={() => setPermission('VIEWER')}
                disabled={isLoading}
              >
                <Text
                  style={[
                    styles.permissionText,
                    permission === 'VIEWER' && styles.permissionTextActive,
                  ]}
                >
                  Viewer
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.permissionChip,
                  permission === 'EDITOR' && styles.permissionChipActive,
                ]}
                onPress={() => setPermission('EDITOR')}
                disabled={isLoading}
              >
                <Text
                  style={[
                    styles.permissionText,
                    permission === 'EDITOR' && styles.permissionTextActive,
                  ]}
                >
                  Editor
                </Text>
              </TouchableOpacity>
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <View style={styles.actions}>
              <Button
                title="Cancel"
                onPress={onClose}
                variant="secondary"
                disabled={isLoading}
                style={styles.actionButton}
              />
              <Button
                title="Share"
                onPress={() => {
                  void handleSubmit();
                }}
                loading={isLoading}
                style={styles.actionButton}
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  center: {
    width: '100%',
  },
  card: {
    backgroundColor: colors.background,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.inputBackground,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 6,
    marginBottom: 18,
    lineHeight: 20,
  },
  permissionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  permissionRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  permissionChip: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.inputBackground,
    paddingVertical: 12,
    alignItems: 'center',
  },
  permissionChipActive: {
    borderColor: colors.primary,
    backgroundColor: '#EEF0FF',
  },
  permissionText: {
    color: colors.textSecondary,
    fontWeight: '600',
  },
  permissionTextActive: {
    color: colors.primary,
  },
  errorText: {
    color: colors.danger,
    textAlign: 'center',
    marginBottom: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
  },
});

export default ShareDialog;
