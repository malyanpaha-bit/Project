// State Management for Shop.co
class Store {
  constructor() {
    this.cart = this.loadCart();
    this.user = this.loadUser();
    this.orders = this.loadOrders();
  }

  loadCart() {
    try {
      const data = localStorage.getItem('cart');
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  }

  saveCart() {
    try {
      localStorage.setItem('cart', JSON.stringify(this.cart));
      localStorage.setItem('shopco_cart', JSON.stringify(this.cart));
    } catch (e) {}
  }

  loadUser() {
    try {
      const data = localStorage.getItem('shopco_user');
      return data ? JSON.parse(data) : null;
    } catch (e) {
      return null;
    }
  }

  loadOrders() {
    try {
      const data = localStorage.getItem('orders');
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  }

  addToCart(product, quantity = 1, size = 'Medium', color = null) {
    const colorName = color ? (color.name || color) : 'Default';
    const existing = this.cart.find(i => i.id === product.id && i.size === size && (i.colorName === colorName || i.color === colorName));
    if (existing) {
      existing.quantity += quantity;
    } else {
      this.cart.push({
        id: product.id,
        title: product.title,
        price: product.price,
        quantity,
        size,
        color: colorName,
        colorName,
        colorHex: color ? color.hex : '#222',
        image: (product.colors && product.colors[0]?.image) || product.image || 'assets/images/product-tshirt.jpg'
      });
    }
    this.saveCart();
  }
}

export const store = new Store();
