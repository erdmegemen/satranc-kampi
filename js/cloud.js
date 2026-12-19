// Firebase layer: auth, profile, username, progress sync, friends, live friend games.
// The SDK (~1 MB) loads only when needed; without a config the site stays fully offline.
import { FIREBASE } from './firebase-config.js';
import { mergeState } from './sync.js';
import { Chess } from '../vendor/chess.js';

const V = 'https://www.gstatic.com/firebasejs/13.5.1/';
let A, F, auth, db, me = null, profile = null;
const listeners = new Set();
export const enabled = !!FIREBASE?.apiKey;
export const user = () => me && { uid: me.uid, email: me.email, ...profile };

export async function ready() {
  if (!enabled) return false;
  if (db) return true;
  const [app, a, f] = await Promise.all([import(V + 'firebase-app.js'), import(V + 'firebase-auth.js'), import(V + 'firebase-firestore.js')]);
  A = a; F = f;
  const fa = app.initializeApp(FIREBASE);
  auth = a.getAuth(fa); db = f.getFirestore(fa);
  await a.getRedirectResult(auth).catch(() => { });
  a.onAuthStateChanged(auth, async (u) => {
    me = u;
    profile = u ? (await f.getDoc(f.doc(db, 'users', u.uid))).data() || null : null;
    if (u && !profile) { profile = { name: u.displayName || '', username: '', photo: '', friends: [], created: Date.now() }; await f.setDoc(f.doc(db, 'users', u.uid), profile); }
    localStorage.setItem('satranc.auth', u ? '1' : '');
    listeners.forEach(cb => cb(user()));
  });
  return true;
}
export const onAuth = (cb) => { listeners.add(cb); return () => listeners.delete(cb); };
export const wasSignedIn = () => enabled && localStorage.getItem('satranc.auth') === '1';

// ---- sign in ----
export async function signInGoogle() {
  const p = new A.GoogleAuthProvider();
  // iOS home-screen apps block popups: fall back to a full-page redirect
  try { await A.signInWithPopup(auth, p); } catch (e) { if (/popup/.test(e.code)) await A.signInWithRedirect(auth, p); else throw e; }
}
export const signUpEmail = (e, p) => A.createUserWithEmailAndPassword(auth, e, p);
export const signInEmail = (e, p) => A.signInWithEmailAndPassword(auth, e, p);
export const resetPassword = (e) => A.sendPasswordResetEmail(auth, e);
export const signOut = () => A.signOut(auth);

// ---- profile ----
export async function saveProfile({ name, photo }) {
  const patch = {}; if (name != null) patch.name = name.slice(0, 40); if (photo != null) patch.photo = photo;
  await F.updateDoc(F.doc(db, 'users', me.uid), patch); Object.assign(profile, patch);
}
export const validUsername = (u) => /^[a-z0-9_]{3,20}$/.test(u);
export async function claimUsername(name) {
  name = name.toLowerCase().trim();
  if (!validUsername(name)) throw new Error('Kullanıcı adı 3-20 karakter: küçük harf, rakam, _');
  const old = profile.username;
  await F.runTransaction(db, async (t) => {
    const ref = F.doc(db, 'usernames', name), s = await t.get(ref);
    if (s.exists() && s.data().uid !== me.uid) throw new Error('Bu kullanıcı adı alınmış');
    if (!s.exists()) t.set(ref, { uid: me.uid }); // rules allow create only, no update
    if (old && old !== name) t.delete(F.doc(db, 'usernames', old));
    t.update(F.doc(db, 'users', me.uid), { username: name });
  });
  profile.username = name;
}
export async function deleteAccount() {
  if (profile.username) await F.deleteDoc(F.doc(db, 'usernames', profile.username));
  await F.deleteDoc(F.doc(db, 'users', me.uid, 'private', 'progress'));
  await F.deleteDoc(F.doc(db, 'users', me.uid));
  await A.deleteUser(me); // may require a recent sign-in; caller shows the error
}

// ---- progress sync ----
export async function pullState(local) {
  const s = await F.getDoc(F.doc(db, 'users', me.uid, 'private', 'progress'));
  return s.exists() ? mergeState(local, JSON.parse(s.data().json)) : local;
}
let pushT;
export function pushState(S) {
  if (!me) return;
  clearTimeout(pushT); // debounce: one write per burst of saves
  pushT = setTimeout(() => F.setDoc(F.doc(db, 'users', me.uid, 'private', 'progress'), { json: JSON.stringify(S), at: Date.now() }).catch(() => { }), 3000);
}

// ---- friends ----
export async function findUser(username) {
  const s = await F.getDoc(F.doc(db, 'usernames', username.toLowerCase().trim()));
  if (!s.exists()) return null;
  const u = await F.getDoc(F.doc(db, 'users', s.data().uid));
  return u.exists() ? { uid: s.data().uid, ...u.data() } : null;
}
export async function addFriend(username) {
  const f = await findUser(username);
  if (!f) throw new Error('Böyle bir kullanıcı yok');
  if (f.uid === me.uid) throw new Error('Kendini ekleyemezsin 🙂');
  await F.updateDoc(F.doc(db, 'users', me.uid), { friends: F.arrayUnion(f.uid) });
  profile.friends = [...new Set([...(profile.friends || []), f.uid])];
  return f;
}
export async function removeFriend(uid) {
  await F.updateDoc(F.doc(db, 'users', me.uid), { friends: F.arrayRemove(uid) });
  profile.friends = (profile.friends || []).filter(x => x !== uid);
}
export async function profiles(uids) {
  return (await Promise.all(uids.map(u => F.getDoc(F.doc(db, 'users', u))))).filter(s => s.exists()).map(s => ({ uid: s.id, ...s.data() }));
}

// ---- live friend games ----
const card = () => ({ uid: me.uid, name: profile.name || profile.username, username: profile.username, photo: profile.photo || '' });
export async function invite(friend, myColor) {
  const them = { uid: friend.uid, name: friend.name || friend.username, username: friend.username, photo: friend.photo || '' };
  const r = await F.addDoc(F.collection(db, 'games'), {
    players: [me.uid, friend.uid], w: myColor === 'w' ? card() : them, b: myColor === 'w' ? them : card(),
    by: me.uid, moves: [], status: 'invite', result: '', created: Date.now(), at: Date.now(),
  });
  return r.id;
}
export function watchGames(cb) {
  // no orderBy: array-contains + orderBy would need a composite index; 50 games are sorted here
  const q = F.query(F.collection(db, 'games'), F.where('players', 'array-contains', me.uid), F.limit(50));
  return F.onSnapshot(q, s => cb(s.docs.map(d => ({ id: d.id, ...d.data() })).sort((x, y) => y.at - x.at)), () => cb([]));
}
export const watchGame = (id, cb) => F.onSnapshot(F.doc(db, 'games', id), s => s.exists() && cb({ id, ...s.data() }));
export const accept = (id) => F.updateDoc(F.doc(db, 'games', id), { status: 'active', at: Date.now() });
export const decline = (id) => F.updateDoc(F.doc(db, 'games', id), { status: 'declined', at: Date.now() });
export async function resign(id) {
  await F.runTransaction(db, async (t) => {
    const g = (await t.get(F.doc(db, 'games', id))).data();
    if (g.status !== 'active') return;
    t.update(F.doc(db, 'games', id), { status: 'done', result: g.w.uid === me.uid ? '0-1' : '1-0', how: 'resign', at: Date.now() });
  });
}
// shortcut: legality is checked by the clients, not the server; fine between friends, add a Cloud Function if strangers play
export async function move(id, san) {
  await F.runTransaction(db, async (t) => {
    const ref = F.doc(db, 'games', id), g = (await t.get(ref)).data();
    if (g.status !== 'active') throw new Error('Oyun bitti');
    const c = new Chess(); g.moves.forEach(m => c.move(m));
    if ((c.turn() === 'w' ? g.w.uid : g.b.uid) !== me.uid) throw new Error('Sıra sende değil');
    const m = c.move(san);
    const over = c.isGameOver();
    t.update(ref, { moves: [...g.moves, m.san], at: Date.now(), ...(over ? { status: 'done', result: c.isCheckmate() ? (c.turn() === 'w' ? '0-1' : '1-0') : '1/2-1/2', how: c.isCheckmate() ? 'mate' : 'draw' } : {}) });
  });
}
