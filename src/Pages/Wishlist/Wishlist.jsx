import React, { useState } from 'react'
import { useWishlist } from '../../Context/WishlistContext'
import './Wishlist.css'
import { Icon } from '@iconify/react/dist/iconify.js';
import { Link } from 'react-router-dom';
import API_LINK from '../../API/API';

function Wishlist() {
  const [loading, setLoading] = useState(false);
  const {
    wishlistItems,
    removeFromWishlist
  } = useWishlist()

const [deletingItems, setDeletingItems] = useState({});

const handleRemoveFromWishlist = async (productId) => {
  setDeletingItems(prev => ({ ...prev, [productId]: true }));
   removeFromWishlist(productId);
  setDeletingItems(prev => ({ ...prev, [productId]: false }));
};

  const [showConfirmClear, setShowConfirmClear] = useState(false);
  const [clearingAll, setClearingAll] = useState(false);

  const handleClearWishlist = async () => {
    setClearingAll(true);
    await clearWishlist();
    setClearingAll(false);
    setShowConfirmClear(false);
  };



 if (loading) {
    return (
      <div className="container my-5 text-center">
        <div className="spinner-border" role="status"></div>
        <p className="mt-2">Loading your wishlist...</p>
      </div>
    );
  }

  return (
    <div className="container mt-5 pt-5">
      <h2 className="text-center mb-4">My Wishlist</h2>
      
      {wishlistItems.length === 0 ? (
        <div className="text-center empty-wishlist py-5">
          <Icon icon="mdi:heart-off-outline" width={64} height={64} className="mb-3 text-muted" />
          <h3>Your wishlist is empty</h3>
          <p className="text-muted">Add items you love to your wishlist. Review them anytime and easily move them to the cart.</p>
          <Link to="/shop" className="btn continue-shooping mt-3">Continue Shopping</Link>
        </div>
      ) : (
        <>
          <div className="text-end mb-3">
            {!showConfirmClear ? (
              <button 
                className="btn btn-outline-danger clear-wishlist-btn btn-sm"
                onClick={() => setShowConfirmClear(true)}
              >
                <Icon icon="mdi:trash-can-outline" className="me-1" /> Clear Wishlist
              </button>
            ) : (
              <div className="alert alert-warning p-2 d-inline-flex align-items-center">
                <span>Are you sure?</span>
                <button 
                  className="btn btn-sm btn-danger clear-all-btn ms-2" 
                  onClick={handleClearWishlist}
                  disabled={clearingAll}
                >
                  {clearingAll ? (
                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                  ) : (
                    <>Yes, clear all</>
                  )}
                </button>
                <button 
                  className="btn btn-sm btn-secondary cancle-clear-all-btn ms-2" 
                  onClick={() => setShowConfirmClear(false)}
                  disabled={clearingAll}
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
          
          <div className="row wishlist-grid">
            {wishlistItems.flatMap(wishlist => wishlist.items || []).map((item) => {

              return (
                <div key={item.id} className=" col-12 col-sm-6 col-md-4 col-lg-3 mb-4">
                  <div className="card wishlist-item h-100 border-0 position-relative overflow-hidden">
                    <div className="position-absolute top-0 end-0 p-2">
                      <button 
                        className="btn btn-sm btn-light rounded-circle"
                        onClick={() => handleRemoveFromWishlist(item.id)}
                        disabled={deletingItems[item.id]}
                      >
                        {deletingItems[item.id] ? (
                          <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                        ) : (
                          <Icon icon="mdi:close" />
                        )}
                      </button>
                    </div>
                    {/* /////////////////////////////////////////////////////////// */}
                    <Link to={`/singlebook/${item.documentId}`} className="text-decoration-none">
                      <div className="rounded-3 position-relative overflow-hidden">
                        <img
                          src={`${API_LINK}${item.image?.url}`}
                          className="card-img-top img-hover-effect"
                          alt={item.name}
                          onError={(e) => {
                            e.target.src = '/images/placeholder.png'; // Fallback image if product image fails to load
                          }}
                        />
                      </div>
                    </Link>
                    
                    <div className="card-body d-flex flex-column">
                      <Link 
                        to={`/singlebook/${item.documentId}`}
                        className="text-decoration-none text-black"
                      >
                        <h5 className="card-title">{item.book_title}</h5>
                      </Link>
                      
                      {/* Rating display */}
                      {item.book_rating && (
                        <div className="product-rating mb-2">
                          <div className="d-flex align-items-center">
                            <div className="rating-stars me-1">
                              {Array(5).fill().map((_, i) => (
                                <Icon 
                                  key={i} 
                                  icon={i < Math.floor(item.book_rating) ? "mdi:star" : "mdi:star-outline"} 
                                  className="text-warning"
                                />
                              ))}
                            </div>
                            <small>({item.book_rating})</small>
                          </div>
                        </div>
                      )}
              
                      


                      <div className="mt-auto">
                        <div className="d-grid gap-2">
                          <div className="d-flex gap-2">
                            <Link 
                              to={`/singlebook/${item.documentId}`}
                              className="  view-details btn flex-grow-1"
                            >
                              View Details
                            </Link>
                          </div>
                          <button 
                            className="btn btn-outline-danger delete-btn"
                            onClick={() => handleRemoveFromWishlist(item.id)}
                            disabled={deletingItems[item.id]}
                          >
                            {deletingItems[item.id] ? (
                              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                            ) : (
                              <Icon icon="mdi:trash-can-outline" className="me-2" />
                            )}
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default Wishlist
