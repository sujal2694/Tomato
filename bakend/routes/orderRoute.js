import express from "express";
import authMiddleware from "../middleware/nameAuth.js";
import { placeOrder, userorders, verifyOrder } from "../controllers/orderController.js";

const orderRouter = express.Router();

orderRouter.post("/place", authMiddleware, placeOrder);
orderRouter.post("/verify", authMiddleware, verifyOrder);
orderRouter.post("/userorders", authMiddleware, userorders);

export default orderRouter;
