import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [], // Array of product objects or IDs
  loading: false,
  error: null,
};

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    setWishlist(state, action) {
      state.items = action.payload; // expect array of products/product IDs
      state.loading = false;
      state.error = null;
    },
    wishlistStart(state) {
      state.loading = true;
      state.error = null;
    },
    wishlistFailure(state, action) {
      state.loading = false;
      state.error = action.payload;
    },
    addItem(state, action) {
      const exists = state.items.some(item => item === action.payload || item._id === action.payload);
      if (!exists) {
        state.items.push(action.payload);
      }
    },
    removeItem(state, action) {
      state.items = state.items.filter(
        item => (typeof item === 'string' ? item : item._id) !== action.payload
      );
    },
    clearWishlist(state) {
      state.items = [];
      state.error = null;
    }
  }
});

export const { setWishlist, wishlistStart, wishlistFailure, addItem, removeItem, clearWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
