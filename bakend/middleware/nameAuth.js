import jwt from "jsonwebtoken";

const extractToken = (req) => {
    const authHeader = req.headers.authorization;
    if (typeof authHeader === "string") {
        const bearerMatch = authHeader.match(/^Bearer\s+(.+)$/i);
        if (bearerMatch) {
            return bearerMatch[1].trim();
        }
    }
    if (typeof req.headers.token === "string" && req.headers.token.trim()) {
        return req.headers.token.trim();
    }
    return null;
};

const authMiddleware = async (req, res, next) => {
    const token = extractToken(req);
    if (!token) {
        return res.status(401).json({ success: false, message: "Not authorised, login again" });
    }

    if (!process.env.JWT_SECRET) {
        console.error("JWT_SECRET is not configured");
        return res.status(500).json({ success: false, message: "Server configuration error" });
    }

    try {
        const tokenDecode = jwt.verify(token, process.env.JWT_SECRET);
        if (!tokenDecode || typeof tokenDecode.id !== "string") {
            return res.status(401).json({ success: false, message: "Invalid token" });
        }
        req.userId = tokenDecode.id;
        next();
    } catch (error) {
        return res.status(401).json({ success: false, message: "Invalid or expired token" });
    }
};

export default authMiddleware;
