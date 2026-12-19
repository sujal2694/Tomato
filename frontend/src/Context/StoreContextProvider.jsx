import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import { StoreContext } from "./StoreContext.js";

const StoreContextProvider = (props) => {
  const [cartItems, setCartItems] = useState({});
  const url = (
    import.meta.env.VITE_API_URL ||
    (import.meta.env.DEV ? "http://localhost:4000" : "")
  ).replace(/\/+$/, "");
  const [token, setToken] = useState("");
  const [food_list, setFood_list] = useState([]);
  const [foodListLoading, setFoodListLoading] = useState(true);
  const [foodListError, setFoodListError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem("tomatoTheme") || "light");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("tomatoTheme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const addTocart = async (itemid) => {
    if (!cartItems[itemid]) {
      setCartItems((prev) => ({ ...prev, [itemid]: 1 }));
    } else {
      setCartItems((prev) => ({ ...prev, [itemid]: prev[itemid] + 1 }));
    }
    if (token) {
      try {
        await axios.post(url + "/api/cart/add", { itemid }, { headers: { token } });
      } catch (error) {
        console.error("Failed to sync cart:", error);
      }
    }
  };

  const removeFromCart = async (itemid) => {
    setCartItems((prev) => ({ ...prev, [itemid]: Math.max(0, (prev[itemid] || 0) - 1) }));
    if (token) {
      try {
        await axios.post(url + "/api/cart/remove", { itemid }, { headers: { token } });
      } catch (error) {
        console.error("Failed to update cart:", error);
      }
    }
  };

  const getTotalcartAmt = () => {
    let totalAmt = 0;
    for (const item in cartItems) {
      if (cartItems[item] > 0) {
        const itemInfo = food_list.find((product) => product._id === item);
        if (itemInfo) {
          totalAmt += itemInfo.price * cartItems[item];
        }
      }
    }
    return totalAmt;
  };

  const getTotalCartCount = () => {
    let count = 0;
    for (const item in cartItems) {
      if (cartItems[item] > 0) {
        const exists = food_list.some((product) => product._id === item);
        if (exists) {
          count += cartItems[item];
        }
      }
    }
    return count;
  };

  const fetchFoodlist = useCallback(async () => {
    setFoodListLoading(true);
    setFoodListError("");
    try {
      if (!url) {
        throw new Error("VITE_API_URL is not configured");
      }
      const response = await axios.get(url + "/api/food/list");
      if (response.data?.success && Array.isArray(response.data.data)) {
        setFood_list(response.data.data);
      } else {
        throw new Error("Food list response has an invalid format");
      }
    } catch (error) {
      console.error("Failed to load food list:", error);
      setFoodListError(
        "We couldn't load the menu. Check your API server connection and try again."
      );
    } finally {
      setFoodListLoading(false);
    }
  }, [url]);

  const cartData = useCallback(async (tokenValue) => {
    try {
      const response = await axios.post(url + "/api/cart/get", {}, { headers: { token: tokenValue } });
      if (response.data?.success && response.data.cartData) {
        setCartItems(response.data.cartData);
      }
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        localStorage.removeItem("token");
        setToken("");
      }
    }
  }, [url]);

  useEffect(() => {
    async function loadData() {
      await fetchFoodlist();
      const savedToken = localStorage.getItem("token");
      if (savedToken) {
        setToken(savedToken);
        await cartData(savedToken);
      }
    }
    loadData();
  }, [cartData, fetchFoodlist]);

  const contextValue = {
    food_list,
    foodListLoading,
    foodListError,
    fetchFoodlist,
    cartItems,
    setCartItems,
    addTocart,
    removeFromCart,
    getTotalcartAmt,
    getTotalCartCount,
    url,
    token,
    setToken,
    searchQuery,
    setSearchQuery,
    isCartOpen,
    setIsCartOpen,
    theme,
    toggleTheme,
  };

  return <StoreContext.Provider value={contextValue}>{props.children}</StoreContext.Provider>;
};

export default StoreContextProvider;
