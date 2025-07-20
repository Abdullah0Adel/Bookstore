// import { create } from 'zustand';
// import { persist, createJSONStorage } from 'zustand/middleware';

// // Helper function to get user data from localStorage
// const getUserData = () => {
//   try {
//     const user = localStorage.getItem('user');
//     if (!user) return null;
//     return JSON.parse(user);
//   } catch (error) {
//     console.error('Failed to parse user from localStorage', error);
//     return null;
//   }
// };

// // API helper function
// const apiCall = async (url, options = {}) => {
//   try {
//     const response = await fetch(url, {
//       headers: {
//         'Content-Type': 'application/json',
//         ...options.headers
//       },
//       ...options
//     });
    
//     if (!response.ok) {
//       throw new Error(`HTTP error! status: ${response.status}`);
//     }
    
//     return await response.json();
//   } catch (error) {
//     console.error('API call failed:', error);
//     throw error;
//   }
// };













// const useCartStore = create(
//   persist(
//     (set, get) => ({
//       items: [],
//       isLoading: false,
//       error: null,
//       user: null,
//       cartId: null,

//       // Set user data
//       setUser: (user) => set({ user }),

//       // Initialize cart for a user
//       initializeCart: async () => {
//         try {
//           set({ isLoading: true, error: null });

//           const userData = getUserData();
//           if (!userData) {
//             set({ isLoading: false, error: 'User not authenticated' });
//             return;
//           }

//           const userId = userData.id;
//           const domain = 'http://localhost:1337/';

//           // Check if user already has a cart
//           const cartResponse = await apiCall(
//             `${domain}api/carts?filters[users_permissions_user][id][$eq]=${userId}&populate=*`
//           );

//           let cart;
//           if (cartResponse.data.length > 0) {
//             // User has existing cart
//             cart = cartResponse.data[0];
//           } else {
//             // Create new cart for user
//             const newCartResponse = await apiCall(`${domain}api/carts`, {
//               method: 'POST',
//               body: JSON.stringify({
//                 data: {
//                   users_permissions_user: userId,
//                   items: []
//                 }
//               })
//             });
//             cart = newCartResponse.data;
//           }

//           set({ 
//             cartId: cart.id,
//             items: cart.attributes?.items || [],
//             user: userData,
//             isLoading: false 
//           });

//         } catch (error) {
//           console.error('Error initializing cart:', error);
//           set({ error: 'Failed to initialize cart', isLoading: false });
//         }
//       },

//       // Add item to cart
//       addToCart: async (book, quantity = 1) => {
//         try {
//           set({ isLoading: true, error: null });

//           const { items, cartId, user } = get();
          
//           if (!user) {
//             set({ error: 'Please login to add items to cart', isLoading: false });
//             return false;
//           }

//           // Check if item already exists in cart
//           const existingItemIndex = items.findIndex(item => item.id === book.id);
//           let updatedItems;

//           if (existingItemIndex >= 0) {
//             // Item exists, update quantity
//             updatedItems = [...items];
//             const newQuantity = updatedItems[existingItemIndex].quantity + quantity;

//             // Check stock limit
//             if (newQuantity > book.maxStok) {
//               set({ 
//                 error: `Cannot add more items. Maximum stock limit (${book.maxStok}) reached.`,
//                 isLoading: false 
//               });
//               return false;
//             }

//             updatedItems[existingItemIndex].quantity = newQuantity;
//           } else {
//             // New item, check stock limit
//             if (quantity > book.maxStok) {
//               set({ 
//                 error: `Cannot add ${quantity} items. Maximum stock limit is ${book.maxStok}.`,
//                 isLoading: false 
//               });
//               return false;
//             }

//             // Create cart item with all necessary fields
//             const cartItem = {
//               id: book.id,
//               book_title: book.book_title,
//               author: book.author,
//               publication_date: book.publication_date,
//               ASIN: book.ASIN,
//               language: book.language,
//               publish: book.publish,
//               pages: book.pages,
//               book_format: book.book_format,
//               book_price: book.book_price,
//               book_rating: book.book_rating,
//               desc: book.desc,
//               hasDiscount: book.hasDiscount || false,
//               discount_value: book.discount_value || 0,
//               image: book.image,
//               category: book.category,
//               bestSelling: book.bestSelling || false,
//               maxStok: book.maxStok,
//               quantity: quantity,
//               addedAt: new Date().toISOString()
//             };

//             updatedItems = [...items, cartItem];
//           }

//           // Update cart in backend
//           if (cartId) {
//             const domain = 'http://localhost:1337/';
//             await apiCall(`${domain}api/carts/${cartId}`, {
//               method: 'PUT',
//               body: JSON.stringify({
//                 data: {
//                   items: updatedItems
//                 }
//               })
//             });
//           }

//           set({ items: updatedItems, isLoading: false });
//           return true;

//         } catch (error) {
//           console.error('Error adding to cart:', error);
//           set({ error: 'Failed to add item to cart', isLoading: false });
//           return false;
//         }
//       },

//       // Update item quantity
//       updateQuantity: async (bookId, newQuantity) => {
//         try {
//           set({ isLoading: true, error: null });

//           const { items, cartId } = get();

//           if (newQuantity <= 0) {
//             return get().removeFromCart(bookId);
//           }

//           const updatedItems = items.map(item => {
//             if (item.id === bookId) {
//               if (newQuantity > item.maxStok) {
//                 set({ 
//                   error: `Cannot set quantity to ${newQuantity}. Maximum stock limit is ${item.maxStok}.`,
//                   isLoading: false 
//                 });
//                 return item;
//               }
//               return { ...item, quantity: newQuantity };
//             }
//             return item;
//           });

//           // Update cart in backend
//           if (cartId) {
//             const domain = 'http://localhost:1337/';
//             await apiCall(`${domain}api/carts/${cartId}`, {
//               method: 'PUT',
//               body: JSON.stringify({
//                 data: {
//                   items: updatedItems
//                 }
//               })
//             });
//           }

//           set({ items: updatedItems, isLoading: false });
//           return true;

//         } catch (error) {
//           console.error('Error updating quantity:', error);
//           set({ error: 'Failed to update quantity', isLoading: false });
//           return false;
//         }
//       },

//       // Remove item from cart
//       removeFromCart: async (bookId) => {
//         try {
//           set({ isLoading: true, error: null });

//           const { items, cartId } = get();
//           const updatedItems = items.filter(item => item.id !== bookId);

//           // Update cart in backend
//           if (cartId) {
//             const domain = 'http://localhost:1337/';
//             await apiCall(`${domain}api/carts/${cartId}`, {
//               method: 'PUT',
//               body: JSON.stringify({
//                 data: {
//                   items: updatedItems
//                 }
//               })
//             });
//           }

//           set({ items: updatedItems, isLoading: false });
//           return true;

//         } catch (error) {
//           console.error('Error removing from cart:', error);
//           set({ error: 'Failed to remove item from cart', isLoading: false });
//           return false;
//         }
//       },

//       // Clear entire cart
//       clearCart: async () => {
//         try {
//           set({ isLoading: true, error: null });

//           const { cartId } = get();

//           // Update cart in backend
//           if (cartId) {
//             const domain = 'http://localhost:1337/';
//             await apiCall(`${domain}api/carts/${cartId}`, {
//               method: 'PUT',
//               body: JSON.stringify({
//                 data: {
//                   items: []
//                 }
//               })
//             });
//           }

//           set({ items: [], isLoading: false });

//         } catch (error) {
//           console.error('Error clearing cart:', error);
//           set({ error: 'Failed to clear cart', isLoading: false });
//         }
//       },

//       // Get cart summary with totals
//       getCartSummary: () => {
//         const { items } = get();

//         const subtotal = items.reduce((sum, item) => {
//           const price = item.hasDiscount 
//             ? item.book_price - (item.book_price * (item.discount_value / 100))
//             : item.book_price;
//           return sum + (price * item.quantity);
//         }, 0);

//         const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
//         const totalSavings = items.reduce((sum, item) => {
//           if (item.hasDiscount) {
//             const savings = item.book_price * (item.discount_value / 100) * item.quantity;
//             return sum + savings;
//           }
//           return sum;
//         }, 0);

//         return {
//           subtotal: parseFloat(subtotal.toFixed(2)),
//           totalItems,
//           itemCount: items.length,
//           totalSavings: parseFloat(totalSavings.toFixed(2))
//         };
//       },

//       // Clear error message
//       clearError: () => set({ error: null }),

//       // Get item by ID
//       getItemById: (bookId) => {
//         const { items } = get();
//         return items.find(item => item.id === bookId);
//       },

//       // Check if item is in cart
//       isInCart: (bookId) => {
//         const { items } = get();
//         return items.some(item => item.id === bookId);
//       },

//       // Get quantity of specific item
//       getItemQuantity: (bookId) => {
//         const { items } = get();
//         const item = items.find(item => item.id === bookId);
//         return item ? item.quantity : 0;
//       },

//       // Get total price for specific item (with discount applied)
//       getItemTotalPrice: (bookId) => {
//         const { items } = get();
//         const item = items.find(item => item.id === bookId);
//         if (!item) return 0;

//         const price = item.hasDiscount 
//           ? item.book_price - (item.book_price * (item.discount_value / 100))
//           : item.book_price;
        
//         return parseFloat((price * item.quantity).toFixed(2));
//       },

//       // Sync cart with backend (useful for when user logs in)
//       syncCart: async () => {
//         try {
//           set({ isLoading: true, error: null });
          
//           const userData = getUserData();
//           if (!userData) {
//             set({ isLoading: false });
//             return;
//           }

//           await get().initializeCart();
          
//         } catch (error) {
//           console.error('Error syncing cart:', error);
//           set({ error: 'Failed to sync cart', isLoading: false });
//         }
//       }
//     }),
//     {
//       name: 'cart-storage',
//       storage: createJSONStorage(() => localStorage),
//       partialize: (state) => ({ 
//         items: state.items,
//         cartId: state.cartId,
//         user: state.user 
//       })
//     }
//   )
// );

// export default useCartStore;