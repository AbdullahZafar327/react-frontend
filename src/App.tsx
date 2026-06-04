import { useEffect, useMemo, useState } from 'react'
import './App.css'

type Pizza = {
  id: string
  name: string
  price: number
  emoji: string
  description: string
}

type CartItem = Pizza & {
  quantity: number
}

type Reservation = {
  id: number
  name: string
  date: string
  guests: number
  status: string
}

function App() {
  const [pizzas, setPizzas] = useState<Pizza[]>([])
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [cart, setCart] = useState<Record<string, number>>({})
  const [customerName, setCustomerName] = useState('Pizza Lover')
  const [status, setStatus] = useState('Choose your favorite pizza and build your order.')
  const [orderResult, setOrderResult] = useState<null | {
    message: string
    total: number
  }>(null)

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/menu`)
      .then((response) => response.json())
      .then((data: Pizza[]) => setPizzas(data))
      .catch(() => setStatus('Unable to load the pizza menu right now.'))

    fetch(`${import.meta.env.VITE_API_URL}/reservations`)
      .then((response) => response.json())
      .then((data: { reservations?: Reservation[] }) => setReservations(data.reservations ?? []))
      .catch(() => setReservations([]))
  }, [])

  const cartItems = useMemo<CartItem[]>(() => {
    return pizzas
      .filter((pizza) => cart[pizza.id])
      .map((pizza) => ({ ...pizza, quantity: cart[pizza.id] }))
  }, [cart, pizzas])

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartItems],
  )
  const deliveryFee = 3.5
  const total = subtotal + deliveryFee

  const addToCart = (pizzaId: string) => {
    setCart((current) => ({ ...current, [pizzaId]: (current[pizzaId] ?? 0) + 1 }))
    setStatus('Added a pizza to your cart.')
  }

  const updateQuantity = (pizzaId: string, amount: number) => {
    setCart((current) => {
      const nextAmount = (current[pizzaId] ?? 0) + amount
      if (nextAmount <= 0) {
        const { [pizzaId]: _removed, ...rest } = current
        return rest
      }
      return { ...current, [pizzaId]: nextAmount }
    })
  }

  const placeOrder = async (event: React.FormEvent) => {
    event.preventDefault()

    if (cartItems.length === 0) {
      setStatus('Add at least one pizza before placing the order.')
      return
    }

    const response = await fetch(`${import.meta.env.VITE_API_URL}/order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName,
        items: cartItems.map((item) => ({ id: item.id, quantity: item.quantity })),
      }),
    })

    const result = await response.json()

    if (!response.ok) {
      setStatus(result.message || 'Something went wrong while placing the order.')
      return
    }

    setOrderResult({ message: result.message, total: result.total })
    setCart({})
    setStatus('Your order was placed successfully!')
  }

  return (
    <main className="pizza-app-shell">
      <section className="hero-card">
        <p className="eyebrow">Fresh from the oven</p>
        <h1>Build your perfect pizza night.</h1>
        <p className="lede">
          Browse the menu, add your favorites to the cart, and send the order straight to
          the Express API.
        </p>
      </section>

      <section className="board-grid">
        <article className="panel menu-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Menu</p>
              <h2>Choose your slices</h2>
            </div>
            <span className="badge">API powered</span>
          </div>

          <div className="pizza-grid">
            {pizzas.map((pizza) => (
              <article className="pizza-card" key={pizza.id}>
                <div className="pizza-icon">{pizza.emoji}</div>
                <h3>{pizza.name}</h3>
                <p>{pizza.description}</p>
                <div className="pizza-footer">
                  <strong>${pizza.price.toFixed(2)}</strong>
                  <button type="button" onClick={() => addToCart(pizza.id)}>
                    Add to cart
                  </button>
                </div>
              </article>
            ))}
          </div>
        </article>

        <aside className="panel cart-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Reservations</p>
              <h2>Upcoming tables</h2>
            </div>
            <span className="badge">Live preview</span>
          </div>

          <div className="reservation-list">
            {reservations.length === 0 ? (
              <p className="empty-state">No reservations are available right now.</p>
            ) : (
              reservations.map((item) => (
                <article className="reservation-card" key={item.id}>
                  <div>
                    <strong>{item.name}</strong>
                    <p>{item.date} · {item.guests} guests</p>
                  </div>
                  <span className="status-pill">{item.status}</span>
                </article>
              ))
            )}
          </div>

          <p className="status-text">Menu and reservations are now served by the same Express backend.</p>
        </aside>

        <aside className="panel cart-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Your cart</p>
              <h2>Order summary</h2>
            </div>
            <span className="badge">Fast delivery</span>
          </div>

          <form onSubmit={placeOrder} className="order-form">
            <label>
              Customer name
              <input
                type="text"
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                placeholder="Enter your name"
              />
            </label>

            <div className="cart-list">
              {cartItems.length === 0 ? (
                <p className="empty-state">Your cart is empty. Add a pizza to begin.</p>
              ) : (
                cartItems.map((item) => (
                  <article className="cart-item" key={item.id}>
                    <div>
                      <strong>{item.emoji} {item.name}</strong>
                      <p>${item.price.toFixed(2)} each</p>
                    </div>
                    <div className="quantity-controls">
                      <button type="button" onClick={() => updateQuantity(item.id, -1)}>
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button type="button" onClick={() => updateQuantity(item.id, 1)}>
                        +
                      </button>
                    </div>
                  </article>
                ))
              )}
            </div>

            <div className="totals-box">
              <div><span>Subtotal</span><strong>${subtotal.toFixed(2)}</strong></div>
              <div><span>Delivery fee</span><strong>${deliveryFee.toFixed(2)}</strong></div>
              <div className="grand-total"><span>Total</span><strong>${total.toFixed(2)}</strong></div>
            </div>

            <button type="submit" className="order-button">Place order</button>
          </form>

          <p className="status-text">{status}</p>
          {orderResult ? (
            <p className="success-text">{orderResult.message} Estimated total: ${orderResult.total.toFixed(2)}</p>
          ) : null}
        </aside>
      </section>
    </main>
  )
}

export default App
