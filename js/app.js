let cart = JSON.parse(localStorage.getItem('shopco_cart')) || JSON.parse(localStorage.getItem('cart')) || [];

function updateCartCount() {
  const countEl = document.getElementById('cart-count');
  if (!countEl) return;
  const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
  if (totalItems > 0) {
    countEl.textContent = totalItems;
    countEl.style.display = 'flex';
  } else {
    countEl.style.display = 'none';
  }
}

function addToCart(productId, quantity = 1, size = 'Medium', color = null) {
  const product = typeof PRODUCTS !== 'undefined' ? PRODUCTS.find(p => p.id === Number(productId)) : null;
  if (!product) return;

  const colorName = (typeof color === 'object' && color !== null) ? color.name : (color || (product.colors && product.colors[0]?.name) || 'Default');
  const colorHex = (typeof color === 'object' && color !== null) ? color.hex : ((product.colors && product.colors.find(c => c.name === colorName)?.hex) || '#222222');

  const existingItem = cart.find(item => item.id === product.id && item.size === size && (item.colorName === colorName || item.color === colorName));
  
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      oldPrice: product.oldPrice,
      quantity: quantity,
      size: size,
      color: colorName,
      colorName: colorName,
      colorHex: colorHex,
      image: (typeof getProductColorImage === 'function') ? getProductColorImage(product, 0) : (product.image || 'assets/images/product-tshirt.jpg')
    });
  }

  localStorage.setItem('cart', JSON.stringify(cart));
  localStorage.setItem('shopco_cart', JSON.stringify(cart));
  updateCartCount();

  // Show visual feedback toast or alert
  showToastNotification(`Added ${quantity}x "${product.title}" (${colorName}, ${size}) to cart!`);
}

function showToastNotification(message) {
  let toastContainer = document.getElementById('toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement('div');
  toast.className = 'toast toast_success';
  toast.innerHTML = `
    <i class="fa-solid fa-circle-check" style="color:#01ab66; font-size:18px;"></i>
    <div class="toast__content" style="flex:1;"><p style="margin:0;">${message}</p></div>
    <button class="toast__close" type="button" style="border:0; background:none; color:#fff; font-size:18px; cursor:pointer;">&times;</button>
  `;

  toastContainer.appendChild(toast);
  toast.querySelector('.toast__close').onclick = () => toast.remove();
  setTimeout(() => {
    toast.classList.add('toast_fading');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();

  // Announcement Close Button
  const annClose = document.querySelector('.announcement__close');
  if (annClose) {
    annClose.addEventListener('click', () => {
      const ann = document.querySelector('.announcement');
      if (ann) ann.style.display = 'none';
    });
  }

  // Mobile Menu Toggle
  const menuToggle = document.querySelector('.menu-toggle');
  const mainNav = document.querySelector('.main-nav');
  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      mainNav.classList.toggle('main-nav_open');
    });
  }

  // Search Form handling
  const searchForm = document.getElementById('search-form') || document.querySelector('.search-form');
  if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = searchForm.querySelector('input[type="search"]');
      const query = input ? input.value.trim() : '';
      if (query) {
        window.location.href = `category.html?search=${encodeURIComponent(query)}`;
      }
    });
  }

  // Product Details Page Logic (product.html)
  const productPage = document.querySelector('.product-page') || document.querySelector('.product-details');
  if (productPage && typeof PRODUCTS !== 'undefined') {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = parseInt(urlParams.get('id'), 10) || 1;
    let selectedColorIdx = parseInt(urlParams.get('color'), 10) || 0;
    let selectedSize = 'Large';
    let currentQty = 1;

    const product = PRODUCTS.find(p => p.id === productId) || PRODUCTS[0];

    if (product) {
      document.title = `${product.title} — Shop.co`;

      // Fill text and details
      const titleEl = document.querySelector('.product-details h1');
      if (titleEl) titleEl.textContent = product.title;

      const ratingSpan = document.querySelector('.product-details__rating span:last-child');
      if (ratingSpan) ratingSpan.textContent = `${product.rating}/5`;

      const priceData = document.querySelector('.product-details__price data');
      if (priceData) {
        priceData.textContent = `$${product.price}`;
        priceData.value = product.price;
      }

      const descEl = document.querySelector('.product-details__description');
      if (descEl) descEl.textContent = product.description;

      // Color Swatches Container
      const colorsContainer = document.querySelector('.product-option__colors');
      const colorLabel = document.querySelector('.product-option__label');

      function updateProductImage(colorIdx) {
        selectedColorIdx = colorIdx;
        const color = product.colors ? product.colors[colorIdx] : null;
        const imgSrc = (typeof getProductColorImage === 'function') ? getProductColorImage(product, colorIdx) : (color?.image || product.image);

        const mainImg = document.querySelector('.product-gallery__main img');
        if (mainImg) {
          mainImg.src = imgSrc;
          mainImg.alt = `${product.title} in ${color ? color.name : ''}`;
        }

        // Update thumbnails
        document.querySelectorAll('.product-gallery__thumb img').forEach(img => {
          img.src = imgSrc;
        });

        // Update color label
        if (colorLabel && color) {
          colorLabel.innerHTML = `Choose a color: <strong style="color:#000;">${color.name}</strong>`;
        }
      }

      if (colorsContainer && product.colors) {
        colorsContainer.innerHTML = '';
        product.colors.forEach((c, idx) => {
          const swatchBtn = document.createElement('button');
          swatchBtn.type = 'button';
          swatchBtn.className = `color-swatch ${idx === selectedColorIdx ? 'color-swatch_active' : ''}`;
          swatchBtn.style.background = c.hex;
          swatchBtn.setAttribute('aria-label', c.name);
          swatchBtn.title = c.name;

          swatchBtn.onclick = () => {
            colorsContainer.querySelectorAll('.color-swatch').forEach(btn => btn.classList.remove('color-swatch_active'));
            swatchBtn.classList.add('color-swatch_active');
            updateProductImage(idx);
          };

          colorsContainer.appendChild(swatchBtn);
        });
      }

      // Initial Image load
      updateProductImage(selectedColorIdx);

      // Sizes Selection
      const sizeBtns = document.querySelectorAll('.product-option__sizes button');
      sizeBtns.forEach(btn => {
        btn.onclick = () => {
          sizeBtns.forEach(b => b.classList.remove('product-option__size_active'));
          btn.classList.add('product-option__size_active');
          selectedSize = btn.textContent.trim();
        };
      });

      // Quantity selector
      const qtyContainer = document.querySelector('.quantity');
      if (qtyContainer) {
        const minusBtn = qtyContainer.querySelector('button:first-child');
        const plusBtn = qtyContainer.querySelector('button:last-child');
        const qtySpan = qtyContainer.querySelector('span');

        if (minusBtn && plusBtn && qtySpan) {
          minusBtn.onclick = () => {
            if (currentQty > 1) {
              currentQty--;
              qtySpan.textContent = currentQty;
            }
          };
          plusBtn.onclick = () => {
            currentQty++;
            qtySpan.textContent = currentQty;
          };
        }
      }

      // Add to Cart Button
      const addBtn = document.querySelector('.product-details__add') || document.querySelector('.product-details__actions button[type="submit"]');
      if (addBtn) {
        addBtn.onclick = (e) => {
          e.preventDefault();
          const activeColorObj = product.colors ? product.colors[selectedColorIdx] : { name: 'Default', hex: '#222' };
          addToCart(product.id, currentQty, selectedSize, activeColorObj);

          addBtn.textContent = '✓ Added to Cart';
          addBtn.style.background = '#01ab66';
          addBtn.style.borderColor = '#01ab66';
          setTimeout(() => {
            addBtn.textContent = 'Add to Cart';
            addBtn.style.background = '';
            addBtn.style.borderColor = '';
          }, 1800);
        };
      }
    }
  }
});
