import React, { useRef, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Dimensions, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

const IMAGES = [
  require('../../../assets/images/real_1.jpg'),
  require('../../../assets/images/real_2.jpg'),
  require('../../../assets/images/real_3.jpg'),
];

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      let nextIndex = activeIndex + 1;
      if (nextIndex >= IMAGES.length) {
        nextIndex = 0;
      }
      scrollRef.current?.scrollTo({ x: width * nextIndex, animated: true });
      setActiveIndex(nextIndex);
    }, 3500); // Auto scroll every 3.5 seconds

    return () => clearInterval(interval);
  }, [activeIndex]);

  const handleScroll = (event: any) => {
    const scrollPosition = event.nativeEvent.contentOffset.x;
    const index = Math.round(scrollPosition / width);
    if (index !== activeIndex) {
      setActiveIndex(index);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.topHalf}>
        <ScrollView 
          ref={scrollRef}
          horizontal 
          pagingEnabled 
          showsHorizontalScrollIndicator={false} 
          onMomentumScrollEnd={handleScroll}
          style={{ flex: 1 }}
        >
          {IMAGES.map((img, index) => (
            <Image key={index} source={img} style={styles.fullImage} resizeMode="cover" />
          ))}
        </ScrollView>
        <View style={styles.imageOverlay} />
        
        <SafeAreaView edges={['top']} style={styles.headerSafeArea}>
          <View style={styles.badgeContainer}>
            <Feather name="shield" size={16} color="#F5F1E7" />
            <Text style={styles.badgeText}>Verified Community</Text>
          </View>
        </SafeAreaView>

        {/* Carousel Indicators */}
        <View style={styles.indicatorContainer}>
          {IMAGES.map((_, i) => (
            <View key={i} style={[styles.indicator, i === activeIndex && styles.indicatorActive]} />
          ))}
        </View>
      </View>
      
      <View style={[styles.bottomHalf, { paddingBottom: Math.max(insets.bottom, 24) }]}>
        <Text style={styles.appName}>Local Shield</Text>
        <Text style={styles.appNameSub}>Safety Console</Text>
        <Text style={styles.tagline}>Connect, coordinate, and stay secure with your neighbors and local verified authorities.</Text>

        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={styles.btnPrimary} 
            onPress={() => router.push('/(auth)/login')}
            activeOpacity={0.8}
          >
            <Text style={styles.btnPrimaryText}>Secure Login</Text>
            <Feather name="arrow-right" size={20} color="#2F7A63" />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.btnSecondary} 
            onPress={() => router.push('/(auth)/signup')}
            activeOpacity={0.8}
          >
            <Text style={styles.btnSecondaryText}>Create Resident Account</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F1E7', // Warm Paper
  },
  topHalf: {
    height: height * 0.60,
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#F5F1E7',
  },
  fullImage: {
    width: width,
    height: '100%',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(22, 35, 58, 0.4)', // Ink Navy tint
    zIndex: 4,
    pointerEvents: 'none',
  },
  headerSafeArea: {
    position: 'absolute',
    top: 20,
    left: 24,
    right: 24,
    zIndex: 5,
    pointerEvents: 'none',
  },
  indicatorContainer: {
    position: 'absolute',
    bottom: 44, // Just above the bottom sheet
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    zIndex: 5,
    pointerEvents: 'none',
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(245, 241, 231, 0.4)',
  },
  indicatorActive: {
    backgroundColor: '#F5F1E7',
    width: 24,
  },
  bottomHalf: {
    flex: 1,
    backgroundColor: '#2F7A63', // Community Teal Solid
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    marginTop: -32,
    paddingTop: 32,
    paddingHorizontal: 28,
    justifyContent: 'space-between',
  },
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(22, 35, 58, 0.6)',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(245, 241, 231, 0.3)',
  },
  badgeText: {
    color: '#F5F1E7',
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 8,
    letterSpacing: 0.5,
  },
  appName: {
    fontSize: 38,
    fontFamily: 'serif',
    fontWeight: 'bold',
    color: '#F5F1E7',
    marginBottom: -4,
    letterSpacing: -1,
  },
  appNameSub: {
    fontSize: 30,
    fontFamily: 'serif',
    fontWeight: '300',
    color: '#F5F1E7',
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 15,
    color: 'rgba(245, 241, 231, 0.85)',
    lineHeight: 22,
    marginBottom: 24,
  },
  buttonContainer: {
    gap: 16,
  },
  btnPrimary: {
    backgroundColor: '#F5F1E7', // Warm Paper for primary call to action on Green bg
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  btnPrimaryText: {
    color: '#2F7A63', // Green text on white button
    fontSize: 17,
    fontWeight: '700',
  },
  btnSecondary: {
    backgroundColor: 'transparent',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(245, 241, 231, 0.3)',
  },
  btnSecondaryText: {
    color: '#F5F1E7',
    fontSize: 16,
    fontWeight: '600',
  },
});
