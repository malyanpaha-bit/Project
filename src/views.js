import { PRODUCTS } from './products.js';

export function renderProductCards(listSelector = '.products__list') {
  const container = document.querySelector(listSelector);
  if (!container) return;

  container.innerHTML = PRODUCTS.slice(0, 4).map(product => `
    <li>
      <article class="product-card" data-product-id="${product.id}">
        <a class="product-card__media" href="product.html?id=${product.id}">
          <img src="${(product.colors && product.colors[0]?.image) || product.image || 'assets/images/product-tshirt.jpg'}" alt="${product.title}" />
        </a>
        <div class="product-card__info">
          <h3><a href="product.html?id=${product.id}">${product.title}</a></h3>
          <p class="product-card__rating">★★★★★ <span>${product.rating}/5</span></p>
          <p class="product-card__price">
            <data value="${product.price}">$${product.price}</data>
            ${product.oldPrice ? `<s>$${product.oldPrice}</s> <span class="discount">-${Math.round((product.oldPrice - product.price) / product.oldPrice * 100)}%</span>` : ''}
          </p>
        </div>
      </article>
    </li>
  `).join('');
}
