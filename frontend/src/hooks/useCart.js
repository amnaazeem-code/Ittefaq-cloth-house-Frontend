import { useDispatch, useSelector } from 'react-redux';
import { addToCart, updateQuantity, removeFromCart, applyCoupon, removeCoupon, clearCart } from '../store/cartSlice';

export const useCart = () => {
  const dispatch = useDispatch();
  const cart = useSelector((state) => state.cart);

  const add = (item) => dispatch(addToCart(item));
  const updateQty = (product, size, color, qty) => dispatch(updateQuantity({ product, size, color, qty }));
  const remove = (product, size, color) => dispatch(removeFromCart({ product, size, color }));
  const applyPromo = (coupon) => dispatch(applyCoupon(coupon));
  const removePromo = () => dispatch(removeCoupon());
  const reset = () => dispatch(clearCart());

  return {
    ...cart,
    add,
    updateQty,
    remove,
    applyPromo,
    removePromo,
    reset,
  };
};
export default useCart;
