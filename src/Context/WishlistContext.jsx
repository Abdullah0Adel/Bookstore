import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import API_LINK from '../API/API';

const WishlistContext = createContext();

export const useWishlist = () => useContext(WishlistContext);

export const WishlistProvider = ({children}) => {

    const [wishlistItems, setWishlistItems] = useState([]);
    const [loading, setLoading] = useState(true);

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



const loadWishlist = async () => {
    setLoading(true);
    const userId = getUserId();
    const token = getAuthToken();

    if (!userId) {
        setLoading(false);
        return
    };

    try {

        const response = await axios.get(`${API_LINK}/api/wishlists`,{
            headers: {
                Authorization: token ? `Bearer ${token}` : undefined
            },
            params: {
                filters: {
                    users_permissions_user: userId,
                },
                populate: "*",
            }
        }
        )
        if (response.data && response.data.data){
            setWishlistItems(response.data.data);
            console.log("Wishlist Items",response.data.data);
        }
        setLoading(false);
        
    } catch (error) {
        
    }
}

useEffect(() => {
    loadWishlist();
}, [])
console.log("Wishlist Items from wishlistItems",wishlistItems);



// Add to Wishlist 

const addToWishlist = async (newItem) => {
    try {
        const token = getAuthToken();
        if (!token) return toast.error("Auth token not found");

        const userId = getUserId();
        if (!userId) return toast.error("You have to Login");


        const headers =  { Authorization: `Bearer ${token}` };

        const wishRes = await axios.get(`${API_LINK}/api/wishlists`,{
            headers,
            params: {
                filters: {
                    users_permissions_user: userId,
                },
                populate: "*",
            }
        });

        const existingWishlist = wishRes.data.data[0];
        console.log( existingWishlist);

        if (existingWishlist){
            const wishlistId = existingWishlist.documentId;
            const currentItems = existingWishlist.items || [];
            
            const itemIndex = currentItems.find((item) => item.id === newItem.id);

            if (itemIndex){
                toast.error("This Item already Exist");
                console.log("This Item already Exist");
                return 
            } else {
                currentItems.push({
                    ...newItem,
                })
            }
            await axios.put(`${API_LINK}/api/wishlists/${wishlistId}`,{
                data: {
                    items: currentItems,
                },
            },  {headers})
            
        }else{
            const payLoad = {
                data: {
                users_permissions_user: userId,
                items: [
                  {
                    ...newItem,
                  }
                ]
            }
            };

            await axios.post(`${API_LINK}/api/wishlists`, payLoad, {headers});
            toast.success(`Added ${newItem.book_title} successfuly`);
        }
        await loadWishlist();
    } catch (error) {
            console.error('Error adding to Wishlist:', error.response?.data || error);
            toast.error('Failed to add item to Wishlist');
    }


}

const removeFromWishlist = async (productId) => {
    try {
    const userId = getUserId();
    const token = getAuthToken();

    
    const headers = { Authorization: `Bearer ${token}` };
    
    const wishRes = await axios.get(`${API_LINK}/api/wishlists`,{
        headers,
      params: {
        filters: {
          users_permissions_user: userId,
        },
        populate: "*",
      },    
    });
    const existingWishlist = wishRes.data.data[0];


  if (!existingWishlist) return;


    const wishlistId = existingWishlist.documentId;

    const currentItems = existingWishlist.items || [];

    const updatedItems = currentItems.filter(item => item.id !== productId)


        await axios.put(`${API_LINK}/api/wishlists/${wishlistId}`,{
            data: {
                items: updatedItems,
            },
            },  {headers});

            
            setWishlistItems(prevItems =>
      prevItems.map(wishlist =>
        wishlist.documentId === wishlistId
          ? { ...wishlist, items: updatedItems }
          : wishlist
      )
    );

    



    // if (updatedItems.length === currentItems.length){
    //     toast.error("This item is not in your Wishlist");
    // };





    } catch (error) {
        console.error("Error removing from wishlist:", error.response?.data || error);
        toast.error("Failed to remove item from wishlist");
    }

}

const isInWishlist = (productId) => {
  const allItems = wishlistItems.flatMap(wishlist => wishlist.items || []);
  return allItems.some(item => item.id === productId || item.product_id === productId);
};


    return (
        <WishlistContext.Provider
        value={{
            wishlistItems,
            addToWishlist,
            removeFromWishlist,
            isInWishlist,
        }}
        >
            {children}
        </WishlistContext.Provider>
    );
}