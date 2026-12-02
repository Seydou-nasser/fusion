import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { themes } from './src/theme';
import { Ctx } from './src/context';
import * as S from './src/screens';

const Stack = createNativeStackNavigator();

export default function App() {
  const [ready, setReady] = useState(false);
  const [st, setSt] = useState({ dark: false, pin: null, servers: [], active: null, fav: [], unlocked: false });
  useEffect(() => {
    AsyncStorage.getItem('state').then((v) => { if (v) setSt((s) => ({ ...s, ...JSON.parse(v), unlocked: false })); setReady(true); });
  }, []);
  const update = (p) => setSt((s) => {
    const n = { ...s, ...p }; const { unlocked, ...keep } = n;
    AsyncStorage.setItem('state', JSON.stringify(keep)); return n;
  });
  if (!ready) return null;
  const t = themes[st.dark ? 'dark' : 'light'];
  return (
    <Ctx.Provider value={{ st, update, t }}>
      <StatusBar style={st.dark ? 'light' : 'dark'} />
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.bg } }}>
          {!st.unlocked ? <Stack.Screen name="Pin" component={S.Pin} /> : (
            <>
              <Stack.Screen name="Servers" component={S.Servers} />
              <Stack.Screen name="AddServer" component={S.AddServer} />
              <Stack.Screen name="Settings" component={S.Settings} />
              <Stack.Screen name="Home" component={S.Home} />
              <Stack.Screen name="Services" component={S.Services} />
              <Stack.Screen name="Order" component={S.Order} />
              <Stack.Screen name="History" component={S.History} />
              <Stack.Screen name="Scan" component={S.Scan} />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </Ctx.Provider>
  );
}
