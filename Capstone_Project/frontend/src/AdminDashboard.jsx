
import { useEffect, useState } from "react";

function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  const fetchOrders = async () => {
    try {
      const response = await fetch(
        "http://localhost:8090/api/orders/all",
        {
          headers: {
            Authorization: "Bearer " + token
          }
        }
      );

      if (!response.ok) {
        throw new Error("Unable to fetch orders");
      }

      const data = await response.json();
      setOrders(data);

    } catch (error) {
      console.error("Error:", error);
      alert("Could not load orders");

    } finally {
      setLoading(false);
    }
  };
  const updateStatus = async (id, status) => {
  try {
    const response = await fetch(
      `http://localhost:8090/api/orders/${id}/status`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + localStorage.getItem("token")
        },
        body: JSON.stringify({ status })
      }
    );

    if (!response.ok) {
      throw new Error("Unable to update order status");
    }

    alert("Order status updated successfully!");
    fetchOrders();

  } catch (error) {
    console.error("Status Update Error:", error);
    alert("Could not update order status.");
  }
};
  useEffect(() => {
    fetchOrders();
  }, []);

  if (loading) {
    return <h2>Loading orders...</h2>;
  }

  return (
    <div style={{ padding: "30px" }}>
      <h1>Admin Dashboard</h1>
      <h3>Total Orders: {orders.length}</h3>

      {orders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        orders.map((order) => (
          <div
            key={order.id}
            style={{
              border: "1px solid #ccc",
              padding: "15px",
              marginBottom: "15px",
              borderRadius: "10px"
            }}
          >
            <h3>Order #{order.id}</h3>
            <p>Customer: {order.customerEmail}</p>
            <p>Food: {order.foodName}</p>
            <p>Quantity: {order.quantity}</p>
            <p>Total: ₹{order.totalAmount}</p>
            <p>Status: {order.status}</p>
            <select
  value={order.status}
  onChange={(event) =>
    updateStatus(order.id, event.target.value)
  }
>
  <option value="Order Confirmed">Order Confirmed</option>
  <option value="Preparing">Preparing</option>
  <option value="Out for Delivery">Out for Delivery</option>
  <option value="Delivered">Delivered</option>
</select>
          </div>
        ))
      )}
    </div>
  );
}

export default AdminDashboard;
