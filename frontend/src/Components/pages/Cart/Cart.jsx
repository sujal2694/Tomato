import React, { useContext } from "react";
import "./Cart.css";
import { StoreContext } from "../../../Context/StoreContext";
import { useNavigate } from "react-router-dom";

const Cart = () => {
  const { cartItems, removeFromCart, addTocart, food_list, getTotalcartAmt, getTotalCartCount, url } =
    useContext(StoreContext);
  const navigate = useNavigate();

  const subtotal = getTotalcartAmt();
  const deliveryFee = subtotal === 0 ? 0 : 10;
  const total = subtotal + deliveryFee;
  const itemCount = getTotalCartCount();

  return (
    <div className="cart">
      <div className="cart-header">
        <div>
          <h1>Your Cart</h1>
          <p>{itemCount} {itemCount === 1 ? "item" : "items"} ready for checkout</p>
        </div>
        <button type="button" className="cart-continue-btn" onClick={() => navigate("/")}>
          + Add More Food
        </button>
      </div>

      {itemCount === 0 ? (
        <div className="cart-empty-card">
          <h2>Your cart is currently empty</h2>
          <p>Explore the menu and add your favorite dishes to start an order.</p>
          <button type="button" className="cart-primary-btn" onClick={() => navigate("/")}>
            Browse Menu
          </button>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items-list">
            {food_list.map((item) => {
              const qty = cartItems[item._id] || 0;
              if (qty <= 0) return null;
              return (
                <div key={item._id} className="cart-item-card">
                  <img src={`${url}/images/${item.image}`} alt={item.name} />
                  <div className="cart-item-details">
                    <h3>{item.name}</h3>
                    <span className="cart-item-unit tabular">${item.price} each</span>
                  </div>
                  <div className="cart-item-stepper">
                    <button type="button" onClick={() => removeFromCart(item._id)} aria-label={`Remove one ${item.name}`}>
                      -
                    </button>
                    <span className="tabular">{qty}</span>
                    <button type="button" onClick={() => addTocart(item._id)} aria-label={`Add one ${item.name}`}>
                      +
                    </button>
                  </div>
                  <div className="cart-item-subtotal tabular">${item.price * qty}</div>
                </div>
              );
            })}
          </div>

          <div className="cart-sidebar">
            <div className="cart-total">
              <h2>Order Summary</h2>
              <div className="cart-summary-rows">
                <div className="cart-total-details">
                  <p>Sub Total</p>
                  <p className="tabular">${subtotal}</p>
                </div>
                <div className="cart-total-details">
                  <p>Delivery Fee</p>
                  <p className="tabular">${deliveryFee}</p>
                </div>
                <div className="cart-total-details total-line">
                  <p>Total</p>
                  <p className="tabular">${total}</p>
                </div>
              </div>
              <button type="button" className="cart-primary-btn" onClick={() => navigate("/Placeorder")}>
                PROCEED TO CHECKOUT
              </button>
            </div>

            <div className="cart-promo-code">
              <p>If you have a promo code, enter it here</p>
              <div className="cart-promo-code-input">
                <input type="text" placeholder="Promo code" />
                <button type="button">Apply</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
