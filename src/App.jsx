import { useState } from "react";

const API_BASE = "http://localhost:8000/api";

const s = {
  wrap: { maxWidth: 640, margin: "40px auto", fontFamily: "sans-serif", padding: "0 16px" },
  card: { border: "1px solid #ddd", borderRadius: 8, padding: 16, marginBottom: 16 },
  input: { display: "block", width: "100%", marginBottom: 8, padding: "8px", boxSizing: "border-box", border: "1px solid #ccc", borderRadius: 4, background: "white", color: "black" },
  btn: { padding: "7px 18px", cursor: "pointer", background: "#f0f0f0", color: "black", border: "1px solid #ccc", borderRadius: 4, marginRight: 8 },
  btnRed: { padding: "4px 10px", cursor: "pointer", background: "#ffebee", border: "1px solid #ef9a9a", borderRadius: 4, fontSize: 13, color: "#c62828" },
  ok: { background: "#e8f5e9", border: "1px solid #a5d6a7", borderRadius: 6, padding: "8px 12px", marginBottom: 12, fontSize: 14, color: "#2e7d32" },
  err: { background: "#ffebee", border: "1px solid #ef9a9a", borderRadius: 6, padding: "8px 12px", marginBottom: 12, fontSize: 14, color: "#c62828", wordBreak: "break-all" },
  warn: { background: "#fff3e0", border: "1px solid #ffcc80", borderRadius: 6, padding: "8px 12px", marginBottom: 12, fontSize: 14, color: "#e65100" },
  badge: (admin) => ({ display: "inline-block", padding: "3px 10px", borderRadius: 12, fontSize: 12, fontWeight: "bold", background: admin ? "#e8eaf6" : "#f3e5f5", color: admin ? "#3949ab" : "#7b1fa2" }),
  row: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "1px solid #eee", paddingBottom: 10, marginBottom: 10 },
};

export default function App() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);   // { username, role, is_staff, is_superuser }
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  // Create item form
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");

  // Admin panel result
  const [adminData, setAdminData] = useState(null);

  const clear = () => { setStatus(""); setError(""); };

  // ─── Auth ────────────────────────────────────────────────────────────────
  const login = async () => {
    clear();
    try {
      const res = await fetch(`${API_BASE}/token/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError("Login failed: " + JSON.stringify(data)); return; }

      setToken(data.access);

      // Immediately fetch current user role
      const meRes = await fetch(`${API_BASE}/me/`, { headers: { Authorization: `Bearer ${data.access}` } });
      const meData = await meRes.json();
      setUser(meData);
      setStatus(`Logged in as "${meData.username}" — role: ${meData.role}`);
    } catch (e) { setError("Network error: " + e.message); }
  };

  const logout = () => {
    setToken(null); setUser(null); setItems([]); setAdminData(null);
    setStatus("Logged out."); setError("");
  };

  // ─── Items ───────────────────────────────────────────────────────────────
  const fetchItems = async () => {
    clear();
    try {
      const res = await fetch(`${API_BASE}/items/`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (res.ok) { setItems(data); setStatus("Items fetched."); }
      else { setError(`${res.status} — ` + JSON.stringify(data)); setItems([]); }
    } catch (e) { setError("Network error: " + e.message); }
  };

  const createItem = async () => {
    clear();
    try {
      const res = await fetch(`${API_BASE}/items/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name, description, price, quantity }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus(`Item "${data.name}" created.`);
        setName(""); setDescription(""); setPrice(""); setQuantity("");
        fetchItems();
      } else { setError(`${res.status} — ` + JSON.stringify(data)); }
    } catch (e) { setError("Network error: " + e.message); }
  };

  const deleteItem = async (id, itemName) => {
    clear();
    try {
      const res = await fetch(`${API_BASE}/items/${id}/`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) { setStatus(data.message || "Item deleted."); fetchItems(); }
      else { setError(`${res.status} — ` + JSON.stringify(data)); }
    } catch (e) { setError("Network error: " + e.message); }
  };

  // ─── Admin panel ─────────────────────────────────────────────────────────
  const hitAdminPanel = async () => {
    clear(); setAdminData(null);
    try {
      const res = await fetch(`${API_BASE}/admin-panel/`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (res.ok) { setAdminData(data); setStatus("Admin panel accessed."); }
      else { setError(`${res.status} — ` + JSON.stringify(data)); }
    } catch (e) { setError("Network error: " + e.message); }
  };

  const isAdmin = user && (user.is_staff || user.is_superuser);

  // ─── UI ──────────────────────────────────────────────────────────────────
  return (
    <div style={s.wrap}>
      <h1 style={{ fontSize: 22, marginBottom: 4 }}>Items API — Auth Demo</h1>

      {status && <div style={s.ok}>{status}</div>}
      {error && <div style={s.err}>{error}</div>}

      {/* ── NOT LOGGED IN ── */}
      {!token ? (
        <div style={s.card}>
          <h2 style={{ fontSize: 16, marginTop: 0 }}>Login</h2>
          <input placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} style={s.input} />
          <input placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} style={s.input} />
          <button style={s.btn} onClick={login}>Login</button>
          <button style={s.btn} onClick={fetchItems}>Fetch Items (no token)</button>
          <button style={s.btn} onClick={hitAdminPanel}>Admin Panel (no token)</button>
        </div>
      ) : (
        <>
          {/* ── User Info Bar ── */}
          <div style={{ ...s.card, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <span style={s.badge(isAdmin)}>{isAdmin ? "Admin / Staff" : "Regular User"}</span>
            <strong style={{ fontSize: 14 }}>{user?.username}</strong>
            <button style={s.btn} onClick={fetchItems}>Fetch Items</button>
            <button style={s.btn} onClick={hitAdminPanel}>Hit Admin Panel</button>
            <button style={s.btn} onClick={logout}>Logout</button>
          </div>

          {/* ── Admin Panel Result ── */}
          {adminData && (
            <div style={{ ...s.card, background: "#f3e5f5" }}>
              <strong>Admin Panel Response:</strong>
              <pre style={{ margin: "8px 0 0", fontSize: 13 }}>{JSON.stringify(adminData, null, 2)}</pre>
            </div>
          )}

          {/* ── Create Item (admin only UI) ── */}
          {isAdmin ? (
            <div style={s.card}>
              <h2 style={{ fontSize: 16, marginTop: 0 }}>Create Item <span style={{ fontWeight: "normal", fontSize: 12, color: "#888" }}>(admin only)</span></h2>
              <input placeholder="Name" value={name} onChange={e => setName(e.target.value)} style={s.input} />
              <input placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} style={s.input} />
              <input placeholder="Price" value={price} onChange={e => setPrice(e.target.value)} style={s.input} />
              <input placeholder="Quantity" value={quantity} onChange={e => setQuantity(e.target.value)} style={s.input} />
              <button style={s.btn} onClick={createItem}>Create</button>
            </div>
          ) : (
            <div style={s.warn}>You are logged in as a regular user. You can view items but cannot create, edit, or delete them.</div>
          )}

          {/* ── Items List ── */}
          {items.length > 0 && (
            <div style={s.card}>
              <h2 style={{ fontSize: 16, marginTop: 0 }}>Items ({items.length})</h2>
              {items.map(item => (
                <div key={item.id} style={s.row}>
                  <div>
                    <strong style={{ fontSize: 15 }}>{item.name}</strong>
                    <p style={{ margin: "2px 0", fontSize: 13, color: "#555" }}>{item.description}</p>
                    <span style={{ fontSize: 13 }}>₱{item.price} · qty: {item.quantity}</span>
                  </div>
                  {isAdmin && (
                    <button style={s.btnRed} onClick={() => deleteItem(item.id, item.name)}>Delete</button>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}