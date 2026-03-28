import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { User } from '../../types';
import { mockCurrentUser } from '../../utils/mockData';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { colors } from '../../constants/colors';
2
const MoreOptionsScreen = () => {
  const [user, setUser] = useState<User>(mockCurrentUser);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState({
    password: '',
    confirmPassword: '',
  });
  const validatePassword = () => {
    const newErrors = { password: '', confirmPassword: '' };
    let isValid = true;

    if (password && password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
      isValid = false;
    }
    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
      isValid = false;
    }
    setErrors(newErrors);
    return isValid;
  };
  const handleSave = () => {
    if (!password && !confirmPassword) {
      Alert.alert('Info', 'Enter a new password to update');
      return;
    }
    if (validatePassword()) {
      setIsSaving(true);
      setTimeout(() => {
        setIsSaving(false);
        Alert.alert('Success', 'Password updated successfully');
        setPassword('');
        setConfirmPassword('');
      }, 1000);
    }
  };
  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            console.log('Logout');
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.profileImageContainer}>
          <Image
            source={{ uri: user.avatar }}
            style={styles.profileImage}
          />
          <TouchableOpacity style={styles.cameraOverlay}>
            <MaterialIcons name="camera-alt" size={20} color={colors.textWhite} />
          </TouchableOpacity>
        </View>

        <Text style={styles.userName}>{user.name}</Text>
      </View>
      <View style={styles.form}>
        <Input
          label="Email"
          value={user.email}
          editable={false}
          icon="email"
        />
        <Input
          label="New Password"
          placeholder="Enter new password"
          value={password}
          onChangeText={setPassword}
          icon="lock"
          secureTextEntry={!showPassword}
          rightIcon={showPassword ? 'visibility' : 'visibility-off'}
          onRightIconPress={() => setShowPassword(!showPassword)}
          error={errors.password}
        />
        <Input
          label="Confirm Password"
          placeholder="Confirm new password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          icon="lock"
          secureTextEntry={!showPassword}
          error={errors.confirmPassword}
        />
        <Button
          title="Save Changes"
          onPress={handleSave}
          loading={isSaving}
          style={styles.saveButton}
        />
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <MaterialIcons name="logout" size={20} color={colors.danger} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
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
    marginBottom: 32,
  },
  profileImageContainer: {
    width: 120,
    height: 120,
    position: 'relative',
    marginBottom: 16,
  },
  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: 60,
  },
  cameraOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: colors.background,
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  form: {
    marginBottom: 24,
  },
  saveButton: {
    marginBottom: 24,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: colors.inputBackground,
    borderWidth: 1,
    borderColor: colors.danger,
  },
  logoutText: {
    color: colors.danger,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default MoreOptionsScreen;