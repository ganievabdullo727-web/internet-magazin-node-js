import { randomUUID } from "node:crypto";
import { getDB } from "../store.js";
import { HttpError } from "./errors.js";

export function validateProduct(req, res, next) {
    const body = req.body;
    const db = getDB();

    const { name, sku, categoryId, styleId, price, variants } = body;

    if (!name || !sku) {
        return next(new HttpError(400, "Введите название и артикул"));
    }

    if (!db.categories.some(c => c.id === categoryId)) {
        return next(new HttpError(400, "Выберите категорию"));
    }

    if (!db.styles.some(s => s.id === styleId)) {
        return next(new HttpError(400, "Выберите стиль"));
    }

    if (price === "" || price == null || !Number.isFinite(Number(price)) || Number(price) < 0) {
        return next(new HttpError(400, "Некорректная цена"));
    }

    if (!Array.isArray(variants) || variants.length === 0) {
        return next(new HttpError(400, "Добавьте размер и цвет"));
    }

    const newVariants = [];

    for (const variant of variants) {
        if (!variant || !variant.sizeId || !variant.colorId) {
            return next(new HttpError(400, "Выберите размер и цвет"));
        }

        if (!db.sizes.some(s => s.id === variant.sizeId)) {
            return next(new HttpError(400, "Размер не найден"));
        }

        if (!db.colors.some(c => c.id === variant.colorId)) {
            return next(new HttpError(400, "Цвет не найден"));
        }

        if (!Number.isSafeInteger(Number(variant.stock)) || Number(variant.stock) < 0) {
            return next(new HttpError(400, "Некорректное количество"));
        }

        newVariants.push({
            id: variant.id || randomUUID(),
            sizeId: variant.sizeId,
            colorId: variant.colorId,
            stock: Number(variant.stock)
        });
    }

    req.validated = {
        name,
        sku,
        categoryId,
        styleId,
        price: Number(price),
        description: body.description || "",
        image: body.image || "",
        variants: newVariants
    };

    next();
}

export function validateCatalog(req, res, next) {
    const { type } = req.params;
    const { name, hex } = req.body;

    const types = ["categories", "sizes", "colors", "styles"];

    if (!types.includes(type)) {
        return next(new HttpError(404, "Не найдено"));
    }

    if (!name) {
        return next(new HttpError(400, "Введите название"));
    }

    req.validated = { name };

    if (type === "colors") {
        if (!hex || !/^#[0-9a-f]{6}$/i.test(hex)) {
            return next(new HttpError(400, "Введите корректный цвет"));
        }

        req.validated.hex = hex;
    }

    next();
}