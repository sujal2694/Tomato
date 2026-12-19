import React, { useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./CartDrawer.css";
import { StoreContext } from "../../Context/StoreContext";

const CartDrawer = () => {
  const {
    isCartOpen,
    setIsCartOpen,
    food_list,
    cartItems,
    addTocart,
    removeFromCart,
    getTotalcartAmt,
    getTotalCartCount,
    url,
  } = useContext(StoreContext);

  const navigate = useNavigate();

  useEffect(() => {
    if (!isCartOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsCartOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isCartOpen, setIsCartOpen]);

  if (!isCartOpen) return null;

  const subtotal = getTotalcartAmt();
  const itemCount = getTotalCartCount();
  const deliveryFee = subtotal === 0 ? 0 : 10;
  const total = subtotal + deliveryFee;

  const goTo = (path) => {
    setIsCartOpen(false);
    navigate(path);
  };

  return (
    <div className="cart-drawer-backdrop" onClick={() => setIsCartOpen(false)}>
      <aside className="cart-drawer" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Shopping cart">
        <div className="cart-drawer-header">
          <div>
            <h3>Your Bag</h3>
            <p>{itemCount} {itemCount === 1 ? "item" : "items"}</p>
          </div>
          <button type="button" className="cart-drawer-close" onClick={() => setIsCartOpen(false)} aria-label="Close cart">
            ×
          </button>
        </div>

        <div className="cart-drawer-body">
          {itemCount === 0 ? (
            <div className="cart-drawer-empty">
              <div className="cart-drawer-empty-icon">🍽️</div>
              <h4>Your bag is empty</h4>
              <p>Add freshly prepared dishes from the menu to get started.</p>
              <button type="button" className="drawer-primary-btn" onClick={() => goTo("/")}>
                Browse Menu
              </button>
            </div>
          ) : (
            food_list.map((item) => {
              const qty = cartItems[item._id] || 0;
              if (qty <= 0) return null;
              return (
                <div key={item._id} className="cart-drawer-item">
                  <img src={`${url}/images/${item.image}`} alt={item.name} />
                  <div className="cart-drawer-item-info">
                    <h5>{item.name}</h5>
                    <span className="tabular">${item.price} each</span>
                  </div>
                  <div className="cart-drawer-stepper">
                    <button type="button" onClick={() => removeFromCart(item._id)} aria-label={`Decrease ${item.name}`}>
                      -
                    </button>
                    <span className="tabular">{qty}</span>
                    <button type="button" onClick={() => addTocart(item._id)} aria-label={`Increase ${item.name}`}>
                      +
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {itemCount > 0 && (
          <div className="cart-drawer-footer">
            <div className="cart-drawer-summary">
              <div>
                <span>Subtotal</span>
                <span className="tabular">${subtotal}</span>
              </div>
              <div>
                <span>Delivery Fee</span>
                <span className="tabular">${deliveryFee}</span>
              </div>
              <div className="total-row">
                <span>Total</span>
                <span className="tabular">${total}</span>
              </div>
            </div>
            <div className="cart-drawer-actions">
              <button type="button" className="drawer-secondary-btn" onClick={() => goTo("/cart")}>
                View Full Cart
              </button>
              <button type="button" className="drawer-primary-btn" onClick={() => goTo("/placeOrder")}>
                Checkout • ${total}
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};

export default CartDrawer;
