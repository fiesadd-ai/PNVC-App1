import React, { useEffect, useRef } from 'react';
import { Animated, View, StyleSheet, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const RainAnimation = ({ visible }) => {
  const rainDrops = useRef(
    Array.from({ length: 20 }, () => ({
      x: Math.random() * width,
      delay: Math.random() * 2000,
      duration: 1000 + Math.random() * 1000,
      anim: new Animated.Value(-20)
    }))
  ).current;

  useEffect(() => {
    if (!visible) return;

    rainDrops.forEach((drop) => {
      const runAnimation = () => {
        drop.anim.setValue(-20);
        Animated.timing(drop.anim, {
          toValue: height + 20,
          duration: drop.duration,
          delay: drop.delay,
          useNativeDriver: true,
        }).start(runAnimation);
      };
      runAnimation();
    });
  }, [visible]);

  if (!visible) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {rainDrops.map((drop, index) => (
        <Animated.View
          key={index}
          style={[
            styles.rainDrop,
            {
              left: drop.x,
              transform: [{ translateY: drop.anim }],
            },
          ]}
        />
      ))}
    </View>
  );
};

export const SunAnimation = ({ visible }) => {
  const sunRotation = useRef(new Animated.Value(0)).current;
  const sunScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!visible) return;

    // Rotation animation
    Animated.loop(
      Animated.timing(sunRotation, {
        toValue: 1,
        duration: 10000,
        useNativeDriver: true,
      })
    ).start();

    // Pulsing animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(sunScale, {
          toValue: 1.1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(sunScale, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [visible]);

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.sun,
        {
          transform: [
            {
              rotate: sunRotation.interpolate({
                inputRange: [0, 1],
                outputRange: ['0deg', '360deg'],
              }),
            },
            { scale: sunScale },
          ],
        },
      ]}
    />
  );
};

export const CloudAnimation = ({ visible }) => {
  const clouds = useRef(
    Array.from({ length: 3 }, (_, i) => ({
      x: i * width / 2,
      y: 50 + i * 30,
      speed: 15000 + i * 5000,
      anim: new Animated.Value(0),
    }))
  ).current;

  useEffect(() => {
    if (!visible) return;

    clouds.forEach((cloud) => {
      Animated.loop(
        Animated.timing(cloud.anim, {
          toValue: 1,
          duration: cloud.speed,
          useNativeDriver: true,
        })
      ).start();
    });
  }, [visible]);

  if (!visible) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {clouds.map((cloud, index) => (
        <Animated.View
          key={index}
          style={[
            styles.cloud,
            {
              top: cloud.y,
              transform: [
                {
                  translateX: cloud.anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-100, width + 100],
                  }),
                },
              ],
            },
          ]}
        />
      ))}
    </View>
  );
};

export const StormAnimation = ({ visible }) => {
  const lightningOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;

    const flashLightning = () => {
      Animated.sequence([
        Animated.timing(lightningOpacity, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(lightningOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(lightningOpacity, {
          toValue: 0.7,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(lightningOpacity, {
          toValue: 0,
          duration: 3000,
          useNativeDriver: true,
        }),
      ]).start(() => {
        // Random delay before next lightning
        setTimeout(flashLightning, 3000 + Math.random() * 4000);
      });
    };

    // Start first lightning after a delay
    setTimeout(flashLightning, 2000);
  }, [visible]);

  if (!visible) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <RainAnimation visible={true} />
      <Animated.View
        style={[
          styles.lightning,
          { opacity: lightningOpacity },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  rainDrop: {
    position: 'absolute',
    width: 2,
    height: 15,
    backgroundColor: 'rgba(174, 194, 224, 0.5)',
    borderRadius: 1,
  },
  sun: {
    position: 'absolute',
    top: 50,
    right: 50,
    width: 60,
    height: 60,
    backgroundColor: 'rgba(255, 223, 0, 0.8)',
    borderRadius: 30,
    shadowColor: 'rgba(255, 223, 0, 0.5)',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 10,
  },
  cloud: {
    position: 'absolute',
    width: 80,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 20,
    shadowColor: 'rgba(0, 0, 0, 0.1)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  lightning: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
});
