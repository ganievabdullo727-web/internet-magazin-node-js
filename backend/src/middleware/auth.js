import { randomBytes } from "node:crypto";
import { HttpError } from "./errors.js";

const sessions = new Map();

export function login(email, password) {
    const adminEmail = process.env.ADMIN_EMAIL || "admin@atelier.local";
    const adminPassword = process.env.ADMIN_PASSWORD || "admin123";

    if (email !== adminEmail || password !== adminPassword) {
        throw new HttpError(401, "Неверный email или пароль");
    }

    const token = randomBytes(32).toString("hex");

    const user = {
        name: "Администратор",
        email: adminEmail
    };

    sessions.set(token, user);

    return { token, user };
}

export function auth(req, res, next) {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
        return next(new HttpError(401, "Войдите в систему"));
    }

    const token = authorization.split(" ")[1];

    const user = sessions.get(token);

    if (!user) {
        return next(new HttpError(401, "Нет доступа"));
    }

    req.user = user;
    req.token = token;

    next();
}

export function logout(token) {
    sessions.delete(token);
}