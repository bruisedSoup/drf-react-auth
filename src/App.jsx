import { useState } from "react";

const API_BASE = "http://localhost:8000/api";

export default function App() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState(null);
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  // Form state for creating items
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");

  const login = async () => {
    setError("");
    try {
      const res = await fetch(`${API_BASE}/token/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (res.ok) {
        setToken(data.access);
        setStatus("Logged in successfully.");
      } else {
        setError("Login failed: " + JSON.stringify(data));
      }
    } catch (e) {
      setError("Network error: " + e.message);
    }
  };

  const fetchItems = async () => {
    setError("");
    try {
      const res = await fetch(`${API_BASE}/items/`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (res.ok) {
        setItems(data);
        setStatus("Items fetched.");
      } else {
        setError(`${res.status} - ` + JSON.stringify(data));
        setItems([]);
      }
    } catch (e) {
      setError("Network error: " + e.message);
    }
  };

  const createItem = async () => {
    setError("");
    try {
      const res = await fetch(`${API_BASE}/items/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, description, price, quantity }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus(`Item "${data.name}" created.`);
        setName(""); setDescription(""); setPrice(""); setQuantity("");
        fetchItems();
      } else {
        setError("Create failed: " + JSON.stringify(data));
      }
    } catch (e) {
      setError("Network error: " + e.message);
    }
  };

  const deleteItem = async (id, itemName) => {
    setError("");
    try {
      const res = await fetch(`${API_BASE}/items/${id}/`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setStatus(data.message || `Item deleted.`);
        fetchItems();
      } else {
        setError("Delete failed: " + JSON.stringify(data));
      }
    } catch (e) {
      setError("Network error: " + e.message);
    }
  };

  const logout = () => {
    setToken(null);
    setItems([]);
    setStatus("Logged out.");
  };

  return (
    <div style={{ maxWidth: 600, margin: "40px auto", fontFamily: "sans-serif", padding: "0 16px" }}>
      <h1 style={{ fontSize: 22, marginBottom: 4 }}>Items API</h1>

      {/* Status / Error */}
      {status && <div style={{ background: "#e8f5e9", border: "1px solid #a5d6a7", borderRadius: 6, padding: "8px 12px", marginBottom: 12, fontSize: 14, color: "#2e7d32" }}>{status}</div>}
      {error && <div style={{ background: "#ffebee", border: "1px solid #ef9a9a", borderRadius: 6, padding: "8px 12px", marginBottom: 12, fontSize: 14, wordBreak: "break-all", color: "#c62828" }}>{error}</div>}

      {/* Login */}
      {!token ? (
        <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 16, marginBottom: 20 }}>
          <h2 style={{ fontSize: 16, marginTop: 0 }}>Login</h2>
          <input placeholder="Username" value={username} onChange={e => setUsername(e.target.value)}
            style={{ display: "block", width: "100%", marginBottom: 8, padding: "8px", boxSizing: "border-box", border: "1px solid #ccc", borderRadius: 4, background: "white", color: "black" }} />
          <input placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)}
            style={{ display: "block", width: "100%", marginBottom: 12, padding: "8px", boxSizing: "border-box", border: "1px solid #ccc", borderRadius: 4, background: "white", color: "black" }} />
          <button onClick={login} style={{ padding: "8px 20px", cursor: "pointer", background: "#f0f0f0", color: "black", border: "1px solid #ccc", borderRadius: 4 }}>Login</button>
          <button onClick={fetchItems} style={{ marginLeft: 8, padding: "8px 20px", cursor: "pointer", background: "#f0f0f0", color: "black", border: "1px solid #ccc", borderRadius: 4 }}>
            Fetch Items (no auth)
          </button>
        </div>
      ) : (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
            <span style={{ fontSize: 14, color: "#2e7d32", fontWeight: "bold" }}>Authenticated</span>
            <button onClick={fetchItems} style={{ padding: "6px 16px", cursor: "pointer", background: "#f0f0f0", color: "black", border: "1px solid #ccc", borderRadius: 4 }}>Fetch Items</button>
            <button onClick={logout} style={{ padding: "6px 16px", cursor: "pointer", background: "#f0f0f0", color: "black", border: "1px solid #ccc", borderRadius: 4 }}>Logout</button>
          </div>

          {/* Create Item */}
          <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 16, marginBottom: 20 }}>
            <h2 style={{ fontSize: 16, marginTop: 0 }}>Create Item</h2>
            <input placeholder="Name" value={name} onChange={e => setName(e.target.value)}
              style={{ display: "block", width: "100%", marginBottom: 8, padding: "8px", boxSizing: "border-box", border: "1px solid #ccc", borderRadius: 4, background: "white", color: "black" }} />
            <input placeholder="Description" value={description} onChange={e => setDescription(e.target.value)}
              style={{ display: "block", width: "100%", marginBottom: 8, padding: "8px", boxSizing: "border-box", border: "1px solid #ccc", borderRadius: 4, background: "white", color: "black" }} />
            <input placeholder="Price" value={price} onChange={e => setPrice(e.target.value)}
              style={{ display: "block", width: "100%", marginBottom: 8, padding: "8px", boxSizing: "border-box", border: "1px solid #ccc", borderRadius: 4, background: "white", color: "black" }} />
            <input placeholder="Quantity" value={quantity} onChange={e => setQuantity(e.target.value)}
              style={{ display: "block", width: "100%", marginBottom: 12, padding: "8px", boxSizing: "border-box", border: "1px solid #ccc", borderRadius: 4, background: "white", color: "black" }} />
            <button onClick={createItem} style={{ padding: "8px 20px", cursor: "pointer", background: "#f0f0f0", color: "black", border: "1px solid #ccc", borderRadius: 4 }}>Create</button>
          </div>

          {/* Items List */}
          {items.length > 0 && (
            <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 16 }}>
              <h2 style={{ fontSize: 16, marginTop: 0 }}>Items ({items.length})</h2>
              {items.map(item => (
                <div key={item.id} style={{ borderBottom: "1px solid #eee", paddingBottom: 10, marginBottom: 10, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <strong style={{ fontSize: 15 }}>{item.name}</strong>
                    <p style={{ margin: "2px 0", fontSize: 13, color: "#555" }}>{item.description}</p>
                    <span style={{ fontSize: 13 }}>₱{item.price} · qty: {item.quantity}</span>
                  </div>
                  <button onClick={() => deleteItem(item.id, item.name)}
                    style={{ padding: "4px 10px", cursor: "pointer", background: "#ffebee", border: "1px solid #ef9a9a", borderRadius: 4, fontSize: 13, color: "#c62828" }}>
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}