import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

const Card = ({
  children,
  title,
  subtitle,
  headerRight,
  onPress,
  variant = 'default',
  style,
  titleStyle,
  contentStyle,
  footer,
  padding = true,
  shadow = true,
}) => {
  const { colors } = useTheme();

  const getVariantStyle = () => {
    switch (variant) {
      case 'outline':
        return {
          backgroundColor: colors.card,
          borderWidth: 1,
          borderColor: colors.border,
        };
      case 'surface':
        return {
          backgroundColor: colors.surface,
          borderWidth: 0,
        };
      case 'primary':
        return {
          backgroundColor: `${colors.primary}20`,
          borderWidth: 0,
        };
      case 'danger':
        return {
          backgroundColor: `${colors.error}20`,
          borderWidth: 0,
        };
      case 'success':
        return {
          backgroundColor: `${colors.success}20`,
          borderWidth: 0,
        };
      default:
        return {
          backgroundColor: colors.card,
          borderWidth: 0,
        };
    }
  };

  const Container = onPress ? TouchableOpacity : View;

  return (
    <Container
      style={[
        styles.container,
        getVariantStyle(),
        shadow && styles.shadow,
        style,
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {(title || subtitle || headerRight) && (
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            {title && (
              <Text style={[
                styles.title,
                { color: colors.text },
                titleStyle,
              ]}>
                {title}
              </Text>
            )}
            {subtitle && (
              <Text style={[
                styles.subtitle,
                { color: colors.textSecondary },
              ]}>
                {subtitle}
              </Text>
            )}
          </View>
          {headerRight && (
            <View style={styles.headerRight}>
              {headerRight}
            </View>
          )}
        </View>
      )}

      <View style={[
        styles.content,
        padding && styles.paddedContent,
        contentStyle,
      ]}>
        {children}
      </View>

      {footer && (
        <View style={[styles.footer, padding && styles.paddedFooter]}>
          {footer}
        </View>
      )}
    </Container>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  shadow: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  headerLeft: {
    flex: 1,
  },
  headerRight: {
    marginLeft: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
  },
  content: {
    width: '100%',
  },
  paddedContent: {
    padding: 16,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  paddedFooter: {
    padding: 16,
  },
});

export default Card;