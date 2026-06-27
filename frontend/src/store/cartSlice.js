import { createSlice } from '@reduxjs/toolkit';

const loadCartFromStorage = () => {
  try {
    const serialized = localStorage.getItem('ittefaq_cart');
    if (serialized === null) return undefined;
    return JSON.parse(serialized);
  } catch (err) {
    return undefined;
  }
};

const saveCartToStorage = (state) => {
  try {
    const serialized = JSON.stringify(state);
    localStorage.setItem('ittefaq_cart', serialized);
  } catch (err) {
    // Ignore write errors
  }
};

const calcCartTotals = (state) => {
  let subtotal = 0;
  state.items.forEach(item => {
    subtotal += item.price * item.qty;
  });

  state.subtotal = subtotal;
  state.shippingCost = subtotal > 5000 || subtotal === 0 ? 0 : 250;

  let discount = 0;
  if (state.coupon) {
    if (state.coupon.discountType === 'percentage') {
      discount = (subtotal * state.coupon.discountValue) / 100;
    } else {
      discount = state.coupon.discountValue;
    }
    // Cap coupon discount to order value
    discount = Math.min(discount, subtotal);
  }

  state.discount = Math.round(discount);
  state.totalAmount = Math.max(0, subtotal + state.shippingCost - state.discount);
};

const initialState = loadCartFromStorage() || {
  items: [],
  subtotal: 0,
  shippingCost: 0,
  discount: 0,
  totalAmount: 0,
  coupon: null,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action) {
      const { product, name, image, price, qty, size, color, sku } = action.payload;
      
      // Match by product ID + size + color to avoid duplicate rows
      const existingIndex = state.items.findIndex(
        item => item.product === product && item.size === size && item.color === color
      );

      if (existingIndex > -1) {
        state.items[existingIndex].qty += qty;
      } else {
        state.items.push({ product, name, image, price, qty, size, color, sku });
      }

      calcCartTotals(state);
      saveCartToStorage(state);
    },
    updateQuantity(state, action) {
      const { product, size, color, qty } = action.payload;
      const index = state.items.findIndex(
        item => item.product === product && item.size === size && item.color === color
      );
      if (index > -1 && qty > 0) {
        state.items[index].qty = qty;
      }
      calcCartTotals(state);
      saveCartToStorage(state);
    },
    removeFromCart(state, action) {
      const { product, size, color } = action.payload;
      state.items = state.items.filter(
        item => !(item.product === product && item.size === size && item.color === color)
      );
      calcCartTotals(state);
      saveCartToStorage(state);
    },
    applyCoupon(state, action) {
      state.coupon = action.payload; // { code, discountType, discountValue }
      calcCartTotals(state);
      saveCartToStorage(state);
    },
    removeCoupon(state) {
      state.coupon = null;
      calcCartTotals(state);
      saveCartToStorage(state);
    },
    clearCart(state) {
      state.items = [];
      state.subtotal = 0;
      state.shippingCost = 0;
      state.discount = 0;
      state.totalAmount = 0;
      state.coupon = null;
      saveCartToStorage(state);
    }
  }
});

export const { addToCart, updateQuantity, removeFromCart, applyCoupon, removeCoupon, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
