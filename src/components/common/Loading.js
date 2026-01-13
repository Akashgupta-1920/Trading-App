import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  Dimensions,
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';

const { width, height } = Dimensions.get('window');

const Loading = ({
  size = 'medium',
  type = 'spinner',
  text,
  fullScreen = false,
  overlay = false,
  color,
}) => {
  const { colors } = useTheme();
  const spinValue = useRef(new Animated.Value(0)).current;
  const pulseValue = useRef(new Animated.Value(1)).current;

  const loadingColor = color || colors.primary;

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  useEffect(() => {
    if (type === 'spinner') {
      Animated.loop(
        Animated.timing(spinValue, {
          toValue: 1,
          duration: 1000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ).start();
    } else if (type === 'pulse') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseValue, {
            toValue: 1.2,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseValue, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [type]);

  const getSize = () => {
    switch (size) {
      case 'small':
        return 20;
      case 'medium':
        return 40;
      case 'large':
        return 60;
      default:
        return 40;
    }
  };

  const renderSpinner = () => (
    <Animated.View
      style={[
        styles.spinner,
        {
          width: getSize(),
          height: getSize(),
          borderRadius: getSize() / 2,
          borderWidth: getSize() / 10,
          borderColor: `${loadingColor}20`,
          borderTopColor: loadingColor,
          transform: [{ rotate: spin }],
        },
      ]}
    />
  );

  const renderDots = () => (
    <View style={styles.dotsContainer}>
      {[0, 1, 2].map((i) => {
        const dotAnim = new Animated.Value(0.3);
        
        Animated.loop(
          Animated.sequence([
            Animated.timing(dotAnim, {
              toValue: 1,
              duration: 600,
              delay: i * 200,
              useNativeDriver: true,
            }),
            Animated.timing(dotAnim, {
              toValue: 0.3,
              duration: 600,
              useNativeDriver: true,
            }),
          ])
        ).start();

        return (
          <Animated.View
            key={i}
            style={[
              styles.dot,
              {
                width: getSize() / 3,
                height: getSize() / 3,
                borderRadius: getSize() / 6,
                backgroundColor: loadingColor,
                marginHorizontal: getSize() / 8,
                opacity: dotAnim,
                transform: [{ scale: dotAnim }],
              },
            ]}
          />
        );
      })}
    </View>
  );

  const renderPulse = () => (
    <Animated.View
      style={[
        styles.pulse,
        {
          width: getSize(),
          height: getSize(),
          borderRadius: getSize() / 2,
          backgroundColor: loadingColor,
          transform: [{ scale: pulseValue }],
        },
      ]}
    />
  );

  const renderContent = () => {
    switch (type) {
      case 'spinner':
        return renderSpinner();
      case 'dots':
        return renderDots();
      case 'pulse':
        return renderPulse();
      default:
        return renderSpinner();
    }
  };

  const containerStyle = fullScreen
    ? [styles.fullScreen, overlay && styles.overlay]
    : styles.container;

  if (fullScreen) {
    return (
      <View style={containerStyle}>
        <View style={styles.content}>
          {renderContent()}
          {text && (
            <Text style={[styles.text, { color: colors.text, marginTop: 16 }]}>
              {text}
            </Text>
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={containerStyle}>
      {renderContent()}
      {text && (
        <Text style={[styles.text, { color: colors.text, marginTop: 8 }]}>
          {text}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  fullScreen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  overlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
  },
  spinner: {
    borderStyle: 'solid',
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    marginHorizontal: 4,
  },
  pulse: {
    opacity: 0.7,
  },
  text: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
});

export default Loading;