import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import API_LINK from '../API/API';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const [loading, setLoading] = useState(true);

  const shippingCost = 50;
  const FREE_SHIPPING_THRESHOLD = 1000;
  const hasFreeShipping = totalPrice >= FREE_SHIPPING_THRESHOLD;

  // ✅ Get user ID from localStorage
  const getUserId = () => {
    const user = localStorage.getItem('user');
    if (!user) return null;

    try {
      const parsedUser = JSON.parse(user);
      return parsedUser.id;
    } catch (error) {
      console.error('Failed to parse user from localStorage', error);
      return null;
    }
  };

  // ✅ Get authentication token
  const getAuthToken = () => {
    return localStorage.getItem('token');
  };


  // useEffect(() => {
  //   const total = cartItems.reduce(
  //     (sum ,item) => sum + item.items.book_price * item.items.quantity,
  //     0
  //   );
  //   console.log(`${cartItems.book_title}'s total price ` ,total)
  //   setTotalPrice(total);
  // }, [cartItems]);


  // ✅ Load cart data from Strapi backend
  const loadCart = async () => {
    setLoading(true);

    const userId = getUserId();
    const token = getAuthToken();

    if (!userId) {
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get(`http://localhost:1337/api/carts`, {
        headers: {
          Authorization: token ? `Bearer ${token}` : undefined,
        },
        params: {
          filters: {
            users_permissions_user: userId,
          },
          populate: '*',
        },
      });

      if (response.data && response.data.data) {
        // const cartData = response.data.data.map((item) => {
        //   const attributes = item || item;
        //   return {
        //     cartItemId: item.documentId,
        //     id: item.id,
        //     items: [],
        //   users_permissions_user: attributes.users_permissions_user, // ✅ هنا بقى مربوط صح
        //   };

        // });

        setCartItems(response.data.data);
        console.log(response.data.data);
// const cartIds = cartData.map(item => item.id);
// localStorage.setItem("cartIds", JSON.stringify(cartIds));

      }

      setLoading(false);

    } catch (error) {
      console.error('Error loading cart from Strapi:', error);
      setLoading(false);
    }
  };

  // ✅ Load cart when component mounts
  useEffect(() => {
    loadCart();
  }, []);





  // ✅ Calculate total price whenever cart items change
// Import and setup remains the same

// useEffect(() => {
//   const total = cartItems.reduce((sum, item) => {
//     const price = item.book_price || 0;
//     const qty = item.quantity || 0;
//     return sum + price * qty;
//   }, 0);
//   setTotalPrice(total);
// }, [cartItems]);

// console.log(`Total price of cart items: ${totalPrice}`);
// console.log(`Cart items: `, cartItems);



const addToCart = async (newItem) => {
  try {
    const userId = getUserId();
    if (!userId) {
      toast.error('Please log in to add items to cart');
      return;
    }

    const token = getAuthToken();
    if (!token) {
      toast.error('Authentication token not found');
      return;
    }

    const headers = { Authorization: `Bearer ${token}` };

    // Step 1: Check if user already has a cart
    const cartRes = await axios.get(`http://localhost:1337/api/carts`, {
      headers,
      params: {
        filters: {
          users_permissions_user: { id: { $eq: userId } }
        },
        populate: '*'
      }
    });

    const existingCart = cartRes.data.data[0];


    if (existingCart) {
      const cartId = existingCart.documentId;
      const currentItems = existingCart.items || [];

      console.log(existingCart);
      // Step 2: Check if item already in cart
      const itemIndex = currentItems.findIndex(item => item.id === newItem.id);

      if (itemIndex >= 0) {
        const currentQuantity = currentItems[itemIndex].quantity || 0;
        const maxStok = newItem.maxStok || 100;
        const newQuantity = currentQuantity + (newItem.quantity || 1);

        if (newQuantity > maxStok) {
          toast.error(`Cannot add more than ${maxStok} units.`);
          return;
        }

        currentItems[itemIndex].quantity = newQuantity;
        currentItems[itemIndex].total_price = newItem.book_price * newQuantity;
      } else {
        currentItems.push({
          ...newItem,
          totalPrice: newItem.book_price * (newItem.quantity || 1),
        });
      }

      await axios.put(`http://localhost:1337/api/carts/${cartId}`, {
        data: { items: currentItems }
      }, { headers });

      await loadCart();
      toast.success(`${newItem.book_title} updated in your cart.`);
    } else {
      // No cart exists for user, create one with new item
      const payload = {
        data: {
          users_permissions_user: userId,
          items: [
            {
              ...newItem,
              quantity: newItem.quantity || 1,
            }
          ]
        }
      };

      await axios.post(`http://localhost:1337/api/carts`, payload, { headers });
      await loadCart();
      toast.success(`Added ${newItem.book_title} to a new cart.`);
    }
  } catch (error) {
    console.error('Error adding to cart:', error.response?.data || error);
    toast.error('Failed to add item to cart');
  }
};

//////////////////////////////////////////////////////////////////////////////////////////

const updateCartItem = async (itemId, updates) => {
  const token = getAuthToken();
  if (!token) return toast.error("Auth token not found");

  const cart = cartItems[0]; // نفترض عندك عربة واحدة
  if (!cart) return toast.error("No cart found");

  const updatedItems = cart.items.map(item =>
    item.id === itemId ? { ...item, ...updates } : item
  );

  await axios.put(
    `http://localhost:1337/api/carts/${cart.documentId}`,
    {
      data: { items: updatedItems }
    },
    {
      headers: { Authorization: `Bearer ${token}` }
    }
  );

  await loadCart();
  toast.success("Cart item updated");
};


//   // ✅ Update Cart Item
// const updateCartItem = async (cartItemId, updates) => {
//   try {
//     if (!cartItemId) {
//       console.error('Missing cart item ID for update');
//       toast.error('Failed to update cart: item ID not found');
//       return;
//     }

//     const token = getAuthToken();
//     if (!token) {
//       toast.error('Authentication token not found');
//       return;
//     }

//     // Update in Strapi
//     const response = await axios.put(
//       `http://localhost:1337/api/carts/${cartItemId}`,
//       {
//         data: updates
//       },
//       {
//         headers: {
//           Authorization: `Bearer ${token}`
//         }
//       }
//     );

//     if (response.data) {
//       // ✅ Update the state with the new data
//       const updatedCart = cartItems.map(item =>
//         item.cartItemId === cartItemId ? { ...item, ...updates } : item
//       );

//       setCartItems(updatedCart);
//       toast.success('Cart updated successfully!');
//     }
//   } catch (error) {
//     console.error('Error updating cart item:', error);
//     toast.error('Failed to update cart item');
//   }
// };



// ✅ Fixed removeFromCart function in CartContext.jsx
const removeFromCart = async (itemId) => {
  try {
    const token = getAuthToken();
    if (!token) {
      toast.error("Authentication token not found");
      return;
    }

    const cart = cartItems[0]; // Assuming you have one cart
    if (!cart) {
      toast.error("No cart found");
      return;
    }

    // Remove the item from the items array
    const updatedItems = cart.items.filter(item => item.id !== itemId);

    // Update the cart in Strapi with the new items array
    await axios.put(
      `http://localhost:1337/api/carts/${cart.documentId}`,
      {
        data: { items: updatedItems }
      },
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    // Reload cart data to reflect changes
    await loadCart();
    toast.success('Item removed from cart');
  } catch (error) {
    console.error('Error removing from cart:', error);
    toast.error('Failed to remove item from cart');
  }
};

//   // ✅ Clear entire cart
  const clearCart = async () => {
    try {
          const token = getAuthToken();
    if (!token) {
      toast.error("Authentication token not found");
      return;
    }

    const cart = cartItems[0]; // Assuming you have one cart
    if (!cart) {
      toast.error("No cart found");
      return;
    }
    await axios.put(`${API_LINK}/api/carts/${cart.documentId}`,
      {
        data: {items: []}
      },
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    )
          await loadCart();

    } catch (error) {
      console.error('Error clearing cart:', error);
    }
  };

  return (
<CartContext.Provider
  value={{
    cartItems,
    setCartItems,
    addToCart,
    updateCartItem, // This is here
    removeFromCart,
    clearCart,
    // shippingCost,
    // hasFreeShipping,
    loading,
  }}
>
  {children}
</CartContext.Provider>  );
};
