import { PRODUCTS, getProductById } from './products.js';
import { store } from './state.js';

document.addEventListener('DOMContentLoaded', () => {
  const countEl = document.getElementById('cart-count');
  if (countEl) {
    const total = store.cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
    if (total > 0) {
      countEl.textContent = total;
      countEl.style.display = 'flex';
    }
  }
});
