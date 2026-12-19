import React, { useCallback, useContext, useEffect, useState } from "react";
import "./Myorders.css";
import { assets } from "../../../assets/assets";
import { StoreContext } from "../../../Context/StoreContext";
import axios from "axios";

const ORDER_STEPS = ["Food Proccessing", "Out For Delivery", "Delivered"];

const Myoreders = () => {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState("");
  const { url, token } = useContext(StoreContext);

  const fetch_oreders = useCallback(async () => {
    setIsLoading(true);
    setFetchError("");
    try {
      const response = await axios.post(url + "/api/order/userorders", {}, { headers: { token } });
      if (response.data?.success && Array.isArray(response.data.data)) {
        setData(response.data.data);
      } else {
        setFetchError("Unable to load your order history.");
      }
    } catch (error) {
      console.error("Failed to fetch orders:", error);
      setFetchError("Unable to load your order history.");
    } finally {
      setIsLoading(false);
    }
  }, [token, url]);

  useEffect(() => {
    if (token) {
      fetch_oreders();
    }
  }, [token, fetch_oreders]);

  return (
    <div className="my-orders">
      <div className="my-orders-header">
        <div>
          <h2>My Orders</h2>
          <p>Track live preparation and delivery status for your orders</p>
        </div>
        {token && (
          <button type="button" className="orders-refresh-btn" onClick={fetch_oreders}>
            Refresh All
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="my-orders-empty" role="status">
          <p>Loading your orders...</p>
        </div>
      ) : fetchError ? (
        <div className="my-orders-empty" role="alert">
          <p>{fetchError}</p>
          <button type="button" className="orders-refresh-btn" onClick={fetch_oreders}>
            Try Again
          </button>
        </div>
      ) : data.length === 0 ? (
        <div className="my-orders-empty">
          <p>You have not placed any orders yet.</p>
        </div>
      ) : (
        <div className="container">
          {data.map((order, index) => {
            const currentStep = Math.max(0, ORDER_STEPS.indexOf(order.status));
            const isDelivered = order.status === "Delivered";
            return (
              <div key={order._id || index} className="my-orders-order">
                <div className="order-top-row">
                  <div className="order-identity">
                    <img src={assets.parcel_icon} alt="" />
                    <div>
                      <p className="order-items-line">
                        {order.items
                          .map((item) => `${item.name} × ${item.quantity}`)
                          .join(", ")}
                      </p>
                      <span className="order-meta tabular">
                        {order.items.length} {order.items.length === 1 ? "item" : "items"} • Total ${order.amount}.00
                      </span>
                    </div>
                  </div>

                  <div className="order-actions">
                    <span className={`order-status-pill ${isDelivered ? "delivered" : ""}`}>
                      {order.status}
                    </span>
                    <button type="button" onClick={fetch_oreders}>
                      Track Order
                    </button>
                  </div>
                </div>

                <div className="order-stepper" aria-label={`Order status: ${order.status}`}>
                  {ORDER_STEPS.map((step, idx) => (
                    <div key={step} className={`order-step ${idx <= currentStep ? "done" : ""}`}>
                      <span className="step-dot" />
                      <span className="step-label">
                        {step === "Food Proccessing" ? "Preparing" : step}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Myoreders;
