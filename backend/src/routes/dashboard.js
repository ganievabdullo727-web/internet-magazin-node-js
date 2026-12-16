import { Router } from 'express';
import { getDB, stockOf } from '../store.js';
const router = Router();
router.get('/', (req, res) => {
  const db = getDB(), products = db.products;
  res.json({
    products: products.length, stock: products.reduce((n,p) => n + stockOf(p), 0),
    value: products.reduce((n,p) => n + stockOf(p) * p.price, 0),
    low: products.filter(p => stockOf(p) <= 5).length,
    categories: db.categories.map(c => ({ name: c.name, count: products.filter(p => p.categoryId === c.id).length, stock: products.filter(p => p.categoryId === c.id).reduce((n,p) => n + stockOf(p), 0) })),
    recent: [...products].sort((a,b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0,5), activity: db.activity.slice(0,6),
  });
});
export default router;
