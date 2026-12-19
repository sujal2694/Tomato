import React, { useContext } from "react";
import "./FoodItem.css";
import { StoreContext } from "../../Context/StoreContext";

const FoodItem = ({ id, name, description, price, image, category }) => {
  const { cartItems, addTocart, removeFromCart, url } = useContext(StoreContext);
  const qty = cartItems[id] || 0;

  return (
    <article className="food-item">
      <div className="food-item-img-container">
        <img src={`${url}/images/${image}`} className="food-item-image" alt={name} loading="lazy" />
        <div className="food-item-badges">
          {category && <span className="food-badge-cat">{category}</span>}
          <span className="food-badge-rating tabular">★ 4.8</span>
        </div>
      </div>

      <div className="food-item-info">
        <div>
          <h3 className="food-item-title">{name}</h3>
          <p className="food-item-desc">{description}</p>
        </div>

        <div className="food-item-footer">
          <span className="food-item-price tabular">${price}</span>

          {qty === 0 ? (
            <button
              type="button"
              className="food-add-btn"
              onClick={() => addTocart(id)}
              aria-label={`Add ${name} to cart`}
            >
              + Add
            </button>
          ) : (
            <div className="food-item-counter">
              <button
                type="button"
                className="counter-btn dec"
                onClick={() => removeFromCart(id)}
                aria-label={`Remove one ${name}`}
              >
                -
              </button>
              <span className="tabular">{qty}</span>
              <button
                type="button"
                className="counter-btn inc"
                onClick={() => addTocart(id)}
                aria-label={`Add one more ${name}`}
              >
                +
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

export default FoodItem;
