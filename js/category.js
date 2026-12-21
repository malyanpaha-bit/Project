document.addEventListener('DOMContentLoaded', () => {
  const productGrid = document.querySelector('.products__list');
  if (!productGrid || typeof PRODUCTS === 'undefined') return;

  const urlParams = new URLSearchParams(window.location.search);
  const searchQuery = urlParams.get('search')?.toLowerCase() || urlParams.get('q')?.toLowerCase();
  const categoryQuery = urlParams.get('category');
  const styleQuery = urlParams.get('style');

  let filteredProducts = [...PRODUCTS];

  if (searchQuery) {
    filteredProducts = filteredProducts.filter(p => 
      p.title.toLowerCase().includes(searchQuery) || 
      p.description.toLowerCase().includes(searchQuery)
    );
  }
  if (categoryQuery && categoryQuery !== 'all') {
    filteredProducts = filteredProducts.filter(p => p.category === categoryQuery);
  }
  if (styleQuery && styleQuery !== 'all') {
    filteredProducts = filteredProducts.filter(p => p.style === styleQuery);
  }

  function renderProducts(products) {
    productGrid.innerHTML = '';
    if (products.length === 0) {
      productGrid.innerHTML = '<li style="grid-column:1/-1; text-align:center; padding:40px 0;"><p>Товары не найдены. Попробуйте изменить фильтры.</p></li>';
      return;
    }

    products.forEach(product => {
      const card = document.createElement('li');
      const discountPercent = product.oldPrice ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : 0;
      const defaultImg = (typeof getProductColorImage === 'function') ? getProductColorImage(product, 0) : (product.image || 'assets/images/product-tshirt.jpg');

      card.innerHTML = `
        <article class="product-card" data-product-id="${product.id}">
          <a class="product-card__media" href="product.html?id=${product.id}">
            <img class="product-card__img" src="${defaultImg}" alt="${product.title}" />
          </a>
          <h3><a href="product.html?id=${product.id}">${product.title}</a></h3>
          <p class="product-card__rating">★★★★★ <span>${product.rating}/5</span></p>
          <p class="product-card__price">
            <data value="${product.price}">$${product.price}</data>
            ${product.oldPrice ? `<s>$${product.oldPrice}</s> <span class="discount">-${discountPercent}%</span>` : ''}
          </p>
          <div class="product-card__swatches" style="display:flex; gap:6px; margin-top:8px;">
            ${(product.colors || []).map((c, idx) => `
              <span class="product-card__swatch ${idx === 0 ? 'product-card__swatch_active' : ''}" 
                    style="width:16px; height:16px; border-radius:50%; background:${c.hex}; display:inline-block; border:1px solid #ccc; cursor:pointer;" 
                    title="${c.name}"
                    data-color-idx="${idx}"></span>
            `).join('')}
          </div>
        </article>
      `;

      // Swatches click preview
      card.querySelectorAll('.product-card__swatch').forEach(swatch => {
        swatch.addEventListener('click', (e) => {
          e.preventDefault();
          const colorIdx = parseInt(swatch.dataset.colorIdx, 10);
          const img = card.querySelector('.product-card__img');
          const productLink = card.querySelector('.product-card__media');
          if (img && typeof getProductColorImage === 'function') {
            img.src = getProductColorImage(product, colorIdx);
          }
          if (productLink) {
            productLink.href = `product.html?id=${product.id}&color=${colorIdx}`;
          }
        });
      });

      productGrid.appendChild(card);
    });
  }

  renderProducts(filteredProducts);

  // Price Slider Filter
  const priceSlider = document.getElementById('price-range');
  if (priceSlider) {
    priceSlider.addEventListener('input', (e) => {
      const maxPrice = parseInt(e.target.value, 10);
      const filtered = filteredProducts.filter(p => p.price <= maxPrice);
      renderProducts(filtered);
    });
  }

  // Size Filter Buttons in Sidebar
  document.querySelectorAll('.filters span').forEach(btn => {
    btn.addEventListener('click', () => {
      const text = btn.textContent.trim();
      if (text === 'Small' || text === 'Medium' || text === 'Large' || text === 'X-Large') {
        document.querySelectorAll('.filters span').forEach(b => {
          if (b.textContent.trim() === 'Small' || b.textContent.trim() === 'Medium' || b.textContent.trim() === 'Large' || b.textContent.trim() === 'X-Large') {
            b.style.background = '#f0f0f0';
            b.style.color = '#000';
          }
        });
        btn.style.background = '#000';
        btn.style.color = '#fff';

        const filtered = filteredProducts.filter(p => p.sizes && p.sizes.includes(text));
        renderProducts(filtered);
      }
    });
  });
});
