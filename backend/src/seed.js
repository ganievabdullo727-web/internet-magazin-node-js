const categories = [
  { id: 'cat-1', name: 'Верхняя одежда' }, { id: 'cat-2', name: 'Трикотаж' },
  { id: 'cat-3', name: 'Брюки' }, { id: 'cat-4', name: 'Рубашки' },
  { id: 'cat-5', name: 'Футболки' }, { id: 'cat-6', name: 'Аксессуары' },
];
const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((name, i) => ({ id: `size-${i + 1}`, name }));
const colors = [
  { id: 'color-1', name: 'Графит', hex: '#303332' }, { id: 'color-2', name: 'Молочный', hex: '#E9E3D5' },
  { id: 'color-3', name: 'Оливковый', hex: '#76816C' }, { id: 'color-4', name: 'Песочный', hex: '#B9A38A' },
  { id: 'color-5', name: 'Синий', hex: '#50667D' }, { id: 'color-6', name: 'Белый', hex: '#F8F7F2' },
  { id: 'color-7', name: 'Бордовый', hex: '#783E46' },
];
const styles = ['Casual', 'Minimal', 'Classic', 'Streetwear', 'Sport'].map((name, i) => ({ id: `style-${i + 1}`, name }));
const sample = [
  ['Essential Coat', 'AT-001', 'cat-1', 'style-3', 899, '/products/coat.svg', [['size-2','color-4',12], ['size-3','color-4',18], ['size-4','color-4',8]]],
  ['Studio Knit', 'AT-002', 'cat-2', 'style-2', 349, '/products/knit.svg', [['size-2','color-2',16], ['size-3','color-2',22], ['size-4','color-2',9]]],
  ['Everyday Trousers', 'AT-003', 'cat-3', 'style-1', 429, '/products/trousers.svg', [['size-3','color-1',14], ['size-4','color-1',17], ['size-5','color-1',5]]],
  ['Oxford Shirt', 'AT-004', 'cat-4', 'style-3', 299, '/products/shirt.svg', [['size-2','color-5',13], ['size-3','color-5',20], ['size-4','color-5',11]]],
  ['Daily Tee', 'AT-005', 'cat-5', 'style-1', 159, '/products/tee.svg', [['size-1','color-6',7], ['size-2','color-6',21], ['size-3','color-6',24], ['size-4','color-6',18]]],
  ['City Bomber', 'AT-006', 'cat-1', 'style-4', 749, '/products/bomber.svg', [['size-3','color-3',3], ['size-4','color-3',2]]],
  ['Weekend Cap', 'AT-007', 'cat-6', 'style-4', 119, '/products/cap.svg', [['size-3','color-1',0]]],
  ['Soft Hoodie', 'AT-008', 'cat-2', 'style-5', 399, '/products/hoodie.svg', [['size-2','color-7',8], ['size-3','color-7',16], ['size-4','color-7',12]]],
];
export function seed() {
  const now = new Date().toISOString();
  return { categories, sizes, colors, styles, products: sample.map((p, i) => ({
    id: `product-${i + 1}`, name: p[0], sku: p[1], categoryId: p[2], styleId: p[3], price: p[4], image: p[5],
    description: '', variants: p[6].map((v, j) => ({ id: `variant-${i}-${j}`, sizeId: v[0], colorId: v[1], stock: v[2] })),
    createdAt: now, updatedAt: now,
  })), activity: [{ id: 'initial', text: 'Демонстрационный каталог создан', date: now, type: 'system' }] };
}
