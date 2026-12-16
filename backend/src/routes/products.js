import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { getDB, updateDB, addActivity, stockOf } from '../store.js';
import { validateProduct } from '../middleware/validation.js';
import { HttpError } from '../middleware/errors.js';
const router = Router();
router.get('/', (req, res) => {
  const { q = '', category = '', status = '' } = req.query;
  const query = String(q).toLowerCase();
  const items = getDB().products.filter(p =>
    (!query || `${p.name} ${p.sku}`.toLowerCase().includes(query)) && (!category || p.categoryId === category) &&
    (!status || (status === 'out' && stockOf(p) === 0) || (status === 'low' && stockOf(p) > 0 && stockOf(p) <= 5) || (status === 'in' && stockOf(p) > 5)));
  res.json(items);
});
router.get('/:id', (req, res) => {
  const p = getDB().products.find(p => p.id === req.params.id);
  if (!p) throw new HttpError(404, 'Товар не найден');
  res.json(p);
});
router.post('/', validateProduct, (req, res) => {
  const now = new Date().toISOString();
  const p = { id: randomUUID(), ...req.validated, createdAt: now, updatedAt: now };
  updateDB(db => { db.products.unshift(p); addActivity(db, `Добавлен товар: ${p.name}`, 'create'); });
  res.status(201).json(p);
});
router.put('/:id', validateProduct, (req, res) => {
  const p = updateDB(db => {
    const index = db.products.findIndex(p => p.id === req.params.id);
    if (index < 0) throw new HttpError(404, 'Товар не найден');
    const p = { ...db.products[index], ...req.validated, updatedAt: new Date().toISOString() };
    db.products[index] = p;
    addActivity(db, `Обновлён товар: ${p.name}`);
    return p;
  });
  res.json(p);
});
router.delete('/:id', (req, res) => {
  updateDB(db => {
    const p = db.products.find(p => p.id === req.params.id);
    if (!p) throw new HttpError(404, 'Товар не найден');
    db.products = db.products.filter(item => item.id !== p.id);
    addActivity(db, `Удалён товар: ${p.name}`, 'delete');
  });
  res.status(204).end();
});
export default router;
