
import { useState } from "react";
import "./App.css";
import AdminDashboard from "./AdminDashboard";

const foodItems = [
  { id: 1, name: "Margherita Pizza", category: "Pizza", price: 199, emoji: "🍕", restaurant: "Pizza Palace" },
  { id: 2, name: "Cheese Burger", category: "Burger", price: 129, emoji: "🍔", restaurant: "Burger House" },
  { id: 3, name: "Veg Noodles", category: "Noodles", price: 149, emoji: "🍜", restaurant: "Spicy Kitchen" },
  { id: 4, name: "French Fries", category: "Snacks", price: 99, emoji: "🍟", restaurant: "Burger House" },
  { id: 5, name: "Veg Biryani", category: "Biryani", price: 179, emoji: "🍛", restaurant: "Spicy Kitchen" },
  { id: 6, name: "Chocolate Cake", category: "Desserts", price: 119, emoji: "🍰", restaurant: "Sweet Treats" },
  { id: 7, name: "Paneer Pizza", category: "Pizza", price: 249, emoji: "🍕", restaurant: "Pizza Palace" },
  { id: 8, name: "Chicken Burger", category: "Burger", price: 159, emoji: "🍔", restaurant: "Burger House" },
];

const restaurants = [
  { id: 1, name: "Spicy Kitchen", cuisine: "Indian, Chinese", rating: 4.5, time: "25-30 min", emoji: "🍛" },
  { id: 2, name: "Pizza Palace", cuisine: "Pizza, Italian", rating: 4.7, time: "20-25 min", emoji: "🍕" },
  { id: 3, name: "Burger House", cuisine: "Burgers, Snacks", rating: 4.3, time: "15-20 min", emoji: "🍔" },
  { id: 4, name: "Sweet Treats", cuisine: "Desserts, Cakes", rating: 4.6, time: "20-30 min", emoji: "🍰" },
];

function App() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [cart, setCart] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [showLogin, setShowLogin] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState("");
  const [userName, setUserName] = useState("");
  const [loginName, setLoginName] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [address, setAddress] = useState("");
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orders, setOrders] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const categories = [
    "All", "Pizza", "Burger", "Noodles",
    "Biryani", "Snacks", "Desserts"
  ];

  const filteredFoods = foodItems.filter((food) => {
    const matchesSearch =
      food.name.toLowerCase().includes(search.toLowerCase()) ||
      food.restaurant.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      food.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  const cartCount = cart.reduce(
    (sum, item) => sum + item.quantity, 0
  );

  function formatDate(value) {
    if (!value) return "Date unavailable";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "Date unavailable";
    }

    return date.toLocaleString();
  }

  function addToCart(food) {
    setCart((previousCart) => {
      const existing = previousCart.find(
        (item) => item.id === food.id
      );

      if (existing) {
        return previousCart.map((item) =>
          item.id === food.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...previousCart, { ...food, quantity: 1 }];
    });
  }

  function removeFromCart(id) {
    setCart((previousCart) =>
      previousCart.filter((item) => item.id !== id)
    );
  }

  function changeQuantity(id, amount) {
    setCart((previousCart) =>
      previousCart
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  // Login and Registration
  async function handleLogin(event) {
    event.preventDefault();

    const url = isRegistering
      ? "http://localhost:8090/api/users/register"
      : "http://localhost:8090/api/users/login";

    const body = isRegistering
      ? {
          name: loginName,
          email: loginEmail,
          password: loginPassword
        }
      : {
          email: loginEmail,
          password: loginPassword
        };

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });

      const message = await response.text();

      if (!response.ok) {
        alert(message || "Something went wrong!");
        return;
      }

      if (isRegistering) {
        alert(message);
        setIsRegistering(false);
        return;
      }

      // Save JWT token
      localStorage.setItem("token", message);

      // Get registered user's name
      const profileResponse = await fetch(
        "http://localhost:8090/api/users/me",
        {
          method: "GET",
          headers: {
            Authorization: "Bearer " + message
          }
        }
      );

      if (!profileResponse.ok) {
        throw new Error("Unable to fetch user profile");
      }

      const actualName = await profileResponse.text();

      // Read user role from JWT
      const base64Payload = message
        .split(".")[1]
        .replace(/-/g, "+")
        .replace(/_/g, "/");

      const paddedPayload =
        base64Payload +
        "=".repeat((4 - base64Payload.length % 4) % 4);

      const tokenPayload = JSON.parse(atob(paddedPayload));

      const role = tokenPayload.role || "CUSTOMER";

      setUserRole(role);
      setUserName(actualName);
      setIsLoggedIn(true);
      setShowLogin(false);

      await fetchCustomerOrders();
      await fetchNotifications();

      alert("Login successful!");

    } catch (error) {
      console.error("Login Error:", error);
      alert("Login failed. Please check AuthService.");
    }
  }

  // Fetch customer notifications
  async function fetchNotifications() {
    try {
      const response = await fetch(
        `http://localhost:8090/api/notifications/${encodeURIComponent(loginEmail)}`,
        {
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token")
          }
        }
      );

      if (!response.ok) {
        throw new Error("Could not fetch notifications");
      }

      const data = await response.json();

      setNotifications(data);

    } catch (error) {
      console.error("Fetch Notifications Error:", error);
    }
  }

  // Fetch customer's orders
  async function fetchCustomerOrders() {
    try {
      const response = await fetch(
        `http://localhost:8090/api/orders/${encodeURIComponent(loginEmail)}`,
        {
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token")
          }
        }
      );

      if (!response.ok) {
        throw new Error("Could not fetch orders");
      }

      const data = await response.json();

      console.log("Customer Orders:", data);

      const formattedOrders = data.map((order) => ({
        id: order.id,
        items: [
          {
            name: order.foodName,
            quantity: order.quantity
          }
        ],
        total: order.totalAmount,
        address: order.address,
        status: order.status,
        date: formatDate(order.orderDate)
      }));

      setOrders(formattedOrders);

    } catch (error) {
      console.error("Fetch Orders Error:", error);
    }
  }

  // Place an order
  async function placeOrder() {
    if (cart.length === 0) {
      alert("Please add food items to your cart.");
      return;
    }

    if (!address.trim()) {
      alert("Please enter your delivery address.");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        alert("Please login before placing an order.");
        return;
      }

      const savedOrders = [];

      for (const item of cart) {
        const response = await fetch(
          "http://localhost:8090/api/orders",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer " + token
            },
            body: JSON.stringify({
              customerEmail: loginEmail,
              foodName: item.name,
              quantity: item.quantity,
              price: item.price,
              address: address
            })
          }
        );

        if (!response.ok) {
          throw new Error("Unable to save order.");
        }

        const savedOrder = await response.json();
        savedOrders.push(savedOrder);
      }

      await fetchCustomerOrders();
      await fetchNotifications();

      setOrderPlaced(true);
      alert("Order placed successfully!");

    } catch (error) {
      console.error("Order Error:", error);
      alert("Unable to place order. Please check OrderService.");
    }
  }

  function continueShopping() {
    setCart([]);
    setAddress("");
    setOrderPlaced(false);
    setSelectedRestaurant(null);
  }

  return (
    <div className="app">

      {/* Header */}
      <header className="header">
        <a className="logo" href="#home">
          🍴 Foodie Express
        </a>

        <nav>
          <a href="#home">Home</a>
          <a href="#restaurants">Restaurants</a>
          <a href="#menu">Menu</a>
          <a href="#orders">My Orders</a>

          <a href="#notifications">
            🔔 Notifications ({notifications.length})
          </a>

          {isLoggedIn && userRole === "ADMIN" && (
            <a href="#admin">Admin Dashboard</a>
          )}
        </nav>

        <div className="header-actions">
          <a className="cart-link" href="#cart">
            🛒 Cart ({cartCount})
          </a>

          {isLoggedIn ? (
  <>
    <span className="welcome-user">
      Hi, {userName}
    </span>

    <button
      className="login-btn"
      onClick={() => {
        localStorage.removeItem("token");
        setIsLoggedIn(false);
        setUserRole("");
        setUserName("");
        setOrders([]);
        setNotifications([]);
        setCart([]);
        setOrderPlaced(false);
      }}
    >
      Logout
    </button>
  </>
) : (
            <button
              className="login-btn"
              onClick={() => setShowLogin(true)}
            >
              Login
            </button>
          )}
        </div>
      </header>

      <main>

        {/* Admin Dashboard */}
        {isLoggedIn && userRole === "ADMIN" && (
          <section className="section" id="admin">
            <AdminDashboard />
          </section>
        )}

        {/* Home */}
        <section className="hero" id="home">
          <div className="hero-content">
            <p className="hero-small">
              DELICIOUS FOOD, DELIVERED FAST
            </p>

            <h1>Good Food. Good Mood.</h1>

            <p>
              Order your favourite food from the best restaurants near you.
              Fresh, tasty and delivered to your doorstep!
            </p>

            <a href="#menu" className="primary-link">
              Order Now
            </a>
          </div>

          <div className="hero-emoji">
            🍕 🍔 🍟
          </div>
        </section>

        {/* Categories */}
        <section className="section" id="categories">
          <h2>Explore Categories</h2>

          <p className="section-subtitle">
            Choose what you are craving today
          </p>

          <div className="category-list">
            {categories.map((category) => (
              <button
                key={category}
                className={`category-btn ${
                  selectedCategory === category ? "active" : ""
                }`}
                onClick={() => {
                  setSelectedCategory(category);
                  setSelectedRestaurant(null);
                }}
              >
                {category === "All" ? "🍽️" :
                  category === "Pizza" ? "🍕" :
                  category === "Burger" ? "🍔" :
                  category === "Noodles" ? "🍜" :
                  category === "Biryani" ? "🍛" :
                  category === "Snacks" ? "🍟" : "🍰"}

                <span>{category}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Restaurants */}
        <section className="section" id="restaurants">
          <h2>Popular Restaurants</h2>

          <p className="section-subtitle">
            Discover restaurants near you
          </p>

          <div className="restaurant-grid">
            {restaurants.map((restaurant) => (
              <div className="restaurant-card" key={restaurant.id}>
                <div className="restaurant-emoji">
                  {restaurant.emoji}
                </div>

                <div className="restaurant-info">
                  <h3>{restaurant.name}</h3>
                  <p>{restaurant.cuisine}</p>

                  <p>
                    ⭐ {restaurant.rating} · {restaurant.time}
                  </p>

                  <button
                    className="small-btn"
                    onClick={() => {
                      setSelectedRestaurant(restaurant.name);
                      setSelectedCategory("All");
                    }}
                  >
                    View Menu
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Menu */}
        <section className="section" id="menu">
          <div className="section-heading">
            <div>
              <h2>
                {selectedRestaurant
                  ? `${selectedRestaurant} Menu`
                  : "Popular Food Items"}
              </h2>

              <p className="section-subtitle">
                Choose your favourite dishes
              </p>
            </div>

            {selectedRestaurant && (
              <button
                className="small-btn"
                onClick={() => setSelectedRestaurant(null)}
              >
                Show All Foods
              </button>
            )}
          </div>

          <input
            className="search-input"
            type="text"
            placeholder="Search for food or restaurant..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <div className="food-grid">
            {filteredFoods
              .filter((food) =>
                !selectedRestaurant ||
                food.restaurant === selectedRestaurant
              )
              .map((food) => (
                <div className="food-card" key={food.id}>
                  <div className="food-emoji">
                    {food.emoji}
                  </div>

                  <div className="food-details">
                    <span className="food-category">
                      {food.category}
                    </span>

                    <h3>{food.name}</h3>
                    <p>{food.restaurant}</p>

                    <div className="food-bottom">
                      <strong>₹{food.price}</strong>

                      <button onClick={() => addToCart(food)}>
                        + Add
                      </button>
                    </div>
                  </div>
                </div>
              ))}
          </div>

          {filteredFoods.filter((food) =>
            !selectedRestaurant ||
            food.restaurant === selectedRestaurant
          ).length === 0 && (
            <p className="empty-message">
              No food items found.
            </p>
          )}
        </section>

        {/* Shopping Cart */}
        <section className="section cart-section" id="cart">
          <h2>🛒 Your Shopping Cart</h2>

          {cart.length === 0 ? (
            <p className="empty-message">
              Your cart is empty. Add some delicious food!
            </p>
          ) : (
            <>
              <div className="cart-items">
                {cart.map((item) => (
                  <div className="cart-item" key={item.id}>
                    <span>
                      {item.emoji} {item.name}
                    </span>

                    <div className="quantity-controls">
                      <button
                        onClick={() => changeQuantity(item.id, -1)}
                      >
                        −
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        onClick={() => changeQuantity(item.id, 1)}
                      >
                        +
                      </button>
                    </div>

                    <strong>
                      ₹{item.price * item.quantity}
                    </strong>

                    <button
                      className="remove-btn"
                      onClick={() => removeFromCart(item.id)}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              <div className="cart-total">
                <h3>Total Amount: ₹{total}</h3>
              </div>
            </>
          )}
        </section>

        {/* Checkout */}
        <section className="section checkout-section" id="checkout">
          <h2>Checkout</h2>

          {orderPlaced ? (
            <div className="success-message">
              <div className="success-emoji">🎉</div>

              <h3>Order Placed Successfully!</h3>

              <p>
                Thank you for ordering with Foodie Express.
              </p>

              <p>
                Your order is confirmed. You can track it in My Orders.
              </p>

              <button
                className="primary-btn"
                onClick={continueShopping}
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className="checkout-card">
              <h3>Delivery Details</h3>

              <p>Items: {cartCount}</p>

              <p>
                Total: <strong>₹{total}</strong>
              </p>

              <label htmlFor="address">
                Delivery Address
              </label>

              <textarea
                id="address"
                placeholder="Enter your complete delivery address..."
                value={address}
                onChange={(event) => setAddress(event.target.value)}
              />

              <button
                className="primary-btn"
                onClick={placeOrder}
                disabled={cart.length === 0 || !address.trim()}
              >
                Place Order
              </button>
            </div>
          )}
        </section>

        {/* Customer Orders */}
        <section className="section" id="orders">
          <h2>📦 My Orders</h2>

          <p className="section-subtitle">
            View and track your orders
          </p>

          {!isLoggedIn ? (
            <p className="empty-message">
              Please login to view your orders.
            </p>
          ) : orders.length === 0 ? (
            <p className="empty-message">
              You have not placed any orders yet.
            </p>
          ) : (
            <div className="order-list">
              {orders.map((order) => (
                <div className="order-card" key={order.id}>
                  <h3>
                    Order #{String(order.id).slice(-6)}
                  </h3>

                  <p className="order-date">
                    {order.date}
                  </p>

                  <p>
                    {order.items.map((item) =>
                      `${item.name} × ${item.quantity}`
                    ).join(", ")}
                  </p>

                  <p>
                    <strong>Total: ₹{order.total}</strong>
                  </p>

                  <p>📍 {order.address}</p>

                  <p className="order-status">
                    Status: {order.status}
                  </p>

                  {order.status === "Delivered" && (
                    <span className="delivered-label">
                      ✓ Delivered
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Notifications */}
        <section className="section" id="notifications">
          <h2>🔔 Notifications</h2>

          <p className="section-subtitle">
            Updates about your orders
          </p>

          {!isLoggedIn ? (
            <p className="empty-message">
              Please login to view notifications.
            </p>
          ) : notifications.length === 0 ? (
            <p className="empty-message">
              You have no notifications yet.
            </p>
          ) : (
            <div className="order-list">
              {notifications.map((notification) => (
                <div className="order-card" key={notification.id}>
                  <p>{notification.message}</p>

                  <p className="order-date">
                    {formatDate(notification.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

      </main>

      {/* Footer */}
      <footer className="footer">
        <h3>🍴 Foodie Express</h3>

        <p>
          Delicious food delivered to your doorstep.
        </p>

        <p>
          © 2026 Foodie Express. All rights reserved.
        </p>
      </footer>

      {/* Login and Registration Modal */}
      {showLogin && (
        <div className="modal-overlay">
          <div className="login-modal">
            <button
              className="close-btn"
              onClick={() => setShowLogin(false)}
            >
              ×
            </button>

            <h2>
              {isRegistering
                ? "Create Account"
                : "Welcome to Foodie Express"}
            </h2>

            <p>
              {isRegistering
                ? "Register to order delicious food"
                : "Login with your email and password"}
            </p>

            <form onSubmit={handleLogin}>

              {isRegistering && (
                <input
                  type="text"
                  placeholder="Your Name"
                  value={loginName}
                  onChange={(event) => setLoginName(event.target.value)}
                  required
                />
              )}

              <input
                type="email"
                placeholder="Email Address"
                value={loginEmail}
                onChange={(event) => setLoginEmail(event.target.value)}
                required
              />

              <input
                type="password"
                placeholder="Password"
                value={loginPassword}
                onChange={(event) => setLoginPassword(event.target.value)}
                required
              />

              <button className="primary-btn" type="submit">
                {isRegistering ? "Register" : "Login"}
              </button>

            </form>

            <button
              type="button"
              onClick={() => setIsRegistering(!isRegistering)}
            >
              {isRegistering
                ? "Already have an account? Login"
                : "New customer? Register"}
            </button>

          </div>
        </div>
      )}

    </div>
  );
}

export default App;
