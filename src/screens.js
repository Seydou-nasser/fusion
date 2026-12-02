import React, { useContext, useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, ScrollView, Alert, ActivityIndicator, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ctx } from './context';
import * as api from './api';

const useT = () => useContext(Ctx);

function Bar({ title, nav, right }) {
  const { t } = useT();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12 }}>
      <TouchableOpacity onPress={() => nav.canGoBack() && nav.goBack()} style={{ width: 70 }}>
        {nav.canGoBack() && <Ionicons name="arrow-back" size={28} color={t.primary} />}
      </TouchableOpacity>
      <Text style={{ fontSize: 24, fontWeight: '700', color: t.primary }}>{title}</Text>
      <View style={{ width: 70, flexDirection: 'row', justifyContent: 'flex-end' }}>{right}</View>
    </View>
  );
}
const Page = ({ children }) => { const { t } = useT(); return <SafeAreaView style={{ flex: 1, backgroundColor: t.bg, paddingHorizontal: 20 }}>{children}</SafeAreaView>; };
const Btn = ({ label, onPress, soft, disabled }) => {
  const { t } = useT();
  return (
    <TouchableOpacity disabled={disabled} onPress={onPress} style={{ backgroundColor: soft ? t.soft : t.primary, padding: 18, borderRadius: 14, alignItems: 'center', marginVertical: 10, opacity: disabled ? 0.6 : 1 }}>
      <Text style={{ color: soft ? t.primary : '#fff', fontSize: 18, fontWeight: '700' }}>{label}</Text>
    </TouchableOpacity>
  );
};
const Field = ({ icon, ...p }) => {
  const { t } = useT();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: t.card, borderRadius: 14, paddingHorizontal: 16, marginVertical: 8 }}>
      {icon && <Ionicons name={icon} size={22} color={t.primary} style={{ marginRight: 12 }} />}
      <TextInput placeholderTextColor={t.sub} autoCapitalize="none" style={{ flex: 1, color: t.text, fontSize: 17, paddingVertical: 16 }} {...p} />
    </View>
  );
};

/* ---------- PIN ---------- */
export function Pin() {
  const { st, update, t } = useT();
  const [v, setV] = useState('');
  const setup = !st.pin;
  const ok = () => {
    if (v.length < 4) return Alert.alert('Entrez 4 chiffres');
    if (setup) update({ pin: v, unlocked: true }); else if (v === st.pin) update({ unlocked: true }); else { setV(''); Alert.alert('Wrong PIN'); }
  };
  return (
    <Page>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ fontSize: 30, color: t.text, marginBottom: 24 }}>{setup ? 'Create PIN' : 'Enter PIN'}</Text>
        <View style={{ flexDirection: 'row' }}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={{ width: 64, height: 64, margin: 8, borderRadius: 12, backgroundColor: t.card, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 28, color: t.text }}>{v[i] ? '•' : ''}</Text>
            </View>
          ))}
        </View>
        <TextInput autoFocus keyboardType="number-pad" maxLength={4} value={v} onChangeText={setV} style={{ position: 'absolute', opacity: 0, width: '100%', height: 200 }} />
      </View>
      <Btn label={setup ? 'Save' : 'Verify'} soft={v.length < 4} onPress={ok} />
    </Page>
  );
}

/* ---------- Servers ---------- */
export function Servers({ navigation }) {
  const { st, update, t } = useT();
  const right = (
    <>
      <TouchableOpacity onPress={() => navigation.navigate('AddServer')}><Ionicons name="add" size={32} color={t.primary} /></TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate('Settings')} style={{ marginLeft: 8 }}><Ionicons name="settings-outline" size={28} color={t.primary} /></TouchableOpacity>
    </>
  );
  return (
    <Page>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12 }}>
        <TouchableOpacity onPress={() => update({ unlocked: false })}><Ionicons name="log-out-outline" size={30} color={t.primary} /></TouchableOpacity>
        <Text style={{ fontSize: 24, fontWeight: '700', color: t.primary }}>Servers</Text>
        <View style={{ flexDirection: 'row' }}>{right}</View>
      </View>
      {st.servers.length === 0 ? (
        <TouchableOpacity onPress={() => navigation.navigate('AddServer')} style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Ionicons name="add" size={70} color={t.primary} />
          <Text style={{ fontSize: 24, fontWeight: '700', color: t.primary }}>Click To Add Server</Text>
        </TouchableOpacity>
      ) : (
        <FlatList data={st.servers} keyExtractor={(s) => s.id} renderItem={({ item }) => (
          <TouchableOpacity onPress={() => { update({ active: item.id }); navigation.navigate('Home'); }}
            onLongPress={() => Alert.alert('Supprimer ce serveur ?', item.url, [{ text: 'Non' }, { text: 'Oui', style: 'destructive', onPress: () => update({ servers: st.servers.filter((x) => x.id !== item.id) }) }])}
            style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: t.card, borderRadius: 16, padding: 16, marginBottom: 12 }}>
            <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: t.bg, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 26, fontWeight: '700', color: t.text }}>{(item.username || '?')[0].toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={{ color: t.text, fontSize: 18, fontWeight: '600' }}>{item.username}</Text>
              <Text style={{ color: t.sub }} numberOfLines={1}>{item.url}</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color={t.primary} />
          </TouchableOpacity>
        )} />
      )}
    </Page>
  );
}

export function AddServer({ navigation, route }) {
  const { st, update, t } = useT();
  const sc = route.params?.scanned;
  const [url, setUrl] = useState(''); const [u, setU] = useState(''); const [p, setP] = useState(''); const [show, setShow] = useState(false);
  useEffect(() => { if (sc) { setUrl(sc.url || ''); setU(sc.username || ''); setP(sc.password || ''); } }, [sc]);
  const save = () => {
    const full = ('https://' + url.replace(/^https?:\/\//, '')).trim();
    if (!url || !u || !p) return Alert.alert('Remplissez tous les champs');
    update({ servers: [...st.servers, { id: String(Date.now()), url: full, username: u.trim(), password: p }] });
    navigation.goBack();
  };
  return (
    <Page>
      <Bar title="Add Server" nav={navigation} />
      <Text style={{ color: t.primary, fontWeight: '700', fontSize: 18 }}>Server URL :</Text>
      <Field placeholder="https://" value={url} onChangeText={setUrl} keyboardType="url" />
      <Field icon="person-outline" placeholder="Username" value={u} onChangeText={setU} />
      <View>
        <Field icon="lock-closed" placeholder="Password / API key" value={p} onChangeText={setP} secureTextEntry={!show} />
        <TouchableOpacity onPress={() => setShow(!show)} style={{ position: 'absolute', right: 16, top: 24 }}><Ionicons name={show ? 'eye-off' : 'eye'} size={24} color={t.primary} /></TouchableOpacity>
      </View>
      <TouchableOpacity onPress={() => navigation.navigate('Scan', { target: 'AddServer' })} style={{ alignSelf: 'center', backgroundColor: t.card, borderRadius: 16, padding: 24, marginTop: 40, alignItems: 'center' }}>
        <Ionicons name="qr-code-outline" size={64} color={t.primary} /><Text style={{ color: t.text, fontSize: 22 }}>Scan QR</Text>
      </TouchableOpacity>
      <View style={{ flex: 1 }} /><Btn label="Save" onPress={save} />
    </Page>
  );
}

export function Scan({ navigation, route }) {
  const [perm, ask] = useCameraPermissions();
  const [done, setDone] = useState(false);
  useEffect(() => { if (perm && !perm.granted) ask(); }, [perm]);
  const onCode = ({ data }) => {
    if (done) return; setDone(true);
    const { target } = route.params;
    if (target === 'AddServer') {
      let o = {}; try { o = JSON.parse(data); } catch { o = { url: data.replace(/^https?:\/\//, '') }; }
      navigation.navigate('AddServer', { scanned: { ...o, url: (o.url || '').replace(/^https?:\/\//, '') } });
    } else navigation.navigate('Order', { svc: route.params.svc, scannedImei: data });
  };
  return perm?.granted ? <CameraView style={{ flex: 1 }} onBarcodeScanned={onCode} /> : <Page><Text>Autorisez la caméra.</Text></Page>;
}

export function Settings({ navigation }) {
  const { st, update, t } = useT();
  const [np, setNp] = useState('');
  return (
    <Page>
      <Bar title="Settings" nav={navigation} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 8 }}>
        <Text style={{ color: t.text, fontSize: 18 }}>Dark mode</Text><Switch value={st.dark} onValueChange={(d) => update({ dark: d })} />
      </View>
      <Field icon="keypad" placeholder="Nouveau PIN (4 chiffres)" value={np} onChangeText={setNp} keyboardType="number-pad" maxLength={4} />
      <Btn label="Change PIN" soft onPress={() => { if (np.length === 4) { update({ pin: np }); setNp(''); Alert.alert('PIN modifié'); } else Alert.alert('4 chiffres'); }} />
    </Page>
  );
}

/* ---------- Home ---------- */
const useServer = () => { const { st } = useT(); return st.servers.find((s) => s.id === st.active); };

export function Home({ navigation }) {
  const { t } = useT(); const srv = useServer();
  const [acc, setAcc] = useState(null); const [err, setErr] = useState('');
  useEffect(() => { navigation.addListener('focus', () => api.getAccount(srv).then(setAcc).catch((e) => setErr(e.message))); }, []);
  const Tile = ({ icon, title, color, onPress, wide }) => (
    <TouchableOpacity onPress={onPress} style={{ flex: wide ? undefined : 1, margin: 6, backgroundColor: color, borderRadius: 18, padding: 24, alignItems: 'center', justifyContent: 'center', minHeight: wide ? 160 : 170 }}>
      <View style={{ backgroundColor: 'rgba(255,255,255,0.2)', padding: 14, borderRadius: 12 }}><Ionicons name={icon} size={36} color={t.text === '#fff' ? '#cfd3da' : '#fff'} /></View>
      <Text style={{ color: '#fff', fontSize: 22, fontWeight: '700', marginTop: 12, textAlign: 'center' }}>{title}</Text>
      {!wide && <Text style={{ color: '#fff', fontSize: 18 }}>Place Order</Text>}
    </TouchableOpacity>
  );
  return (
    <Page>
      <Bar title="" nav={navigation} right={<Ionicons name="ellipsis-horizontal" size={28} color={t.primary} />} />
      <View style={{ backgroundColor: t.soft, borderRadius: 20, padding: 24, alignItems: 'center' }}>
        <Text style={{ color: t.text, fontSize: 20, fontWeight: '600' }}>{acc?.username || srv.username}</Text>
        <Text style={{ color: t.sub }}>{acc?.mail || srv.url}</Text>
        <Text style={{ color: t.text, fontSize: 28, marginTop: 12 }}>Credit: <Text style={{ color: t.primary, fontWeight: '800' }}>{acc ? (acc.credit || acc.creditraw) : '…'}</Text></Text>
        {!!err && <Text style={{ color: '#d32f2f', marginTop: 8 }}>{err}</Text>}
      </View>
      <View style={{ flexDirection: 'row', marginTop: 10 }}>
        <Tile icon="heart" title="Favorite" color={t.fav} onPress={() => navigation.navigate('Services', { kind: 'fav' })} />
        <Tile icon="cloud" title="Remote Service" color={t.remote} onPress={() => navigation.navigate('Services', { kind: 'remote' })} />
      </View>
      <Tile wide icon="time-outline" title="Order History" color={t.hist} onPress={() => navigation.navigate('History')} />
    </Page>
  );
}

/* ---------- Services / Order / History ---------- */
export function Services({ navigation, route }) {
  const { st, t } = useT(); const srv = useServer(); const { kind } = route.params;
  const [list, setList] = useState(null); const [q, setQ] = useState(''); const [err, setErr] = useState('');
  useEffect(() => { if (kind === 'fav') setList(st.fav); else api.getServices(srv, kind).then(setList).catch((e) => setErr(e.message)); }, []);
  const data = (list || []).filter((s) => (s.name || '').toLowerCase().includes(q.toLowerCase()));
  return (
    <Page>
      <Bar title={kind === 'fav' ? 'Favorite' : 'Remote Service'} nav={navigation} />
      <Field icon="search" placeholder="Search" value={q} onChangeText={setQ} />
      {!list && !err && <ActivityIndicator color={t.primary} style={{ marginTop: 30 }} />}
      {!!err && <Text style={{ color: '#d32f2f' }}>{err}</Text>}
      <FlatList data={data} keyExtractor={(s, i) => s.kind + s.id + i} renderItem={({ item }) => (
        <TouchableOpacity onPress={() => navigation.navigate('Order', { svc: item })} style={{ backgroundColor: t.card, borderRadius: 14, padding: 16, marginVertical: 6 }}>
          <Text style={{ color: t.text, fontSize: 17, fontWeight: '600' }}>{item.name}</Text>
          <Text style={{ color: t.sub }}>{item.group}  •  {item.time}</Text>
          <Text style={{ color: t.primary, fontWeight: '700' }}>$ {item.credit}</Text>
        </TouchableOpacity>
      )} />
    </Page>
  );
}

export function Order({ navigation, route }) {
  const { st, update, t } = useT(); const srv = useServer(); const { svc, scannedImei } = route.params;
  const [imei, setImei] = useState(scannedImei || ''); const [qnt, setQnt] = useState('1'); const [ref, setRef] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => { if (scannedImei) setImei(scannedImei); }, [scannedImei]);
  const isFav = st.fav.some((f) => f.id === svc.id && f.kind === svc.kind);
  const toggle = () => update({ fav: isFav ? st.fav.filter((f) => !(f.id === svc.id && f.kind === svc.kind)) : [...st.fav, svc] });
  const send = async () => {
    setBusy(true);
    try { const r = await api.placeOrder(srv, svc, { imei, qnt, ref }); Alert.alert('Order placed', r.MESSAGE || 'OK', [{ text: 'OK', onPress: () => navigation.navigate('History') }]); }
    catch (e) { Alert.alert('Erreur', e.message); } finally { setBusy(false); }
  };
  return (
    <Page>
      <Bar title="Place Order" nav={navigation} right={<TouchableOpacity onPress={toggle}><Ionicons name={isFav ? 'heart' : 'heart-outline'} size={28} color={t.primary} /></TouchableOpacity>} />
      <ScrollView>
        <Text style={{ color: t.text, fontSize: 20, fontWeight: '700' }}>{svc.name}</Text>
        <Text style={{ color: t.primary, fontSize: 18, marginVertical: 6 }}>$ {svc.credit}  •  {svc.time}</Text>
        {!!svc.info && <Text style={{ color: t.sub, marginBottom: 10 }}>{String(svc.info).replace(/<[^>]+>/g, ' ')}</Text>}
        <View>
          <Field icon="barcode-outline" placeholder="IMEI / Serial" value={imei} onChangeText={setImei} keyboardType="default" />
          <TouchableOpacity onPress={() => navigation.navigate('Scan', { target: 'Order', svc })} style={{ position: 'absolute', right: 16, top: 24 }}><Ionicons name="scan" size={24} color={t.primary} /></TouchableOpacity>
        </View>
        <Field icon="layers-outline" placeholder="Quantity" value={qnt} onChangeText={setQnt} keyboardType="number-pad" />
        <Field icon="pricetag-outline" placeholder="Reference (optionnel)" value={ref} onChangeText={setRef} />
        <Btn label={busy ? '...' : 'Place Order'} disabled={busy} onPress={send} />
      </ScrollView>
    </Page>
  );
}

export function History({ navigation }) {
  const { t } = useT(); const srv = useServer();
  const [list, setList] = useState(null); const [err, setErr] = useState('');
  useEffect(() => { api.getHistory(srv).then(setList).catch((e) => setErr(e.message)); }, []);
  return (
    <Page>
      <Bar title="Order History" nav={navigation} />
      {!list && !err && <ActivityIndicator color={t.primary} style={{ marginTop: 30 }} />}
      {!!err && <Text style={{ color: '#d32f2f' }}>{err}</Text>}
      <FlatList data={list || []} keyExtractor={(o, i) => String(o.id || i)} renderItem={({ item }) => (
        <View style={{ backgroundColor: t.card, borderRadius: 14, padding: 16, marginVertical: 6 }}>
          <Text style={{ color: t.text, fontWeight: '700' }}>#{item.id}  {item.service}</Text>
          <Text style={{ color: t.sub }}>{item.imei}  {item.date}</Text>
          <Text style={{ color: t.primary, fontWeight: '700' }}>{item.status}</Text>
          {!!item.code && <Text style={{ color: t.text }}>{item.code}</Text>}
        </View>
      )} />
    </Page>
  );
}
