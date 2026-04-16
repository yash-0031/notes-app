import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Button from '../../components/Button';
import { colors } from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';

const MoreOptionsScreen = () => {
  const { user, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);

  const performLogout = React.useCallback(async () => {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);
    try {
      await logout();
    } catch {
      Alert.alert('Logout failed', 'Unable to log out right now. Please try again.');
    } finally {
      setIsLoggingOut(false);
    }
  }, [isLoggingOut, logout]);

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      const shouldLogout = typeof window !== 'undefined'
        ? window.confirm('Are you sure you want to logout?')
        : true;

      if (shouldLogout) {
        void performLogout();
      }
      return;
    }

    Alert.alert('Logout', 'Are you sure you want to logout?', [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: () => {
          void performLogout();
        },
      },
    ]);
  };

  const joinedAt = user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Unknown';
  const initials = user?.fullName
    ? user.fullName
        .split(' ')
        .map((part) => part[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'U';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.profileImageContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
        </View>

        <Text style={styles.userName}>{user?.fullName ?? 'Your profile'}</Text>
        <Text style={styles.userEmail}>{user?.email ?? ''}</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.row}>
          <MaterialIcons name="email" size={20} color={colors.primary} />
          <Text style={styles.rowText}>{user?.email ?? 'No email available'}</Text>
        </View>
        <View style={styles.row}>
          <MaterialIcons name="event" size={20} color={colors.primary} />
          <Text style={styles.rowText}>Joined {joinedAt}</Text>
        </View>
        <View style={styles.row}>
          <MaterialIcons name="shield" size={20} color={colors.primary} />
          <Text style={styles.rowText}>
            Password and profile edits are managed by the backend flow
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>About</Text>
        <Text style={styles.sectionText}>
          Notes, favorites, shared notes, and AI tools all stay in sync with your
          account.
        </Text>
      </View>

      <View style={styles.form}>
        <Button
          title={isLoggingOut ? 'Logging out...' : 'Logout'}
          onPress={handleLogout}
          variant="danger"
          style={styles.logoutButton}
          loading={isLoggingOut}
          disabled={isLoggingOut}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  profileImageContainer: {
    width: 120,
    height: 120,
    marginBottom: 16,
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 60,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 34,
    fontWeight: '700',
    color: colors.textWhite,
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  userEmail: {
    marginTop: 6,
    fontSize: 14,
    color: colors.textSecondary,
  },
  card: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  rowText: {
    marginLeft: 10,
    fontSize: 15,
    color: colors.textPrimary,
    flex: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  sectionText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  form: {
    marginBottom: 24,
  },
  logoutButton: {
    marginBottom: 12,
  },
});

export default MoreOptionsScreen;
