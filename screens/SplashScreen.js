import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';

const { width, height } = Dimensions.get('window');

export default function SplashScreen({ navigation }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.3)).current;
  const dropletAnim = useRef(new Animated.Value(-50)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Logo entrance animation
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 4,
          tension: 40,
          useNativeDriver: true,
        }),
      ]),
      // Droplet animation
      Animated.timing(dropletAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
      // Shimmer effect
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    // Navigate after animation
    const timer = setTimeout(() => {
      navigation.replace('Home');
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      {/* Background gradient effect */}
      <View style={styles.gradientOverlay} />

      {/* Animated Logo */}
      <Animated.View
        style={[
          styles.logoContainer,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {/* Water droplet icon */}
        <Animated.View
          style={[
            styles.dropletContainer,
            {
              transform: [{ translateY: dropletAnim }],
            },
          ]}
        >
          <View style={styles.droplet}>
            <View style={styles.dropletInner} />
            <View style={styles.dropletShine} />
          </View>
        </Animated.View>

        {/* Brand name */}
        <Text style={styles.brandName}>HYDRO</Text>
        <View style={styles.taglineContainer}>
          <View style={styles.goldLine} />
          <Text style={styles.tagline}>PREMIUM HYDRATION</Text>
          <View style={styles.goldLine} />
        </View>
      </Animated.View>

      {/* Bottom decorative elements */}
      <View style={styles.bottomDecor}>
        <View style={styles.decorLine} />
        <Text style={styles.established}>EST. 2024</Text>
        <View style={styles.decorLine} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0F',
    justifyContent: 'center',
    alignItems: 'center',
  },
  gradientOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#0A0A0F',
  },
  logoContainer: {
    alignItems: 'center',
  },
  dropletContainer: {
    marginBottom: 20,
  },
  droplet: {
    width: 80,
    height: 100,
    backgroundColor: '#1E90FF',
    borderRadius: 50,
    borderTopLeftRadius: 10,
    transform: [{ rotate: '45deg' }],
    shadowColor: '#1E90FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 20,
  },
  dropletInner: {
    position: 'absolute',
    top: 15,
    left: 15,
    width: 50,
    height: 70,
    backgroundColor: '#4AA8FF',
    borderRadius: 35,
    borderTopLeftRadius: 5,
    opacity: 0.6,
  },
  dropletShine: {
    position: 'absolute',
    top: 20,
    left: 20,
    width: 15,
    height: 25,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    opacity: 0.4,
    transform: [{ rotate: '-10deg' }],
  },
  brandName: {
    fontSize: 52,
    fontWeight: '100',
    color: '#FFFFFF',
    letterSpacing: 20,
    marginTop: 30,
  },
  taglineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15,
  },
  goldLine: {
    width: 40,
    height: 1,
    backgroundColor: '#C9A962',
  },
  tagline: {
    fontSize: 12,
    color: '#C9A962',
    letterSpacing: 4,
    marginHorizontal: 15,
  },
  bottomDecor: {
    position: 'absolute',
    bottom: 60,
    flexDirection: 'row',
    alignItems: 'center',
  },
  decorLine: {
    width: 30,
    height: 1,
    backgroundColor: '#333',
  },
  established: {
    fontSize: 10,
    color: '#555',
    letterSpacing: 3,
    marginHorizontal: 10,
  },
});
