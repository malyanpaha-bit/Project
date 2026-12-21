document.addEventListener('DOMContentLoaded', () => {
  const cartContainer = document.querySelector('.cart-items');
  const subtotalEl = document.getElementById('subtotal-price');
  const discountEl = document.getElementById('discount-price');
  const totalEl = document.getElementById('total-price');

  if (!cartContainer) return;

  let appliedPromoDiscount = 0.20; // 20% default

  function renderCart() {
    if (!cart || cart.length === 0) {
      cartContainer.innerHTML = '<div style="padding:40px 0; text-align:center;"><p style="font-size:16px; color:#777;">Ваша корзина пуста.</p><a class="btn" href="category.html" style="margin-top:12px;">В каталог</a></div>';
      if (subtotalEl) subtotalEl.textContent = '$0';
      if (discountEl) discountEl.textContent = '-$0';
      if (totalEl) totalEl.textContent = '$0';
      return;
    }

    cartContainer.innerHTML = '';
    let subtotal = 0;

    cart.forEach((item, index) => {
      const itemQty = item.quantity || 1;
      const itemPrice = item.price || 0;
      subtotal += itemPrice * itemQty;

      const itemEl = document.createElement('div');
      itemEl.className = 'cart-item';
      itemEl.style.display = 'flex';
      itemEl.style.justifyContent = 'space-between';
      itemEl.style.alignItems = 'center';
      itemEl.style.padding = '16px 0';
      itemEl.style.borderBottom = '1px solid #eee';

      const colorDot = item.colorHex ? `<span style="display:inline-block; width:10px; height:10px; border-radius:50%; background:${item.colorHex}; margin-right:4px;"></span>` : '';

      itemEl.innerHTML = `
        <div style="display:flex; gap:16px; align-items:center;">
          <img src="${item.image || 'assets/images/product-tshirt.jpg'}" alt="${item.title}" style="width:80px; height:80px; object-fit:cover; border-radius:8px; background:#f4f4f4;">
          <div>
            <h4 style="margin:0 0 4px; font-size:15px; font-weight:700;"><a href="product.html?id=${item.id}">${item.title}</a></h4>
            <p style="margin:0 0 4px; font-size:12px; color:#777; display:flex; align-items:center;">
              Size: <strong style="margin-left:3px; margin-right:8px; color:#000;">${item.size || 'M'}</strong> | 
              Color: ${colorDot} <strong style="margin-left:3px; color:#000;">${item.colorName || item.color || 'Default'}</strong>
            </p>
            <p style="margin:0; font-weight:700; font-size:16px;">$${itemPrice}</p>
          </div>
        </div>
        <div style="display:flex; align-items:center; gap:16px;">
          <div style="display:flex; align-items:center; gap:10px; background:#f0f0f0; padding:6px 14px; border-radius:20px;">
            <button class="qty-minus" data-index="${index}" type="button" style="border:none; background:none; cursor:pointer; font-size:18px; line-height:1; font-weight:bold;">−</button>
            <span style="font-weight:600; min-width:14px; text-align:center;">${itemQty}</span>
            <button class="qty-plus" data-index="${index}" type="button" style="border:none; background:none; cursor:pointer; font-size:18px; line-height:1; font-weight:bold;">+</button>
          </div>
          <button class="remove-item" data-index="${index}" type="button" style="border:none; background:none; color:#f33; cursor:pointer; font-size:18px; padding:4px;" title="Удалить"><i class="fa-solid fa-trash-can"></i></button>
        </div>
      `;
      cartContainer.appendChild(itemEl);
    });

    const discount = subtotal * appliedPromoDiscount;
    const deliveryFee = subtotal > 200 || subtotal === 0 ? 0 : 15;
    const total = Math.max(0, subtotal - discount + deliveryFee);

    if (subtotalEl) subtotalEl.textContent = `$${Math.round(subtotal)}`;
    if (discountEl) discountEl.textContent = `-$${Math.round(discount)}`;
    if (totalEl) totalEl.textContent = `$${Math.round(total)}`;

    attachEvents();
  }

  function attachEvents() {
    document.querySelectorAll('.qty-plus').forEach(btn => {
      btn.onclick = (e) => {
        const index = parseInt(e.currentTarget.dataset.index, 10);
        if (cart[index]) {
          cart[index].quantity = (cart[index].quantity || 1) + 1;
          saveAndRender();
        }
      };
    });

    document.querySelectorAll('.qty-minus').forEach(btn => {
      btn.onclick = (e) => {
        const index = parseInt(e.currentTarget.dataset.index, 10);
        if (cart[index]) {
          if (cart[index].quantity > 1) {
            cart[index].quantity--;
          } else {
            cart.splice(index, 1);
          }
          saveAndRender();
        }
      };
    });

    document.querySelectorAll('.remove-item').forEach(btn => {
      btn.onclick = (e) => {
        const index = parseInt(e.currentTarget.dataset.index, 10);
        cart.splice(index, 1);
        saveAndRender();
      };
    });
  }

  function saveAndRender() {
    localStorage.setItem('cart', JSON.stringify(cart));
    localStorage.setItem('shopco_cart', JSON.stringify(cart));
    if (typeof updateCartCount === 'function') updateCartCount();
    renderCart();
  }

  // Promo Code handling
  const promoBtn = document.querySelector('button.btn:not([style*="width:100%"])');
  const promoInput = document.querySelector('input[placeholder*="promo"]');
  if (promoBtn && promoInput) {
    promoBtn.onclick = (e) => {
      e.preventDefault();
      const code = promoInput.value.trim().toUpperCase();
      if (code === 'SHOP20' || code === 'SAVE30' || code === 'WELCOME') {
        appliedPromoDiscount = code === 'SAVE30' ? 0.30 : 0.20;
        alert(`Промокод ${code} успешно применён!`);
        renderCart();
      } else if (code) {
        alert('Неверный промокод. Попробуйте SHOP20 или SAVE30');
      }
    };
  }

  // Checkout handling (Stage 6: Order persistence)
  const checkoutBtn = document.querySelector('button.btn[style*="width:100%"]');
  if (checkoutBtn) {
    checkoutBtn.onclick = (e) => {
      e.preventDefault();
      if (!cart || cart.length === 0) {
        alert('Ваша корзина пуста!');
        return;
      }

      const orderId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
      const orders = JSON.parse(localStorage.getItem('orders')) || [];
      orders.unshift({
        id: orderId,
        date: new Date().toISOString(),
        items: [...cart],
        total: totalEl ? totalEl.textContent : '$0'
      });
      localStorage.setItem('orders', JSON.stringify(orders));

      // Clear cart
      cart = [];
      saveAndRender();
      alert(`Заказ ${orderId} успешно оформлен! Спасибо за покупку.`);
    };
  }

  renderCart();
});
