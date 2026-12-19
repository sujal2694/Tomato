import mongoose from "mongoose";
import Stripe from "stripe";
import foodModel from "../models/foodmodel.js";
import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";

const DELIVERY_FEE = 10;
const MAX_ITEM_QUANTITY = 100;
const ALLOWED_ORDER_STATUSES = new Set([
    "Food Proccessing",
    "Out For Delivery",
    "Delivered",
]);

const getStripeClient = () => {
    if (!process.env.STRIPE_SECRET_KEY) {
        throw new Error("STRIPE_SECRET_KEY is not configured");
    }
    return new Stripe(process.env.STRIPE_SECRET_KEY);
};

const sanitizeAddress = (address) => {
    if (!address || typeof address !== "object" || Array.isArray(address)) {
        return null;
    }

    const requiredFields = [
        "firstName",
        "lastName",
        "email",
        "street",
        "city",
        "state",
        "country",
        "phone",
    ];

    const clean = {};
    for (const field of requiredFields) {
        const val = address[field];
        if (typeof val !== "string" || !val.trim() || val.trim().length > 200) {
            return null;
        }
        clean[field] = val.trim();
    }

    const zip = address.zipCode ?? address.zipcode;
    if (typeof zip !== "string" || !zip.trim() || zip.trim().length > 30) {
        return null;
    }
    clean.zipCode = zip.trim();
    clean.zipcode = zip.trim();

    return clean;
};

// placing user order from frontend
const placeOrder = async (req, res) => {
    const configuredFrontendUrl = process.env.FRONTEND_URL || "https://food-del-dve2.onrender.com";
    const requestOrigin = req.headers.origin;
    const localOrigins = new Set([
        "http://localhost:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
    ]);
    const frontendUrl = localOrigins.has(requestOrigin) ? requestOrigin : configuredFrontendUrl;

    try {
        const { items, address } = req.body ?? {};
        if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
            return res.status(400).json({ success: false, message: "Invalid order items" });
        }

        const cleanAddress = sanitizeAddress(address);
        if (!cleanAddress) {
            return res.status(400).json({ success: false, message: "Invalid delivery address" });
        }

        const requestedItems = [];
        for (const item of items) {
            if (
                !item ||
                typeof item !== "object" ||
                typeof item._id !== "string" ||
                !mongoose.Types.ObjectId.isValid(item._id) ||
                !Number.isInteger(item.quantity) ||
                item.quantity < 1 ||
                item.quantity > MAX_ITEM_QUANTITY
            ) {
                return res.status(400).json({ success: false, message: "Invalid order item or quantity" });
            }
            requestedItems.push({ _id: item._id, quantity: item.quantity });
        }

        const foodIds = [...new Set(requestedItems.map((i) => i._id))];
        const foods = await foodModel.find({ _id: { $in: foodIds } });
        const foodMap = new Map(foods.map((f) => [f._id.toString(), f]));

        let subtotal = 0;
        const verifiedItems = [];

        for (const reqItem of requestedItems) {
            const dbFood = foodMap.get(reqItem._id);
            if (!dbFood || !Number.isFinite(dbFood.price) || dbFood.price <= 0) {
                return res.status(404).json({ success: false, message: "One or more food items no longer exist" });
            }

            subtotal += dbFood.price * reqItem.quantity;
            verifiedItems.push({
                _id: dbFood._id.toString(),
                name: dbFood.name,
                price: dbFood.price,
                quantity: reqItem.quantity,
            });
        }

        const totalAmount = subtotal + DELIVERY_FEE;

        const newOrder = new orderModel({
            userId: req.userId,
            items: verifiedItems,
            amount: totalAmount,
            address: cleanAddress,
        });
        await newOrder.save();

        const lineItems = verifiedItems.map((item) => ({
            price_data: {
                currency: "usd",
                product_data: {
                    name: item.name,
                },
                unit_amount: Math.round(item.price * 100),
            },
            quantity: item.quantity,
        }));

        lineItems.push({
            price_data: {
                currency: "usd",
                product_data: {
                    name: "Delivery Charges",
                },
                unit_amount: DELIVERY_FEE * 100,
            },
            quantity: 1,
        });

        const stripe = getStripeClient();
        let session;
        try {
            session = await stripe.checkout.sessions.create({
                line_items: lineItems,
                mode: "payment",
                metadata: {
                    orderId: newOrder._id.toString(),
                    userId: req.userId.toString(),
                },
                success_url: `${frontendUrl}/verify?success=true&orderId=${newOrder._id}`,
                cancel_url: `${frontendUrl}/verify?success=false&orderId=${newOrder._id}`,
            });
        } catch (stripeError) {
            throw stripeError;
        }

        newOrder.stripeSessionId = session.id;
        await newOrder.save();
        await userModel.findByIdAndUpdate(req.userId, { cartData: {} });

        return res.json({ success: true, session_url: session.url });
    } catch (error) {
        console.error("Place order error:", error.message);
        if (error?.type || error?.statusCode) {
            return res.status(502).json({
                success: false,
                message: "Payment provider is unavailable. Please try again.",
            });
        }
        return res.status(500).json({ success: false, message: "Error" });
    }
};

const verifyOrder = async (req, res) => {
    const { orderId, success } = req.body ?? {};
    try {
        if (typeof orderId !== "string" || !mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({ success: false, message: "Invalid order ID" });
        }

        const order = await orderModel.findById(orderId);
        if (!order) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }

        if (order.userId.toString() !== req.userId.toString()) {
            return res.status(403).json({ success: false, message: "Forbidden" });
        }

        if (success === "true") {
            if (order.payment === true) {
                return res.json({ success: true, message: "Paid" });
            }

            if (!order.stripeSessionId) {
                return res.status(400).json({ success: false, message: "Missing payment session" });
            }

            const stripe = getStripeClient();
            const session = await stripe.checkout.sessions.retrieve(order.stripeSessionId);

            if (
                session.payment_status === "paid" &&
                session.metadata?.orderId === order._id.toString()
            ) {
                await orderModel.findByIdAndUpdate(orderId, { payment: true });
                return res.json({ success: true, message: "Paid" });
            }

            return res.status(400).json({ success: false, message: "Payment not verified" });
        }

        if (order.payment === false && order.stripeSessionId) {
            const stripe = getStripeClient();
            let session = await stripe.checkout.sessions.retrieve(order.stripeSessionId);

            if (
                session.payment_status === "paid" &&
                session.metadata?.orderId === orderId
            ) {
                await orderModel.findByIdAndUpdate(orderId, { payment: true });
                return res.json({ success: true, message: "Paid" });
            }

            if (session.status === "open") {
                try {
                    await stripe.checkout.sessions.expire(order.stripeSessionId);
                } catch (expireError) {
                    session = await stripe.checkout.sessions.retrieve(order.stripeSessionId);
                    if (
                        session.payment_status === "paid" &&
                        session.metadata?.orderId === orderId
                    ) {
                        await orderModel.findByIdAndUpdate(orderId, { payment: true });
                        return res.json({ success: true, message: "Paid" });
                    }
                    if (expireError.code !== "invalid_request_error") throw expireError;
                }
            }
        }
        return res.json({ success: false, message: "Not Paid" });
    } catch (error) {
        console.error("Verify order error:", error.message);
        return res.status(500).json({ success: false, message: "Error" });
    }
};

// user orders for frontend
const userorders = async (req, res) => {
    try {
        const orders = await orderModel.find({ userId: req.userId }).sort({ date: -1 });
        return res.json({ success: true, data: orders });
    } catch (error) {
        console.error("User orders error:", error.message);
        return res.status(500).json({ success: false, message: "Error" });
    }
};

const listorders = async (req, res) => {
    try {
        const orders = await orderModel.find({}).sort({ date: -1 });
        return res.json({ success: true, data: orders });
    } catch (error) {
        console.error("List orders error:", error.message);
        return res.status(500).json({ success: false, message: "Error" });
    }
};

// api for updating status
const updateStatus = async (req, res) => {
    try {
        const { orderId, status } = req.body ?? {};
        if (typeof orderId !== "string" || !mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({ success: false, message: "Invalid order ID" });
        }

        if (typeof status !== "string" || !ALLOWED_ORDER_STATUSES.has(status)) {
            return res.status(400).json({ success: false, message: "Invalid order status" });
        }

        const updated = await orderModel.findByIdAndUpdate(orderId, { status });
        if (!updated) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }

        return res.json({ success: true, message: "status updated" });
    } catch (error) {
        console.error("Update status error:", error.message);
        return res.status(500).json({ success: false, message: "Error" });
    }
};

const stripeWebhook = async (req, res) => {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!webhookSecret) {
        return res.status(500).json({ success: false, message: "Webhook configuration error" });
    }

    let event;
    try {
        const stripe = getStripeClient();
        event = stripe.webhooks.constructEvent(
            req.body,
            req.headers["stripe-signature"],
            webhookSecret
        );
    } catch (error) {
        return res.status(400).json({ success: false, message: "Invalid webhook signature" });
    }

    if (event.type === "checkout.session.completed") {
        const session = event.data.object;
        const orderId = session.metadata?.orderId;
        if (
            typeof orderId === "string" &&
            mongoose.Types.ObjectId.isValid(orderId) &&
            session.payment_status === "paid"
        ) {
            await orderModel.findByIdAndUpdate(orderId, {
                payment: true,
                stripeSessionId: session.id,
            });
        }
    }

    return res.json({ received: true });
};

export { verifyOrder, placeOrder, userorders, listorders, updateStatus, stripeWebhook };
