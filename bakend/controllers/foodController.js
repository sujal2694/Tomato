import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import foodModel from "../models/foodmodel.js";

const UPLOADS_DIR = path.resolve("uploads");

const removeUploadedFile = (filename) => {
    if (typeof filename !== "string" || !filename) {
        return;
    }
    const safeName = path.basename(filename);
    const resolvedPath = path.resolve(UPLOADS_DIR, safeName);
    if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
        return;
    }
    fs.unlink(resolvedPath, () => {});
};

// add food item
const addFood = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, message: "Food image is required" });
    }

    const { name, description, price, category } = req.body ?? {};
    const parsedPrice = Number(price);

    if (
        typeof name !== "string" || !name.trim() || name.trim().length > 120 ||
        typeof description !== "string" || !description.trim() || description.trim().length > 1000 ||
        typeof category !== "string" || !category.trim() || category.trim().length > 60 ||
        !Number.isFinite(parsedPrice) || parsedPrice <= 0 || parsedPrice > 100000
    ) {
        removeUploadedFile(req.file.filename);
        return res.status(400).json({ success: false, message: "Invalid food item fields" });
    }

    const food = new foodModel({
        name: name.trim(),
        description: description.trim(),
        price: parsedPrice,
        category: category.trim(),
        image: path.basename(req.file.filename),
    });

    try {
        await food.save();
        return res.status(201).json({ success: true, message: "Food Added" });
    } catch (error) {
        removeUploadedFile(req.file.filename);
        console.error("Add food error:", error.message);
        return res.status(500).json({ success: false, message: "Error" });
    }
};

// all food list
const listFood = async (req, res) => {
    try {
        const foods = await foodModel.find({});
        return res.json({ success: true, data: foods });
    } catch (error) {
        console.error("List food error:", error.message);
        return res.status(500).json({ success: false, message: "Error" });
    }
};

// remove food item
const removeFood = async (req, res) => {
    try {
        const { id } = req.body ?? {};
        if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid food ID" });
        }

        const food = await foodModel.findById(id);
        if (!food) {
            return res.status(404).json({ success: false, message: "Food not found" });
        }

        removeUploadedFile(food.image);
        await foodModel.findByIdAndDelete(id);
        return res.json({ success: true, message: "Food Removed" });
    } catch (error) {
        console.error("Remove food error:", error.message);
        return res.status(500).json({ success: false, message: "Error" });
    }
};

export { addFood, listFood, removeFood };
