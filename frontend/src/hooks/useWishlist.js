import { useDispatch, useSelector } from 'react-redux';
import { setWishlist, wishlistStart, wishlistFailure, addItem, removeItem } from '../store/wishlistSlice';
import * as wishlistApi from '../api/wishlistApi';
import { useAuth } from './useAuth';

export const useWishlist = () => {
  const dispatch = useDispatch();
  const wishlist = useSelector((state) => state.wishlist);
  const { isAuthenticated } = useAuth();

  const fetchWishlist = async () => {
    if (!isAuthenticated) return;
    dispatch(wishlistStart());
    try {
      const data = await wishlistApi.getWishlist();
      dispatch(setWishlist(data.wishlist.products));
    } catch (err) {
      dispatch(wishlistFailure(err.response?.data?.message || 'Failed to fetch wishlist'));
    }
  };

  const add = async (productId) => {
    if (!isAuthenticated) return false;
    try {
      await wishlistApi.addToWishlist(productId);
      dispatch(addItem(productId));
      return true;
    } catch (err) {
      return false;
    }
  };

  const remove = async (productId) => {
    if (!isAuthenticated) return false;
    try {
      await wishlistApi.removeFromWishlist(productId);
      dispatch(removeItem(productId));
      return true;
    } catch (err) {
      return false;
    }
  };

  const toggle = async (productId) => {
    const isFav = wishlist.items.some(
      (item) => (typeof item === 'string' ? item : item._id) === productId
    );
    if (isFav) {
      return await remove(productId);
    } else {
      return await add(productId);
    }
  };

  return {
    ...wishlist,
    fetchWishlist,
    add,
    remove,
    toggle,
  };
};
export default useWishlist;
