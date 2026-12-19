import React from "react";
import "./ExploreMenu.css";
import { menu_list } from "../../assets/assets";

const ExploreMenu = ({ category, setCategory }) => {
  return (
    <section className="explore-menu" id="explore-menu">
      <div className="explore-menu-header">
        <div>
          <h2>Browse by Craving</h2>
          <p className="explore-menu-text">
            Filter dishes by category or tap a craving pill below.
          </p>
        </div>
        {category !== "All" && (
          <button
            type="button"
            className="explore-reset-btn"
            onClick={() => setCategory("All")}
          >
            Show All
          </button>
        )}
      </div>

      <div className="explore-menu-list">
        <button
          type="button"
          onClick={() => setCategory("All")}
          className={`explore-pill ${category === "All" ? "active" : ""}`}
          aria-pressed={category === "All"}
        >
          <span>All Dishes</span>
        </button>

        {menu_list.map((item, index) => {
          const isActive = category === item.menu_name;
          return (
            <button
              type="button"
              onClick={() => setCategory((prev) => (prev === item.menu_name ? "All" : item.menu_name))}
              key={index}
              className={`explore-pill ${isActive ? "active" : ""}`}
              aria-pressed={isActive}
            >
              <img src={item.menu_image} alt={item.menu_name} />
              <span>{item.menu_name}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default ExploreMenu;
