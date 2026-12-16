import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { getDB, updateDB, addActivity } from '../store.js';
import { validateCatalog } from '../middleware/validation.js';
import { HttpError } from '../middleware/errors.js';
const router = Router();
const types = ['categories', 'sizes', 'colors', 'styles'];
function checkType(type) { if (!types.includes(type)) throw new HttpError(404, 'Справочник не найден'); }
router.get('/', (req, res) => res.json(Object.fromEntries(types.map(type => [type, getDB()[type]]))));
router.get('/:type', (req, res) => { checkType(req.params.type); res.json(getDB()[req.params.type]); });
router.post('/:type', validateCatalog, (req, res) => {
  const item = { id: randomUUID(), ...req.validated };
  updateDB(db => { db[req.params.type].push(item); addActivity(db, `Добавлено: ${item.name}`, 'create'); });
  res.status(201).json(item);
});
router.put('/:type/:id', validateCatalog, (req, res) => {
  const item = updateDB(db => {
    const item = db[req.params.type].find(x => x.id === req.params.id);
    if (!item) throw new HttpError(404, 'Элемент не найден');
    Object.assign(item, req.validated); addActivity(db, `Обновлено: ${item.name}`); return item;
  });
  res.json(item);
});
router.delete('/:type/:id', (req, res) => {
  const { type, id } = req.params; checkType(type);
  updateDB(db => {
    const item = db[type].find(x => x.id === id);
    if (!item) throw new HttpError(404, 'Элемент не найден');
    const used = db.products.some(p => type === 'categories' ? p.categoryId === id : type === 'styles' ? p.styleId === id : p.variants.some(v => type === 'sizes' ? v.sizeId === id : v.colorId === id));
    if (used) throw new HttpError(409, 'Элемент используется в товарах. Сначала измените эти товары.');
    db[type] = db[type].filter(x => x.id !== id); addActivity(db, `Удалено: ${item.name}`, 'delete');
  });
  res.status(204).end();
});
export default router;
