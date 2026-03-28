import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
  TouchableOpacityProps,
} from 'react-native';
import { colors } from '../constants/colors';

export interface ButtonProps extends TouchableOpacityProps {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary' | 'danger';
    loading?: boolean;
    disabled?: boolean;
    style?: TouchableOpacityProps['style'];
}

const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
  ...props
}) => {

    const buttonStyle = [
    styles.button,
    variant === 'primary' && styles.primaryButton,
    variant === 'secondary' && styles.secondaryButton,
    variant === 'danger' && styles.dangerButton,
    disabled && styles.disabledButton,
    style,
  ];

  const textStyle = [
    styles.title,
    variant === 'primary' && styles.primaryText,
    variant === 'secondary' && styles.secondaryText,
    variant === 'danger' && styles.dangerText,
  ];

  return (
    <TouchableOpacity
      style={buttonStyle}
      onPress={onPress}
      activeOpacity={0.7}
      disabled={disabled || loading}
      {...props}
    >
        <View style={styles.content}>
            {loading ? (
          <ActivityIndicator
            color={
              variant === 'primary' || variant === 'danger'
                ? '#FFFFFF'
                : colors.primary
            }
            size="small"
          />
        ) : (
            <Text style={textStyle}>{title}</Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginVertical: 8,
  },

  primaryButton: {
    backgroundColor: colors.primary,
  },

  secondaryButton: {
     backgroundColor: 'transparent',
     borderWidth: 2,
    borderColor: colors.primary,
  },

  dangerButton: {
    backgroundColor: colors.danger,
  },

  disabledButton: {
    opacity: 0.5,
  },

  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  title: {
    fontSize: 16,
    fontWeight: '600',
  },

  primaryText: {color: '#FFFFFF',
  },

  secondaryText: {
    color: colors.primary,
  },

  dangerText: {
    color: '#FFFFFF',
  },
});

export default Button;
