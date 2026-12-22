import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

const items = [
  ['Karak Chai', 120, 'Drinks', '☕', 'Strong milk tea with cardamom.'],
  ['Cold Coffee', 350, 'Drinks', '🥤', 'Chilled coffee with cream.'],
  ['Mint Lemonade', 220, 'Drinks', '🍋', 'Fresh lemon and mint.'],
  ['Club Sandwich', 480, 'Food', '🥪', 'Chicken, egg and salad with fries.'],
  ['Zinger Burger', 520, 'Food', '🍔', 'Crispy chicken fillet burger.'],
  ['Chocolate Cake', 300, 'Dessert', '🍰', 'Soft slice with chocolate sauce.'],
] as const;

const Btn = ({ t, on, alt }: any) => (
  <Pressable accessibilityRole="button" onPress={on} style={[s.btn, alt && s.alt]}>
    <Text style={[s.btnText, alt && s.altText]}>{t}</Text>
  </Pressable>
);
const Field = ({ label, ...p }: any) => (
  <View><Text style={s.text}>{label}</Text><TextInput style={s.input} {...p} /></View>
);

export default function App() {
  const [screen, setScreen] = useState('Splash');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [table, setTable] = useState('');
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');
  const [item, setItem] = useState(0);
  const [cart, setCart] = useState<number[]>(items.map(() => 0));
  const [method, setMethod] = useState('Cash at counter');
  const [orders, setOrders] = useState<number[]>([]);
  const [step, setStep] = useState(1);
  const [msg, setMsg] = useState('');

  const go = (x: string) => { setMsg(''); setScreen(x); };
  const count = cart.reduce((a, b) => a + b, 0);
  const total = cart.reduce((a, q, i) => a + q * items[i][1], 0);
  const change = (i: number, n: number) => {
    setCart(cart.map((q, j) => (j === i ? Math.max(0, q + n) : q)));
    setMsg(n > 0 ? items[i][0] + ' added to cart' : 'Item removed');
  };

  useEffect(() => {
    if (screen !== 'Tracking') return;
    const t = setInterval(() => setStep((v) => Math.min(3, v + 1)), 4000);
    return () => clearInterval(t);
  }, [screen]);

  const login = () => {
    if (!/^\S+@\S+\.\S+$/.test(email)) return setMsg('Enter a valid email address.');
    if (pass.length < 6) return setMsg('Password needs at least 6 characters.');
    go('Scan');
  };
  const openTable = () => {
    const n = Number(table);
    if (!(n >= 1 && n <= 20)) return setMsg('Enter a table number from 1 to 20.');
    go('Home');
  };
  const order = () => {
    setOrders([total, ...orders]);
    setCart(items.map(() => 0));
    setStep(1);
    go('Tracking');
  };

  const row = (i: number) => (
    <View key={i} style={s.card}>
      <Text style={s.head}>{items[i][3]} {items[i][0]}</Text>
      <Text style={s.text}>Rs. {items[i][1]}</Text>
      <Btn alt t="Details" on={() => { setItem(i); go('Item'); }} />
      <Btn t="Add to cart" on={() => change(i, 1)} />
    </View>
  );

  const screens: any = {
    Splash: (
      <View style={s.center}>
        <Text style={s.big}>☕</Text>
        <Text style={s.title}>Chai Corner</Text>
        <Text style={s.text}>Scan, order and relax.</Text>
        <Btn t="Get started" on={() => go('Login')} />
      </View>
    ),
    Login: (
      <View>
        <Text style={s.title}>Login</Text>
        <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <Field label="Password (6+ characters)" value={pass} onChangeText={setPass} secureTextEntry />
        <Btn t="Continue" on={login} />
      </View>
    ),
    Scan: (
      <View>
        <Text style={s.title}>Scan your table</Text>
        <Text style={s.big}>🔳</Text>
        <Text style={s.text}>This demo has no camera. Enter the number under the QR code.</Text>
        <Field label="Table number (1 to 20)" value={table} onChangeText={setTable} keyboardType="number-pad" />
        <Btn t="Open menu" on={openTable} />
      </View>
    ),
    Home: (
      <View>
        <Text style={s.title}>Welcome to Table {table}</Text>
        <Btn t="See full menu" on={() => go('Menu')} />
        <Text style={s.head}>Popular today</Text>
        {[0, 4].map(row)}
      </View>
    ),
    Menu: (
      <View>
        <Text style={s.title}>Menu</Text>
        <TextInput style={s.input} placeholder="Search food or drink" value={query} onChangeText={setQuery} />
        <View style={s.line}>
          {['All', 'Drinks', 'Food', 'Dessert'].map((c) => <Btn key={c} t={c} alt={cat !== c} on={() => setCat(c)} />)}
        </View>
        {items.map((x, i) => (cat === 'All' || x[2] === cat) && x[0].toLowerCase().includes(query.toLowerCase()) ? row(i) : null)}
      </View>
    ),
    Item: (
      <View>
        <Text style={s.big}>{items[item][3]}</Text>
        <Text style={s.title}>{items[item][0]}</Text>
        <Text style={s.text}>{items[item][4]}</Text>
        <Text style={s.head}>Rs. {items[item][1]}</Text>
        <Btn t="Add to cart" on={() => change(item, 1)} />
        <Btn alt t="Back to menu" on={() => go('Menu')} />
      </View>
    ),
    Cart: (
      <View>
        <Text style={s.title}>Your cart</Text>
        {cart.map((q, i) => q > 0 && (
          <View key={i} style={s.card}>
            <Text style={s.head}>{items[i][0]} x {q}</Text>
            <View style={s.line}><Btn alt t="Remove one" on={() => change(i, -1)} /><Btn t="Add one" on={() => change(i, 1)} /></View>
          </View>
        ))}
        {count ? <><Text style={s.head}>Total: Rs. {total}</Text><Btn t="Go to payment" on={() => go('Payment')} /></>
          : <><Text style={s.text}>Your cart is empty.</Text><Btn t="Choose items" on={() => go('Menu')} /></>}
      </View>
    ),
    Payment: (
      <View>
        <Text style={s.title}>Payment</Text>
        <Text style={s.head}>Table {table}, total Rs. {total}</Text>
        {['Cash at counter', 'Card at table'].map((m) => <Btn key={m} t={m} alt={method !== m} on={() => setMethod(m)} />)}
        <Btn t="Place order" on={order} />
        <Btn alt t="Back to cart" on={() => go('Cart')} />
      </View>
    ),
    Tracking: (
      <View>
        <Text style={s.title}>Order tracking</Text>
        {orders.length ? ['Order received', 'Being prepared', 'Served to your table'].map((t, i) => (
          <Text key={t} style={s.card}>{i < step ? '✅' : '⏳'} {t}</Text>
        )) : <Text style={s.text}>No order yet.</Text>}
      </View>
    ),
    Profile: (
      <View>
        <Text style={s.title}>Profile</Text>
        <Text style={s.text}>{email}</Text>
        <Text style={s.head}>Order history</Text>
        {orders.length ? orders.map((o, i) => <Text key={i} style={s.card}>Order {orders.length - i}: Rs. {o}</Text>)
          : <Text style={s.text}>No orders yet.</Text>}
        <Btn alt t="Log out" on={() => { setPass(''); go('Login'); }} />
      </View>
    ),
  };

  const tabs = !['Splash', 'Login', 'Scan'].includes(screen);
  return (
    <View style={s.app}>
      <ScrollView key={screen} contentContainerStyle={s.body}>
        {screens[screen]}
      </ScrollView>
      {!!msg && <Text style={s.msg}>{msg}</Text>}
      {tabs && (
        <View style={s.tabs}>
          {[['Home', 'Home'], ['Menu', 'Menu'], ['Cart', `Cart (${count})`], ['Tracking', 'Track'], ['Profile', 'Profile']].map(([to, label]) => (
            <Pressable key={to} onPress={() => go(to)} style={s.tab}>
              <Text style={[s.tabText, screen === to && s.active]}>{label}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const green = '#14533c';
const s = StyleSheet.create({
  app: { flex: 1, width: '100%', maxWidth: 420, alignSelf: 'center', backgroundColor: '#fbfdfc' },
  body: { flexGrow: 1, padding: 20, paddingTop: 50 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  big: { fontSize: 70, textAlign: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', color: green, marginBottom: 14 },
  head: { fontSize: 19, fontWeight: 'bold', color: '#17211d', marginVertical: 8 },
  text: { fontSize: 16, color: '#17211d', marginVertical: 4 },
  input: { borderWidth: 1, borderColor: '#78917f', borderRadius: 8, padding: 12, fontSize: 16, marginBottom: 10, backgroundColor: '#fff' },
  btn: { backgroundColor: green, borderColor: green, borderWidth: 2, borderRadius: 8, padding: 11, alignItems: 'center', margin: 4 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  alt: { backgroundColor: '#fff' },
  altText: { color: green },
  card: { borderWidth: 1, borderColor: '#c5d8ce', borderRadius: 10, padding: 14, marginBottom: 12, backgroundColor: '#fff', fontSize: 17 },
  line: { flexDirection: 'row', flexWrap: 'wrap' },
  msg: { backgroundColor: '#ffe8a8', padding: 10, textAlign: 'center', fontSize: 15 },
  tabs: { flexDirection: 'row', backgroundColor: green },
  tab: { flex: 1, paddingVertical: 16, alignItems: 'center' },
  tabText: { color: '#fff', fontSize: 14 },
  active: { color: '#ffc83d', fontWeight: 'bold' },
});
