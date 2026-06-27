import { createSlice } from '@reduxjs/toolkit';

const token = localStorage.getItem('ittefaq_token') || null;
const user = localStorage.getItem('ittefaq_user') 
  ? JSON.parse(localStorage.getItem('ittefaq_user')) 
  : null;

const initialState = {
  user,
  token,
  loading: false,
  error: null,
  isAuthenticated: !!token,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    authStart(state) {
      state.loading = true;
      state.error = null;
    },
    authSuccess(state, action) {
      const { user, token } = action.payload;
      state.loading = false;
      state.user = user;
      state.token = token;
      state.isAuthenticated = true;
      state.error = null;

      localStorage.setItem('ittefaq_token', token);
      localStorage.setItem('ittefaq_user', JSON.stringify(user));
    },
    authFailure(state, action) {
      state.loading = false;
      state.error = action.payload;
    },
    updateUser(state, action) {
      state.user = action.payload;
      localStorage.setItem('ittefaq_user', JSON.stringify(action.payload));
    },
    logoutUser(state) {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;

      localStorage.removeItem('ittefaq_token');
      localStorage.removeItem('ittefaq_user');
    }
  }
});

export const { authStart, authSuccess, authFailure, updateUser, logoutUser } = authSlice.actions;
export default authSlice.reducer;
