import userModel from "../models/userModel.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import validator from "validator";

const createToken = (id) => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured");
    }
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

const authenticateUser = async (email, password) => {
    if (typeof email !== "string" || typeof password !== "string") {
        return { error: { status: 400, message: "Invalid email or password format" } };
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!validator.isEmail(normalizedEmail) || password.length === 0 || password.length > 72) {
        return { error: { status: 401, message: "Invalid credentials" } };
    }

    const escapedEmail = normalizedEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const matches = await userModel.find({
        email: { $regex: `^${escapedEmail}$`, $options: "i" },
    }).limit(2).select("_id password");
    if (matches.length !== 1) {
        return { error: { status: 401, message: "Invalid credentials" } };
    }
    const user = matches[0];
    if (!user) {
        return { error: { status: 401, message: "Invalid credentials" } };
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        return { error: { status: 401, message: "Invalid credentials" } };
    }

    return { user };
};

// login user
const loginUser = async (req, res) => {
    const { email, password } = req.body ?? {};
    try {
        const { user, error } = await authenticateUser(email, password);
        if (error) {
            return res.status(error.status).json({ success: false, message: error.message });
        }

        const token = createToken(user._id.toString());
        return res.json({ success: true, token });
    } catch (error) {
        console.error("Login error:", error.message);
        return res.status(500).json({ success: false, message: "Error" });
    }
};

// register user
const registerdUser = async (req, res) => {
    const { name, password, email } = req.body ?? {};
    try {
        if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string") {
            return res.status(400).json({ success: false, message: "Invalid input" });
        }

        const trimmedName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();

        if (trimmedName.length < 1 || trimmedName.length > 100) {
            return res.status(400).json({ success: false, message: "Please enter a valid name (1-100 characters)" });
        }

        if (!validator.isEmail(normalizedEmail)) {
            return res.status(400).json({ success: false, message: "Please enter valid email" });
        }

        if (password.length < 8 || password.length > 72) {
            return res.status(400).json({ success: false, message: "Password must be between 8 and 72 characters" });
        }

        const escapedEmail = normalizedEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const exists = await userModel.findOne({
            email: { $regex: `^${escapedEmail}$`, $options: "i" },
        }).select("_id");
        if (exists) {
            return res.status(409).json({ success: false, message: "User already exists" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new userModel({
            name: trimmedName,
            email: normalizedEmail,
            password: hashedPassword,
            role: "user",
        });

        const user = await newUser.save();
        const token = createToken(user._id.toString());
        return res.status(201).json({ success: true, token });
    } catch (error) {
        console.error("Register error:", error.message);
        return res.status(500).json({ success: false, message: "Error" });
    }
};

export { loginUser, registerdUser };
