import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View, SafeAreaView } from 'react-native';
import { Audio } from 'expo-av';
import { StatusBar } from 'expo-status-bar';

const DEMO_TRACKS = [
  {
    id: '1',
    title: 'Cyber Drift (Demo)',
    artist: 'Y2K Radio',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  },
  {
    id: '2',
    title: 'Chrome Night (Demo)',
    artist: 'Y2K Radio',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
  },
];

export default function App() {
  const soundRef = useRef(null);
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [positionMs, setPositionMs] = useState(0);
  const [durationMs, setDurationMs] = useState(1);

  const currentTrack = DEMO_TRACKS[index];

  useEffect(() => {
    // Включаем фоновое воспроизведение на iOS (в том числе в беззвучном режиме)
    Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      staysActiveInBackground: true,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: true,
    });

    return () => {
      if (soundRef.current) {
        soundRef.current.unloadAsync();
      }
    };
  }, []);

  useEffect(() => {
    loadAndPlay(index, isPlaying);
  }, [index]);

  async function loadAndPlay(trackIdx, autoPlay) {
    try {
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
        soundRef.current = null;
      }

      const { sound } = await Audio.Sound.createAsync(
        { uri: DEMO_TRACKS[trackIdx].url },
        { shouldPlay: autoPlay },
        (status) => {
          if (!status.isLoaded) return;
          setPositionMs(status.positionMillis || 0);
          setDurationMs(status.durationMillis || 1);
          setIsPlaying(status.isPlaying);
          if (status.didJustFinish) {
            setIndex((prev) => (prev + 1) % DEMO_TRACKS.length);
          }
        }
      );

      soundRef.current = sound;
    } catch (e) {
      console.warn('Ошибка загрузки аудио:', e);
    }
  }

  async function togglePlay() {
    if (!soundRef.current) {
      await loadAndPlay(index, true);
      return;
    }
    if (isPlaying) {
      await soundRef.current.pauseAsync();
    } else {
      await soundRef.current.playAsync();
    }
  }

  function nextTrack() {
    setIndex((prev) => (prev + 1) % DEMO_TRACKS.length);
  }

  function prevTrack() {
    setIndex((prev) => (prev - 1 + DEMO_TRACKS.length) % DEMO_TRACKS.length);
  }

  const progress = Math.min(100, Math.round((positionMs / durationMs) * 100));

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.card}>
        <Text style={styles.badge}>Y2K PLAYER</Text>
        <Text style={styles.title}>{currentTrack.title}</Text>
        <Text style={styles.artist}>{currentTrack.artist}</Text>

        <View style={styles.barBg}>
          <View style={[styles.barFill, { width: `${progress}%` }]} />
        </View>

        <View style={styles.controls}>
          <TouchableOpacity style={styles.btn} onPress={prevTrack}>
            <Text style={styles.btnText}>⏮</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.btn, styles.playBtn]} onPress={togglePlay}>
            <Text style={styles.playText}>{isPlaying ? 'PAUSE' : 'PLAY'}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.btn} onPress={nextTrack}>
            <Text style={styles.btnText}>⏭</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b0b12',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    borderRadius: 20,
    padding: 24,
    backgroundColor: '#161626',
    borderWidth: 1,
    borderColor: '#39ff14',
  },
  badge: {
    color: '#39ff14',
    fontSize: 12,
    letterSpacing: 2,
    marginBottom: 12,
    fontWeight: '700',
  },
  title: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  artist: {
    color: '#a3a3c2',
    fontSize: 15,
    marginBottom: 24,
  },
  barBg: {
    height: 6,
    borderRadius: 99,
    backgroundColor: '#2a2a44',
    overflow: 'hidden',
    marginBottom: 24,
  },
  barFill: {
    height: '100%',
    backgroundColor: '#00f0ff',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  btn: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: '#24243b',
  },
  playBtn: {
    backgroundColor: '#39ff14',
    paddingHorizontal: 28,
  },
  btnText: {
    color: '#fff',
    fontSize: 18,
  },
  playText: {
    color: '#0b0b12',
    fontWeight: '800',
    fontSize: 15,
  },
});
