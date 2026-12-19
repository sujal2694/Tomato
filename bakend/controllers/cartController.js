import mongoose from "mongoose";
import userModel from "../models/userModel.js";
import foodModel from "../models/foodmodel.js";

const MAX_ITEM_QUANTITY = 100;

const isValidObjectId = (id) => typeof id === "string" && mongoose.Types.ObjectId.isValid(id);

const sanitizeCartData = (rawCart) => {
    const clean = {};
    if (!rawCart || typeof rawCart !== "object") {
        return clean;
    }
    for (const [key, val] of Object.entries(rawCart)) {
        if (mongoose.Types.ObjectId.isValid(key) && Number.isInteger(val) && val > 0) {
            clean[key] = Math.min(val, MAX_ITEM_QUANTITY);
        }
    }
    return clean;
};

// add items to user cart
const addTocart = async (req, res) => {
    try {
        const { itemid } = req.body ?? {};
        if (!isValidObjectId(itemid)) {
            return res.status(400).json({ success: false, message: "Invalid item ID" });
        }

        const foodExists = await foodModel.exists({ _id: itemid });
        if (!foodExists) {
            return res.status(404).json({ success: false, message: "Food item not found" });
        }

        const userData = await userModel.findById(req.userId);
        if (!userData) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const cartData = sanitizeCartData(userData.cartData);
        const currentQty = Object.hasOwn(cartData, itemid) ? cartData[itemid] : 0;
        if (currentQty >= MAX_ITEM_QUANTITY) {
            return res.status(400).json({ success: false, message: "Maximum item quantity reached" });
        }

        cartData[itemid] = currentQty + 1;
        await userModel.findByIdAndUpdate(req.userId, { cartData });
        return res.json({ success: true, message: "Added to cart" });
    } catch (error) {
        console.error("Add to cart error:", error.message);
        return res.status(500).json({ success: false, message: "Error" });
    }
};

// remove items from cart
const removeFromcart = async (req, res) => {
    try {
        const { itemid } = req.body ?? {};
        if (!isValidObjectId(itemid)) {
            return res.status(400).json({ success: false, message: "Invalid item ID" });
        }

        const userData = await userModel.findById(req.userId);
        if (!userData) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const cartData = sanitizeCartData(userData.cartData);
        if (Object.hasOwn(cartData, itemid) && cartData[itemid] > 1) {
            cartData[itemid] -= 1;
        } else {
            delete cartData[itemid];
        }

        await userModel.findByIdAndUpdate(req.userId, { cartData });
        return res.json({ success: true, message: "Removed From cart" });
    } catch (error) {
        console.error("Remove from cart error:", error.message);
        return res.status(500).json({ success: false, message: "Error" });
    }
};

// get items in cart
const getCart = async (req, res) => {
    try {
        const userData = await userModel.findById(req.userId);
        if (!userData) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const cartData = sanitizeCartData(userData.cartData);
        return res.json({ success: true, cartData });
    } catch (error) {
        console.error("Get cart error:", error.message);
        return res.status(500).json({ success: false, message: "Error" });
    }
};

export { addTocart, removeFromcart, getCart };
