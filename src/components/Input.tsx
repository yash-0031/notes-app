import React from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  TextInputProps,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { colors } from '../constants/colors';

export interface InputProps extends TextInputProps {
    label?: string;
    icon?: React.ComponentProps<typeof MaterialIcons>['name'];
    rightIcon?: React.ComponentProps<typeof MaterialIcons>['name'];
    onRightIconPress?: () => void;
    error?: string;
    value: string;
    onChangeText?: (text: string) => void;
}

const Input: React.FC<InputProps> = ({
  label,
  icon,
  rightIcon,
  onRightIconPress,
  error,
  value,
  onChangeText,
  ...props
}) => {
  return (
    <View style={styles.container}>
        {label && <Text style={styles.label}>{label}</Text>}
        <View
        style={[
          styles.inputContainer,
          error && styles.inputContainerError,
        ]}
      >
        {icon && (
          <View style={styles.iconContainer}>
            <MaterialIcons name={icon} size={20} color={colors.textLight} />
          </View>
        )}

        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholderTextColor={colors.textLight}
          {...props}
        />
        {rightIcon && (
          <TouchableOpacity
            style={styles.iconContainer}
            onPress={onRightIconPress}
            activeOpacity={0.7}
          >
            <MaterialIcons
              name={rightIcon}
              size={20}
              color={colors.primary}
            />
          </TouchableOpacity>
        )}
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
};


const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 8,
  },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal:12,
  },

  inputContainerError: {
    borderColor: colors.danger,
  },

  iconContainer: {
    justifyContent: 'center',
    paddingRight: 12,
  },

  input: {
    flex: 1,
    fontSize: 16,
    color: colors.textPrimary,
    paddingVertical: 12,
  },

  error: {
    fontSize: 12,
    color: colors.danger,
    marginTop: 4,
  },
});

export default Input;