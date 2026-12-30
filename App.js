import React, { useEffect, useState, useCallback, useRef } from 'react';
import { ActivityIndicator, BackHandler, Linking, Platform } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { papers } from './src/papers';
import Reader from './src/Reader';

const storageKey = 'gharib-al-quran-al-sijistani-reader-v1';
// Keep bookmarks and preferences from the previous release.
const previousStorageKey = 'bayan-reader-v1';

function Shell() {
  const [initial, setInitial] = useState(null);
  const [tone, setTone] = useState('ivory');
  const [immersive, setImmersive] = useState(true);
  const hidden = useRef(false);
  const [dismiss, setDismiss] = useState(0);
  const opened = useRef(false);

  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(storageKey)
      .then(value => value ?? AsyncStorage.getItem(previousStorageKey))
      .then(value => {
        if (!alive) return;
        const saved = value ? JSON.parse(value) : {};
        setTone(saved?.dark ? 'night' : saved?.paper || 'ivory');
        setInitial(saved || {});
      }).catch(() => { if (alive) setInitial({}); });
    const handle = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!opened.current && !hidden.current) return false;
      setDismiss(x => x + 1);
      return true;
    });
    return () => { alive = false; handle.remove(); };
  }, []);

  const onSave = useCallback(async snapshot => {
    setTone(snapshot.paper);
    await AsyncStorage.setItem(storageKey, JSON.stringify(snapshot));
  }, []);
  const onSheet = useCallback(async active => { opened.current = active; }, []);
  const onImmersive = useCallback(async active => {
    hidden.current = active;
    setImmersive(active);
  }, []);
  const onSource = useCallback(async page => {
    if (!Number.isInteger(page) || page < 45 || page > 540) return;
    const url = 'https://shamela.ws/book/22910/' + (page - 40);
    if (Platform.OS === 'web') window.open(url, '_blank', 'noopener,noreferrer');
    else await Linking.openURL(url);
  }, []);
  const dark=tone==='night';
  const paper=papers.find(p=>p[0]===tone)?.[2]||papers[0][2];
  return <SafeAreaView style={{ flex: 1, backgroundColor: immersive ? paper : dark ? '#19120e' : '#50301f' }}>
    <StatusBar style={dark||!immersive?'light':'dark'} hidden={immersive} />
    {initial === null ? <ActivityIndicator style={{ flex:1 }} color="#ecc588" /> :
      <Reader initial={initial} dismiss={dismiss} onSave={onSave} onSheet={onSheet}
        onImmersive={Platform.OS==='web'?undefined:onImmersive}
        onSource={onSource} dom={{ scrollEnabled: false, style: { flex: 1 } }} />}
  </SafeAreaView>;
}

export default function App() {
  return <SafeAreaProvider><Shell /></SafeAreaProvider>;
}
