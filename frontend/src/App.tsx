import { useEffect, useState } from 'react';
import './App.css';

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  image?: string;
}

interface CartItem extends Product {
  qty: number;
}

interface Order {
  _id: string;
  customerEmail: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  items: { name: string; price: number; quantity: number }[];
}

interface User {
  id: string;
  name: string;
  email: string;
  role: 'client' | 'admin';
}

const API_URL = 'http://localhost:5000/api';

export function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [view, setView] = useState<'shop' | 'cart' | 'admin' | 'auth'>('shop');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Tous');
  const [customerEmail, setCustomerEmail] = useState('client@techstore.tn');
  const [loadingPay, setLoadingPay] = useState(false);
  const [paymentBanner, setPaymentBanner] = useState<'success' | 'cancel' | null>(null);

  // États Authentification (Login / Register)
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('techstore_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');

  // Formulaire Admin (Ajouter / Modifier un produit)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    category: 'PC Portable',
    stock: '',
    image: '',
  });

  const fetchProducts = async () => {
    const res = await fetch(`${API_URL}/products`);
    const data = await res.json();
    setProducts(data);
  };

  const fetchOrders = async () => {
    const res = await fetch(`${API_URL}/orders`);
    const data = await res.json();
    setOrders(data);
  };

  useEffect(() => {
    fetchProducts();
    fetchOrders();
    if (user?.email) {
      setCustomerEmail(user.email);
    }

    // Vérifier le retour depuis Stripe Checkout
    const params = new URLSearchParams(window.location.search);
    const payment = params.get('payment');
    const sessionId = params.get('session_id');

    if (payment === 'success' && sessionId) {
      fetch(`${API_URL}/orders/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      }).then(() => {
        setPaymentBanner('success');
        setCart([]);
        fetchProducts();
        fetchOrders();
        window.history.replaceState({}, '', '/');
      });
    } else if (payment === 'cancel') {
      setPaymentBanner('cancel');
      window.history.replaceState({}, '', '/');
    }
  }, []);

  // Soumission Login / Inscription
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const endpoint = authMode === 'login' ? 'login' : 'register';
    try {
      const res = await fetch(`${API_URL}/auth/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(authForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.message || 'Erreur d’authentification');
        return;
      }
      localStorage.setItem('techstore_token', data.token);
      localStorage.setItem('techstore_user', JSON.stringify(data.user));
      setUser(data.user);
      setCustomerEmail(data.user.email);
      setAuthForm({ name: '', email: '', password: '' });
      setView(data.user.role === 'admin' ? 'admin' : 'shop');
    } catch {
      setAuthError('Impossible de contacter le serveur');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('techstore_token');
    localStorage.removeItem('techstore_user');
    setUser(null);
    setView('shop');
  };

  // Gestion Panier
  const addToCart = (product: Product) => {
    if (product.stock <= 0) return;
    setCart((prev) => {
      const exists = prev.find((i) => i._id === product._id);
      if (exists) {
        return prev.map((i) =>
          i._id === product._id && i.qty < product.stock ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i._id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const totalCart = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  // Paiement Stripe
  const handleCheckout = async () => {
    if (!customerEmail) return alert('Veuillez saisir votre email');
    setLoadingPay(true);
    try {
      const res = await fetch(`${API_URL}/orders/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerEmail, items: cart }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert('Erreur Stripe : ' + (data.message || 'Impossible de créer la session'));
      }
    } catch {
      alert('Erreur de connexion au serveur');
    } finally {
      setLoadingPay(false);
    }
  };

  // CRUD Produits (Admin)
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
    };
    const url = editingId ? `${API_URL}/products/${editingId}` : `${API_URL}/products`;
    const method = editingId ? 'PUT' : 'POST';

    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    setEditingId(null);
    setForm({ name: '', description: '', price: '', category: 'PC Portable', stock: '', image: '' });
    fetchProducts();
  };

  const handleEditProduct = (p: Product) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      description: p.description,
      price: String(p.price),
      category: p.category,
      stock: String(p.stock),
      image: p.image || '',
    });
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Supprimer ce produit ?')) return;
    await fetch(`${API_URL}/products/${id}`, { method: 'DELETE' });
    fetchProducts();
  };

  const categories = ['Tous', ...Array.from(new Set(products.map((p) => p.category)))];
  const filteredProducts = products.filter(
    (p) =>
      (category === 'Tous' || p.category === category) &&
      p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', maxWidth: 1100, margin: '0 auto', padding: 20 }}>
      {/* Navbar */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #ddd', paddingBottom: 15, marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <h1 style={{ margin: 0, color: '#1e3a8a', cursor: 'pointer' }} onClick={() => setView('shop')}>⚡ TechStore</h1>
        <nav style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <button onClick={() => setView('shop')} style={{ padding: '8px 14px', fontWeight: view === 'shop' ? 'bold' : 'normal' }}>
            Boutique
          </button>
          <button onClick={() => setView('cart')} style={{ padding: '8px 14px', fontWeight: view === 'cart' ? 'bold' : 'normal' }}>
            Panier ({cart.reduce((s, i) => s + i.qty, 0)})
          </button>
          {user?.role === 'admin' && (
            <button onClick={() => { setView('admin'); fetchOrders(); }} style={{ padding: '8px 14px', fontWeight: view === 'admin' ? 'bold' : 'normal' }}>
              Admin & Commandes
            </button>
          )}
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 8 }}>
              <span style={{ fontSize: 14 }}>👤 <strong>{user.name}</strong> ({user.role})</span>
              <button onClick={handleLogout} style={{ padding: '6px 12px', background: '#dc2626', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}>
                Déconnexion
              </button>
            </div>
          ) : (
            <button onClick={() => setView('auth')} style={{ padding: '8px 14px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}>
              Connexion / Inscription
            </button>
          )}
        </nav>
      </header>

      {/* Bannière Confirmation Paiement */}
      {paymentBanner === 'success' && (
        <div style={{ background: '#dcfce7', color: '#166534', padding: 15, borderRadius: 8, marginBottom: 20, display: 'flex', justifyContent: 'space-between' }}>
          <span>✅ <strong>Paiement réussi !</strong> Votre commande est enregistrée comme payée et le stock a été mis à jour.</span>
          <button onClick={() => setPaymentBanner(null)}>✕</button>
        </div>
      )}
      {paymentBanner === 'cancel' && (
        <div style={{ background: '#fee2e2', color: '#991b1b', padding: 15, borderRadius: 8, marginBottom: 20, display: 'flex', justifyContent: 'space-between' }}>
          <span>❌ Paiement annulé. Votre panier est toujours conservé.</span>
          <button onClick={() => setPaymentBanner(null)}>✕</button>
        </div>
      )}

      {/* VUE AUTHENTIFICATION (LOGIN / REGISTER) */}
      {view === 'auth' && (
        <div style={{ maxWidth: 420, margin: '40px auto', padding: 25, border: '1px solid #e5e7eb', borderRadius: 10 }}>
          <h2 style={{ marginTop: 0 }}>{authMode === 'login' ? '🔐 Connexion' : '📝 Créer un compte'}</h2>
          {authError && (
            <div style={{ background: '#fee2e2', color: '#991b1b', padding: 10, borderRadius: 6, marginBottom: 15 }}>
              {authError}
            </div>
          )}
          <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {authMode === 'register' && (
              <input
                required
                placeholder="Nom complet (ex: Meriem)"
                value={authForm.name}
                onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                style={{ padding: 10, borderRadius: 6, border: '1px solid #ccc' }}
              />
            )}
            <input
              required
              type="email"
              placeholder="Email (ex: admin@techstore.tn)"
              value={authForm.email}
              onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              style={{ padding: 10, borderRadius: 6, border: '1px solid #ccc' }}
            />
            <input
              required
              type="password"
              placeholder="Mot de passe"
              value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              style={{ padding: 10, borderRadius: 6, border: '1px solid #ccc' }}
            />
            <button type="submit" style={{ padding: 12, background: '#1e3a8a', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 'bold', cursor: 'pointer' }}>
              {authMode === 'login' ? 'Se connecter' : 'S’inscrire'}
            </button>
          </form>
          <p style={{ marginTop: 15, fontSize: 14, textAlign: 'center' }}>
            {authMode === 'login' ? 'Pas encore de compte ? ' : 'Déjà inscrit ? '}
            <button
              type="button"
              onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setAuthError(''); }}
              style={{ background: 'none', border: 'none', color: '#2563eb', textDecoration: 'underline', cursor: 'pointer' }}
            >
              {authMode === 'login' ? 'Créer un compte' : 'Se connecter'}
            </button>
          </p>
          <p style={{ fontSize: 12, color: '#6b7280', marginTop: 10 }}>
            💡 Astuce : inscrivez-vous avec un email contenant <strong>admin</strong> (ex: <code>admin@techstore.tn</code>) pour accéder à l’espace Admin.
          </p>
        </div>
      )}

      {/* VUE BOUTIQUE */}
      {view === 'shop' && (
        <div>
          <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
            <input
              placeholder="Rechercher un produit..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ flex: 1, padding: 10, borderRadius: 6, border: '1px solid #ccc' }}
            />
            <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ padding: 10, borderRadius: 6 }}>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 20 }}>
            {filteredProducts.map((p) => (
              <div key={p._id} style={{ border: '1px solid #e5e7eb', borderRadius: 10, padding: 15, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <img
                    src={p.image || 'https://placehold.co/300x180?text=TechStore'}
                    alt={p.name}
                    style={{ width: '100%', height: 150, objectFit: 'cover', borderRadius: 6 }}
                  />
                  <span style={{ fontSize: 12, color: '#2563eb', fontWeight: 'bold' }}>{p.category}</span>
                  <h3 style={{ margin: '6px 0' }}>{p.name}</h3>
                  <p style={{ fontSize: 14, color: '#555' }}>{p.description}</p>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
                    <strong style={{ fontSize: 18 }}>{p.price} $</strong>
                    <span style={{ fontSize: 13, color: p.stock > 0 ? '#16a34a' : '#dc2626' }}>
                      {p.stock > 0 ? `Stock: ${p.stock}` : 'Rupture'}
                    </span>
                  </div>
                  <button
                    disabled={p.stock <= 0}
                    onClick={() => addToCart(p)}
                    style={{ width: '100%', marginTop: 10, padding: 10, background: p.stock > 0 ? '#2563eb' : '#9ca3af', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}
                  >
                    Ajouter au panier
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VUE PANIER + STRIPE */}
      {view === 'cart' && (
        <div>
          <h2>🛒 Votre Panier</h2>
          {cart.length === 0 ? (
            <p>Votre panier est vide.</p>
          ) : (
            <div>
              {cart.map((item) => (
                <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee', padding: '12px 0' }}>
                  <div>
                    <strong>{item.name}</strong> — {item.price} $
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <button onClick={() => updateQty(item._id, -1)}>-</button>
                    <span>{item.qty}</span>
                    <button onClick={() => updateQty(item._id, 1)}>+</button>
                    <strong>{item.price * item.qty} $</strong>
                  </div>
                </div>
              ))}

              <div style={{ marginTop: 20, padding: 20, background: '#f9fafb', borderRadius: 8 }}>
                <h3>Total : {totalCart} $</h3>
                <div style={{ marginBottom: 12 }}>
                  <label>Email pour le reçu : </label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    style={{ padding: 8, width: 260, borderRadius: 6, border: '1px solid #ccc' }}
                  />
                </div>
                <button
                  onClick={handleCheckout}
                  disabled={loadingPay}
                  style={{ padding: '12px 24px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: 6, fontSize: 16, fontWeight: 'bold', cursor: 'pointer' }}
                >
                  {loadingPay ? 'Redirection vers Stripe...' : '💳 Payer par carte (Stripe)'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* VUE ADMIN & COMMANDES */}
      {view === 'admin' && user?.role === 'admin' && (
        <div>
          <h2>📦 Commandes Clients ({orders.length})</h2>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 30 }}>
            <thead>
              <tr style={{ background: '#f3f4f6', textAlign: 'left' }}>
                <th style={{ padding: 10 }}>Client</th>
                <th style={{ padding: 10 }}>Articles</th>
                <th style={{ padding: 10 }}>Total</th>
                <th style={{ padding: 10 }}>Statut</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                  <td style={{ padding: 10 }}>{o.customerEmail}</td>
                  <td style={{ padding: 10 }}>
                    {o.items.map((i, idx) => (
                      <div key={idx}>{i.name} (x{i.quantity})</div>
                    ))}
                  </td>
                  <td style={{ padding: 10 }}><strong>{o.totalAmount} $</strong></td>
                  <td style={{ padding: 10 }}>
                    <span style={{ padding: '4px 8px', borderRadius: 4, background: o.status === 'payée' ? '#dcfce7' : '#fef3c7', color: o.status === 'payée' ? '#166534' : '#92400e', fontWeight: 'bold' }}>
                      {o.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2>⚙️ Gestion des Produits</h2>
          <form onSubmit={handleSaveProduct} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
            <input required placeholder="Nom" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={{ padding: 8 }} />
            <input required placeholder="Catégorie" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} style={{ padding: 8 }} />
            <input required type="number" placeholder="Prix ($)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} style={{ padding: 8 }} />
            <input required type="number" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} style={{ padding: 8 }} />
            <input placeholder="URL Image" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} style={{ padding: 8 }} />
            <input required placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} style={{ padding: 8 }} />
            <button type="submit" style={{ gridColumn: 'span 2', padding: 10, background: '#1e3a8a', color: '#fff', border: 'none', borderRadius: 6 }}>
              {editingId ? 'Mettre à jour le produit' : 'Ajouter le produit'}
            </button>
          </form>

          {products.map((p) => (
            <div key={p._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #eee' }}>
              <span><strong>{p.name}</strong> — {p.price} $ (Stock: {p.stock})</span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => handleEditProduct(p)}>Modifier</button>
                <button onClick={() => handleDeleteProduct(p._id)} style={{ color: 'red' }}>Supprimer</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;