import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal as RNModal,
  TouchableOpacity,
  Dimensions,
  Platform,
  Animated,
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';

const { width, height } = Dimensions.get('window');

const Modal = ({
  visible,
  onClose,
  title,
  children,
  showCloseButton = true,
  animationType = 'slide',
  position = 'center',
  transparent = true,
  style,
  contentStyle,
  titleStyle,
  overlayStyle,
}) => {
  const { colors } = useTheme();
  const slideAnim = new Animated.Value(0);
  const fadeAnim = new Animated.Value(0);

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const getPositionStyle = () => {
    switch (position) {
      case 'top':
        return {
          justifyContent: 'flex-start',
          paddingTop: 50,
        };
      case 'bottom':
        return {
          justifyContent: 'flex-end',
          paddingBottom: 50,
        };
      case 'center':
      default:
        return {
          justifyContent: 'center',
        };
    }
  };

  const getSlideStyle = () => {
    const translateY = slideAnim.interpolate({
      inputRange: [0, 1],
      outputRange: position === 'bottom' ? [300, 0] : position === 'top' ? [-300, 0] : [0, 0],
    });

    const scale = slideAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [0.9, 1],
    });

    return {
      transform: [
        { translateY },
        { scale },
      ],
    };
  };

  const renderContent = () => (
    <Animated.View
      style={[
        styles.content,
        {
          backgroundColor: colors.card,
          maxHeight: height * 0.8,
        },
        getSlideStyle(),
        contentStyle,
      ]}
    >
      {(title || showCloseButton) && (
        <View style={styles.header}>
          {title && (
            <Text style={[
              styles.title,
              { color: colors.text },
              titleStyle,
            ]}>
              {title}
            </Text>
          )}
          {showCloseButton && (
            <TouchableOpacity
              style={styles.closeButton}
              onPress={onClose}
            >
              <Text style={[styles.closeText, { color: colors.text }]}>
                ✕
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      <View style={styles.body}>
        {children}
      </View>
    </Animated.View>
  );

  if (animationType === 'slide' && Platform.OS === 'ios') {
    return (
      <RNModal
        visible={visible}
        animationType="slide"
        transparent={transparent}
        onRequestClose={onClose}
      >
        <View style={[styles.overlay, getPositionStyle(), overlayStyle]}>
          {renderContent()}
        </View>
      </RNModal>
    );
  }

  return (
    <RNModal
      visible={visible}
      transparent={transparent}
      animationType="none"
      onRequestClose={onClose}
    >
      <Animated.View
        style={[
          styles.overlay,
          { opacity: fadeAnim },
          getPositionStyle(),
          overlayStyle,
        ]}
      >
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        />
        {renderContent()}
      </Animated.View>
    </RNModal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  content: {
    width: width * 0.9,
    borderRadius: 16,
    overflow: 'hidden',
    marginHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
  },
  closeButton: {
    padding: 4,
    marginLeft: 12,
  },
  closeText: {
    fontSize: 24,
    fontWeight: '300',
  },
  body: {
    padding: 20,
  },
});

export default Modal;