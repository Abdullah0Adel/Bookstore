import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import API_LINK from '../../API/API';
import { Icon } from '@iconify/react/dist/iconify.js';
import './CategoryBooks.css';
import { useCart } from '../../Context/CartContext';
import { useWishlist } from '../../Context/WishlistContext';

function CategoryBooks() {
  const { id } = useParams();
  const [categoryBooks, setCategoryBooks] = useState([]);
  const [cat, setCat] = useState({});
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const { addToCart, } = useCart();
  const {isInWishlist, addToWishlist, removeFromWishlist} = useWishlist();



  useEffect(() => {
    const fetchCategoryBooks = async () => {
      try {
        const res = await axios.get(`${API_LINK}/api/categories/${id}`, {
          params: {
            populate: 'books.image',
            //لو عايز اجيب صورة داتا كتاب جوا مصفوفة الكاتيجوري بحدد اسمها مبكتبش)(*)
            //عشان بيبقا معمولهم relation في الداتابيز
          },
        });

        setCat(res.data.data); 
        setCategoryBooks(res.data.data.books || []); // الكتب جواها دايركت
      } catch (error) {
        console.error('Error fetching category books:', error);
      }
    };
    if (id) {
      fetchCategoryBooks();
    }
  }, [id]);
  
  const handleAddToWishlist = async (book) => {
    setWishlistLoading(true);
    
    try {      
      if (isInWishlist(book.id)) {
        await removeFromWishlist(book.id);
      } else {
        await addToWishlist(book)
      }
    } catch (error) {
      console.error("error", error);
    }finally{
      setWishlistLoading(false)
    }
  
  };




  return (
    <div className="category-books-page">
      <div className="container my-5 pt-5">
        <div className="category-header">
          <h2 className="category-title mb-4">Category: {cat.category_name}</h2>
        </div>
        
        <div className="row">
          {categoryBooks.length === 0 ? (
            <div className="no-books-message">
              <h1>No Books Found in this Category</h1>
            </div>
          ) : (
            categoryBooks.map((book) => {
              const imgUrl = book.image?.url || '';
              return (
                <div key={book.id} className="col-lg-6 mb-4">
                  <div className="cat-book-card h-100">
                    <div className="book-image">
                      <Link to={`/singlebook/${book.documentId}`}>
                      <img
                        src={`${API_LINK}${imgUrl}`}
                        alt={book.book_title}
                        className="book-image"
                      />
                      </Link>
                    </div>
                    <div className="book-details">
                      <Link to={`/singlebook/${book.documentId}`} className=" text-decoration-none">
                      <h5 className="book-title">{book.book_title}</h5>
                      </Link>
                      <p className="book-author">by {book.author}</p>
                      <p className="book-price">${book.book_price}</p>
                      <div className="book-rating">
                        {[...Array(5)].map((_, i) => (
                          <Icon
                            key={i}
                            icon={i < Math.floor(book.book_rating || 0) ? "mdi:star" : "mdi:star-outline"}
                            className="star-icon"
                          />
                        ))}
                      </div>
                      <div className="book-actions">
                        <button
                        onClick={() => addToCart({...book, quantity: 1})}
                         className="btn-add-cart"
                         >
                          Add to Cart</button>
                        <button
                        onClick={() => handleAddToWishlist(book)}
                        disabled={wishlistLoading}
                        className="btn-wishlist"
                         >
                  {wishlistLoading ? (
                        <span className="spinner-border spinner-border-sm"></span>
                      ) :
                    isInWishlist(book.id) ? (
                          <Icon icon="line-md:heart-filled" width="24" height="24" style={{ color: '#e91e63' }} />
                      ) : (
                          <Icon icon="line-md:heart" width="24" height="24" />
                      )
                  }                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default CategoryBooks;