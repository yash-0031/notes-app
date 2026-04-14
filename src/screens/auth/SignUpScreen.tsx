import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AuthStackParamList } from '../../types';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { colors } from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';
import { extractApiErrorMessage } from '../../utils/errors';

interface SignUpScreenProps {
  navigation: StackNavigationProp<AuthStackParamList, 'SignUp'>;
}

const SignUpScreen: React.FC<SignUpScreenProps> = ({ navigation }) => {
  const { signup } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({
    fullName: '',
    email: '',
    password: '',
  });
  const [submitError, setSubmitError] = useState('');

  const validateForm = () => {
    const nextErrors = { fullName: '', email: '', password: '' };
    let isValid = true;

    if (!fullName.trim()) {
      nextErrors.fullName = 'Please enter your name';
      isValid = false;
    } else if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Name must be at least 2 characters';
      isValid = false;
    }

    if (!email.trim()) {
      nextErrors.email = 'Please enter your email';
      isValid = false;
    } else if (!email.includes('@')) {
      nextErrors.email = 'Please enter a valid email';
      isValid = false;
    }

    if (!password.trim()) {
      nextErrors.password = 'Please enter your password';
      isValid = false;
    } else if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters';
      isValid = false;
    }

    setErrors(nextErrors);
    return isValid;
  };

  const handleSignUp = async () => {
    if (!validateForm() || isLoading) {
      return;
    }

    setSubmitError('');
    setIsLoading(true);

    try {
      await signup(email.trim().toLowerCase(), password, fullName.trim());
    } catch (error) {
      setSubmitError(extractApiErrorMessage(error, 'Unable to sign up'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
            disabled={isLoading}
          >
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Create Account</Text>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.form}>
          <Input
            label="Full Name"
            placeholder="Enter your full name"
            icon="person"
            value={fullName}
            onChangeText={setFullName}
            error={errors.fullName}
          />

          <Input
            label="Email Address"
            placeholder="Enter your email"
            icon="email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            error={errors.email}
          />

          <Input
            label="Password"
            placeholder="Create a password"
            icon="lock"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            rightIcon={showPassword ? 'visibility' : 'visibility-off'}
            onRightIconPress={() => setShowPassword((value) => !value)}
            autoCapitalize="none"
            error={errors.password}
          />

          {submitError ? <Text style={styles.errorText}>{submitError}</Text> : null}

          <Button
            title="Sign Up"
            onPress={() => {
              void handleSignUp();
            }}
            loading={isLoading}
            style={styles.button}
          />

          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('Login')}
              disabled={isLoading}
            >
              <Text style={styles.loginLink}>Log In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 30,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 28,
    fontWeight: '300',
    color: colors.textPrimary,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  placeholder: {
    width: 40,
  },
  form: {
    marginTop: 20,
  },
  button: {
    marginTop: 8,
  },
  errorText: {
    color: colors.danger,
    fontSize: 14,
    marginBottom: 12,
    textAlign: 'center',
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  loginText: {
    color: colors.textSecondary,
    fontSize: 16,
  },
  loginLink: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default SignUpScreen;
