import React, { useContext } from "react";
import "./FoodDisplay.css";
import { StoreContext } from "../../Context/StoreContext";
import FoodItem from "../FoodItem/FoodItem";

const FoodDisplay = ({ category }) => {
  const {
    food_list,
    foodListLoading,
    foodListError,
    fetchFoodlist,
    searchQuery,
    setSearchQuery,
  } = useContext(StoreContext);
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredFoods = food_list.filter((item) => {
    const name = typeof item.name === "string" ? item.name : "";
    const description = typeof item.description === "string" ? item.description : "";
    const itemCategory = typeof item.category === "string" ? item.category : "";
    const matchesCategory = category === "All" || category === itemCategory;
    const matchesSearch =
      !normalizedQuery ||
      name.toLowerCase().includes(normalizedQuery) ||
      description.toLowerCase().includes(normalizedQuery) ||
      itemCategory.toLowerCase().includes(normalizedQuery);
    return matchesCategory && matchesSearch;
  });

  return (
    <section className="food-display" id="food-display">
      <div className="food-display-header">
        <div>
          <h2>Top Dishes Near You</h2>
          {normalizedQuery && (
            <p className="food-display-subtitle">
              Showing results for &ldquo;{searchQuery.trim()}&rdquo;
            </p>
          )}
        </div>
        <span className="food-display-count tabular">
          {filteredFoods.length} {filteredFoods.length === 1 ? "dish" : "dishes"}
        </span>
      </div>

      {foodListLoading ? (
        <div className="food-display-empty" role="status">
          <p>Loading the menu...</p>
        </div>
      ) : foodListError ? (
        <div className="food-display-empty" role="alert">
          <p>{foodListError}</p>
          <button type="button" onClick={fetchFoodlist}>
            Try Again
          </button>
        </div>
      ) : filteredFoods.length === 0 ? (
        <div className="food-display-empty">
          <p>No dishes match your current search or category.</p>
          {normalizedQuery && (
            <button type="button" onClick={() => setSearchQuery("")}>
              Clear Search
            </button>
          )}
        </div>
      ) : (
        <div className="food-display-list">
          {filteredFoods.map((item) => (
            <FoodItem
              key={item._id}
              id={item._id}
              name={item.name}
              price={item.price}
              description={item.description}
              image={item.image}
              category={item.category}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default FoodDisplay;
