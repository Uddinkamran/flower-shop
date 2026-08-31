import { useEffect, useMemo, useState } from "react";

const OCCASIONS = ["All", "Romance", "Birthday", "Sympathy", "Home"];

function money(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

export default function App() {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [occasion, setOccasion] = useState("All");
  const [cart, setCart] = useState([]);
  const [view, setView] = useState("shop");
  const [order, setOrder] = useState(null);
  const [form, setForm] = useState({ customerName: "", email: "", address: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/products")
      .then((res) => {
        if (!res.ok) throw new Error("Could not load the shop.");
        return res.json();
      })
      .then((data) => {
        setProducts(data);
        setStatus("ready");
      })
      .catch((err) => {
        setError(err.message);
        setStatus("error");
      });
  }, []);

  const visible = useMemo(
    () => (occasion === "All" ? products : products.filter((p) => p.occasion === occasion)),
    [products, occasion],
  );

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  function addToCart(product) {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) {
        return current.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...current, { id: product.id, name: product.name, price: product.price, quantity: 1 }];
    });
  }

  function updateQty(id, delta) {
    setCart((current) =>
      current
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0),
    );
  }

  async function placeOrder(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          items: cart.map((item) => ({ productId: item.id, quantity: item.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Checkout failed.");
      setOrder(data);
      setCart([]);
      setView("thanks");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page">
      <header className="topbar">
        <button className="brand" type="button" onClick={() => setView("shop")}>
          Bloom & Stem
        </button>
        <nav>
          <button type="button" onClick={() => setView("shop")}>
            Shop
          </button>
          <button type="button" className="cart-btn" onClick={() => setView("cart")}>
            Cart <span>{cartCount}</span>
          </button>
        </nav>
      </header>

      {status === "loading" && <p className="banner">Gathering today's stems…</p>}
      {status === "error" && <p className="banner error">{error}</p>}

      {view === "shop" && status === "ready" && (
        <main>
          <section className="hero">
            <p className="eyebrow">Neighborhood florist</p>
            <h1>Bouquets cut this morning, wrapped for the door.</h1>
            <p>
              Browse the cooler, add stems to your cart, and we’ll confirm your order through the shop
              desk.
            </p>
          </section>

          <div className="filters" role="tablist" aria-label="Occasion">
            {OCCASIONS.map((label) => (
              <button
                key={label}
                type="button"
                role="tab"
                aria-selected={occasion === label}
                className={occasion === label ? "chip active" : "chip"}
                onClick={() => setOccasion(label)}
              >
                {label}
              </button>
            ))}
          </div>

          <section className="grid">
            {visible.map((product) => (
              <article key={product.id} className="card">
                <img src={product.image} alt={product.name} />
                <div className="card-body">
                  <p className="tag">{product.occasion}</p>
                  <h2>{product.name}</h2>
                  <p>{product.description}</p>
                  <p className="stems">
                    {product.stems} {product.stems === 1 ? "stem" : "stems"}
                  </p>
                  <div className="card-footer">
                    <strong>{money(product.price)}</strong>
                    <button type="button" onClick={() => addToCart(product)}>
                      Add to cart
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        </main>
      )}

      {view === "cart" && (
        <main className="narrow">
          <h1>Your cart</h1>
          {cart.length === 0 ? (
            <p>
              Empty for now.{" "}
              <button type="button" className="link" onClick={() => setView("shop")}>
                See bouquets
              </button>
            </p>
          ) : (
            <>
              <ul className="lines">
                {cart.map((item) => (
                  <li key={item.id}>
                    <div>
                      <strong>{item.name}</strong>
                      <span>{money(item.price)} each</span>
                    </div>
                    <div className="qty">
                      <button type="button" onClick={() => updateQty(item.id, -1)} aria-label="Decrease">
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button type="button" onClick={() => updateQty(item.id, 1)} aria-label="Increase">
                        +
                      </button>
                    </div>
                    <em>{money(item.price * item.quantity)}</em>
                  </li>
                ))}
              </ul>
              <p className="total">
                Total <strong>{money(cartTotal)}</strong>
              </p>
              <button type="button" className="primary" onClick={() => setView("checkout")}>
                Checkout
              </button>
            </>
          )}
        </main>
      )}

      {view === "checkout" && (
        <main className="narrow">
          <h1>Checkout</h1>
          <p className="muted">We’ll hold the flowers at the shop until pickup or delivery.</p>
          {error && <p className="banner error">{error}</p>}
          <form onSubmit={placeOrder} className="form">
            <label>
              Name
              <input
                required
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              />
            </label>
            <label>
              Email
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </label>
            <label>
              Address
              <textarea
                required
                rows={3}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </label>
            <p className="total">
              Due today <strong>{money(cartTotal)}</strong>
            </p>
            <button className="primary" type="submit" disabled={submitting || cart.length === 0}>
              {submitting ? "Placing order…" : "Place order"}
            </button>
          </form>
        </main>
      )}

      {view === "thanks" && order && (
        <main className="narrow">
          <p className="eyebrow">Order {order.id}</p>
          <h1>Thank you, {order.customerName}.</h1>
          <p>
            We received your order for {money(order.total)}. A note is on its way to {order.email}.
          </p>
          <ul className="lines compact">
            {order.items.map((item) => (
              <li key={item.productId}>
                <span>
                  {item.quantity} × {item.name}
                </span>
                <em>{money(item.price * item.quantity)}</em>
              </li>
            ))}
          </ul>
          <button type="button" className="primary" onClick={() => setView("shop")}>
            Back to the shop
          </button>
        </main>
      )}

      <footer>
        <p>Bloom & Stem · same-day stems from the cooler</p>
      </footer>
    </div>
  );
}
