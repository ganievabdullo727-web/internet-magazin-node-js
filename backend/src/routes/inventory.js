import { Router } from 'express';
import { getDB, updateDB, addActivity } from '../store.js';
import { HttpError } from '../middleware/errors.js';
const router = Router();
router.get('/', (req, res) => res.json(getDB().products));
router.patch('/:productId/:variantId', (req, res) => {
  const stock = req.body?.stock;
  if (stock === '' || stock == null || !Number.isSafeInteger(Number(stock)) || Number(stock) < 0) throw new HttpError(400, 'Введите целое неотрицательное количество');
  const p = updateDB(db => {
    const p = db.products.find(x => x.id === req.params.productId);
    const variant = p?.variants.find(v => v.id === req.params.variantId);
    if (!variant) throw new HttpError(404, 'Вариант товара не найден');
    const old = variant.stock; variant.stock = Number(stock); p.updatedAt = new Date().toISOString();
    addActivity(db, `Остаток ${p.name}: ${old} → ${variant.stock}`, 'stock'); return p;
  });
  res.json(p);
});
export default router;
