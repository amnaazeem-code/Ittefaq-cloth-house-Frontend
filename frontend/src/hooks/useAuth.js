import { useDispatch, useSelector } from 'react-redux';
import { authStart, authSuccess, authFailure, updateUser, logoutUser } from '../store/authSlice';
import * as authApi from '../api/authApi';
import { clearWishlist } from '../store/wishlistSlice';
import { clearCart } from '../store/cartSlice';

export const useAuth = () => {
  const dispatch = useDispatch();
  const auth = useSelector((state) => state.auth);

  const login = async (credentials) => {
    dispatch(authStart());
    try {
      const data = await authApi.login(credentials);
      dispatch(authSuccess({ user: data.user, token: data.token }));
      return data;
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed';
      dispatch(authFailure(msg));
      throw new Error(msg);
    }
  };

  const register = async (userData) => {
    dispatch(authStart());
    try {
      const data = await authApi.register(userData);
      dispatch(authSuccess({ user: data.user, token: data.token }));
      return data;
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed';
      dispatch(authFailure(msg));
      throw new Error(msg);
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (e) {
      // ignore logout errors
    } finally {
      dispatch(logoutUser());
      dispatch(clearWishlist());
      dispatch(clearCart());
    }
  };

  const editProfile = async (profileData) => {
    try {
      const data = await authApi.updateProfile(profileData);
      dispatch(updateUser(data.user));
      return data;
    } catch (err) {
      throw new Error(err.response?.data?.message || 'Update profile failed');
    }
  };

  return {
    ...auth,
    login,
    register,
    logout,
    editProfile,
  };
};
export default useAuth;
