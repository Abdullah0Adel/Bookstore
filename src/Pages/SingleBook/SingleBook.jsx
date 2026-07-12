import React, { useState, useEffect } from 'react';
import './SingleBook.css';
import axios from 'axios';
import { Link, useParams } from 'react-router-dom';
import { useCart } from '../../Context/CartContext';
import toast from 'react-hot-toast';
import API_LINK from '../../API/API';
import { useWishlist } from '../../Context/WishlistContext';
import { Icon } from '@iconify/react/dist/iconify.js';
// import { m } from 'framer-motion';
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import { useReviews } from '../../Context/ReviewContext';

// Star rating component
const StarRating = ({ rating, reviews, showText = true }) => {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 !== 0;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
  

  return (
    <div className="d-flex align-items-center gap-1">
      <div className="d-flex">
        {[...Array(fullStars)].map((_, i) => (
          <span key={i} className="text-warning">★</span>
        ))}
        {hasHalfStar && <span className="text-warning">☆</span>}
        {[...Array(emptyStars)].map((_, i) => (
          <span key={i} className="text-muted">☆</span>
        ))}
      </div>
      {showText && reviews && <span className="text-primary ms-2">({reviews} Reviews)</span>}
      <span className="ms-2 text-muted">{rating}</span>
    </div>
  );
};

// Interactive Star Rating Component for Review Form
const InteractiveStarRating = ({ rating, onRatingChange }) => {
  const [hoveredRating, setHoveredRating] = useState(0);

  return (
    <div className="d-flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          className="btn p-0 border-0 bg-transparent"
          style={{ fontSize: '24px' }}
          onMouseEnter={() => setHoveredRating(star)}
          onMouseLeave={() => setHoveredRating(0)}
          onClick={() => onRatingChange(star)}
        >
          <span 
            className={
              star <= (hoveredRating || rating) 
                ? 'text-warning' 
                : 'text-muted'
            }
          >
            ★
          </span>
        </button>
      ))}
    </div>
  );
};

// Review Form Component
// Review Form Component
const ReviewForm = ({ bookId, onReviewAdded }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { addReview } = useReviews();

  const getUserData = () => {
    try {
      // دور على التوكن في كل الأسماء المحتملة
      const token =
        localStorage.getItem('token') ||
        localStorage.getItem('authToken') ||
        localStorage.getItem('jwt') ||
        localStorage.getItem('accessToken');

      // دور على بيانات اليوزر في كل الأسماء المحتملة
      const userDataRaw =
        localStorage.getItem('user') ||
        localStorage.getItem('userData') ||
        localStorage.getItem('currentUser');

      const user = userDataRaw ? JSON.parse(userDataRaw) : null;

      // Debug logs - شيلهم بعد ما تتأكد المشكلة اتحلت
      console.log('🔍 Token found:', token ? `${token.substring(0, 20)}...` : 'NULL');
      console.log('🔍 User found:', user);

      return { user, token };
    } catch (error) {
      console.error('Error getting user data:', error);
      return { user: null, token: null };
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }

    if (!comment.trim()) {
      toast.error('Please write a comment');
      return;
    }

    const { user, token } = getUserData();

    if (!user || !token) {
      toast.error('Please login to add a review');
      return;
    }

    try {
      setSubmitting(true);
      await addReview(bookId, user.id, rating, comment.trim(), token);
      toast.success('Review added successfully!');
      setRating(0);
      setComment('');
      if (onReviewAdded) onReviewAdded();
    } catch (error) {
      // هنا هتشوف رسالة الخطأ الحقيقية من Strapi
      const strapiMessage = error.response?.data?.error?.message;
      console.error('Full error response:', error.response?.data);
      toast.error(strapiMessage || 'Failed to add review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const { user } = getUserData();

  if (!user) {
    return (
      <div className="alert alert-info">
        <p className="mb-0">Please <strong>login</strong> to write a review.</p>
      </div>
    );
  }

  return (
    <div className="card border-0 shadow-sm mb-4">
      <div className="card-header bg-light">
        <h5 className="mb-0">Write a Review</h5>
      </div>
      <div className="card-body">
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label fw-bold">Your Rating</label>
            <div className="d-flex align-items-center gap-2">
              <InteractiveStarRating
                rating={rating}
                onRatingChange={setRating}
              />
              <span className="text-muted">
                {rating > 0 ? `${rating}/5` : 'Click to rate'}
              </span>
            </div>
          </div>

          <div className="mb-3">
            <label htmlFor="reviewComment" className="form-label fw-bold">
              Your Review
            </label>
            <textarea
              id="reviewComment"
              className="form-control"
              rows="4"
              placeholder="Share your thoughts about this book..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              disabled={submitting}
            />
          </div>

          <div className="d-flex justify-content-end">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || rating === 0}
            >
              {submitting ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" />
                  Submitting...
                </>
              ) : (
                'Submit Review'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
// Swiper component for book images
const BookImageSwiper = ({ images, title }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  
  const imageArray = Array.isArray(images) ? images : images ? [images] : [];

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % imageArray.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + imageArray.length) % imageArray.length);
  };

  if (imageArray.length === 0) {
    return <div className="text-center p-4">No images available</div>;
  }

  return (
    <div className="position-relative marg">
      <div className="book-image-container overflow-hidden rounded-3">
        <img
          src={imageArray[currentSlide].url || imageArray[currentSlide]}
          alt={title}
          className="img-fluid w-100 book-main-image h-100"
          style={{ height: '400px', objectFit: 'cover' }}
        />
        {imageArray.length > 1 && (
          <>
            <button
              className="btn btn-light position-absolute start-0 top-50 translate-middle-y ms-2 swiper-btn"
              onClick={prevSlide}
              style={{ zIndex: 10 }}
            >
              ←
            </button>
            <button
              className="btn btn-light position-absolute end-0 top-50 translate-middle-y me-2 swiper-btn"
              onClick={nextSlide}
              style={{ zIndex: 10 }}
            >
              →
            </button>
          </>
        )}
      </div>
      {imageArray.length > 1 && (
        <div className="d-flex justify-content-center mt-3 gap-2">
          {imageArray.map((image, index) => (
            <img
              key={index}
              src={image.url || image}
              alt={`${title} ${index + 1}`}
              className={`thumbnail-image rounded-2 cursor-pointer ${
                index === currentSlide ? 'border border-primary border-3' : ''
              }`}
              style={{ width: '60px', height: '80px', objectFit: 'cover' }}
              onClick={() => setCurrentSlide(index)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Review card component
const ReviewCard = ({ review }) => (
  <div className="d-flex gap-3 mb-4 review-card">
    <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center text-white" style={{ width: '40px', height: '40px', minWidth: '40px' }}>
      {review.users_permissions_user?.username?.charAt(0) || review.name?.charAt(0) || 'U'}
    </div>
    <div className="flex-grow-1">
      <div className="d-flex align-items-center gap-2 mb-1">
        <h6 className="mb-0">{review.users_permissions_user?.username || review.name || 'Anonymous'}</h6>
      </div>
      <div className="d-flex align-items-center gap-2 mb-2">
        <div className="d-flex">
          {[...Array(5)].map((_, i) => (
            <span key={i} className={i < (review.customer_rating || review.rating) ? 'text-warning' : 'text-muted'}>★</span>
          ))}
        </div>
        <span className="fw-bold">{review.title}</span>
      </div>
      <p className="text-muted mb-0">{review.comment || review.review}</p>
    </div>
  </div>
);

// Recommended books component
const RecommendedBooks = ({ categoryId, docId }) => {
  const [books, setBooks] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const { addToCart } = useCart();
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();

  useEffect(() => {
    const fetchRecommended = async () => {
      try {
        const res = await axios.get(`${API_LINK}/api/books`, {
          params: {
            filters: {
              category: categoryId,
            },
            populate: "*",
          },
        });
        if (res.data.data) {
          const filteredBooks = res.data.data.filter(book => book.documentId !== docId);
          setBooks(filteredBooks);
        }       
      } catch (error) {
        console.error("Error fetching recommended books:", error);
      }
    };

    if (categoryId) fetchRecommended();
  }, [categoryId]);

  const handleAddToWishlist = async (book) => {
    setWishlistLoading(true)
    try {
      if (isInWishlist(book.id)){
        await removeFromWishlist(book.id);
      } else {
        await addToWishlist(book);
      }
    } catch (error) {
      console.error("error", error);
    } finally {
      setWishlistLoading(false);
    }
  }

  return (
    <div className="my-8 ">
      <h2 className="text-xl font-bold mb-4">Recommended Books</h2>
      <Swiper
        modules={[Navigation]}
        navigation
        spaceBetween={20}
        breakpoints={{
          320: { slidesPerView: 1 },
          640: { slidesPerView: 2 },
          943: { slidesPerView: 3 },
          1280: { slidesPerView: 4 },
        }}
        className='recommended-books-section'
      >
        {books.map((book) => (
          <SwiperSlide 
          className=' h-100 d-flex justify-content-center align-items-stretch mb-4'
          key={book.id}>
            <div className=" d-flex flex-column justify-content-center align-items-center recommended-book p-4 bg-white shadow rounded">

              <Link to={`/singlebook/${book.documentId}`}  className="w-100 m-4" style={{ aspectRatio: "3/4", overflow: "hidden" }}>
              <img
                src={book.image?.url}  // ← ← ← بدون API_LINK
                alt={book.book_title}
                className="h-100 w-100 object-cover rounded"
              />
              </Link>

              <div className='text-center recommended-book-info'>
              <Link to={`/singlebook/${book.documentId}`} className='text-decoration-none text-dark'>
                <h5 className="mt-2 font-semibold">{book.book_title}</h5>
              </Link>
              <p className="text-gray-600">{book.author}</p>
              <p className="text-blue-600 font-bold">${book.book_price}</p>
              </div>
              
              <div className='d-flex gap-2 mt-3 w-100 justify-content-between align-items-center'>
                <button
                onClick={() => addToCart({...book, quantity: 1})} 
                className='w-75 recommended-add-to-cart-btn d-flex justify-content-center align-items-center gap-2'>
                  <Icon icon="mdi:cart" width="24" height="24" />
                  <span>Add To Cart</span>
                </button>

                <button 
                onClick={() => handleAddToWishlist(book)}
                disabled={wishlistLoading}
                className='recommended-wishlist-btn btn-outline-secondary rounded-circle d-flex justify-content-center align-items-center '>
                  {wishlistLoading ? (
                        <span className="spinner-border spinner-border-sm"></span>
                      ) :
                    isInWishlist(book.id) ? (
                          <Icon icon="line-md:heart-filled" width="24" height="24" style={{ color: '#e91e63' }} />
                      ) : (
                          <Icon icon="line-md:heart" width="24" height="24" />
                      )
                  }
                </button>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

// Main component
const SingleBooks = () => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('details');
  const [quantity, setQuantity] = useState(1);
  const [singleBook, setSingleBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [recommendedBooks, setRecommendedBooks] = useState([]);
  const [reviewData, setReviewData] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const { addToCart } = useCart();
  const { addToWishlist, isInWishlist, removeFromWishlist } = useWishlist();
  const { fetchReviews, reviews } = useReviews();

  useEffect(() => {
    const fetchBook = async () => {
      try {
        setLoading(true);
        const domain = `${API_LINK}/`;
        const endPoint = `api/books/${id}`;
        const url = domain + endPoint;
        
        const response = await axios.get(url, {
          params: {
            populate: {
              image: true,
              category: true,
              reviews: {
                populate: ['users_permissions_user'], 
              },
            },
          },
        });        
        setSingleBook(response.data.data);
        console.log(response.data.data);
        setReviewData(response.data.data.reviews);

        try {
          const recommendedResponse = await axios.get(domain + 'api/books', {
            params: {
              populate: "*",
              'pagination[limit]': 2
            }
          });
          
          setRecommendedBooks(recommendedResponse.data.data || []);
        } catch (err) {
          console.error('Error fetching recommended books:', err);
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching book:', err);
        setError('Failed to load book. Please try again later.');
        setLoading(false);
      }
    };

    if (id) {
      fetchBook();
    }
  }, [id]);

  useEffect(() => {
    if (id) fetchReviews(id);
  }, [id]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animated');
          }
        });
      },
      { threshold: 0.1 }
    );

    const elements = document.querySelectorAll('.animate-on-scroll');
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  const incrementQuantity = () => {
    if (singleBook && singleBook && quantity < singleBook.maxStok) {
      setQuantity(quantity + 1);
    } else if (singleBook && quantity < singleBook.maxStok) {
      setQuantity(quantity + 1);
    }
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const calculateDiscountedPrice = (original, discount) => {
    if (!discount) return original;
    return original - (original * (discount / 100));
  };

  const handleAddToCart = () => {
    const cartItems = {
      ...singleBook,
      quantity: quantity,
    };
    console.log(cartItems);
    addToCart(cartItems);
  };

  const handleAddToWishlist = async () => {
    setWishlistLoading(true)
    try {
      if (isInWishlist(singleBook.id)){
        await removeFromWishlist(singleBook.id);
      } else {
        await addToWishlist(singleBook);
      }
    } catch (error) {
      console.error("error", error);
    } finally {
      setWishlistLoading(false);
    }
  }

  const handleReviewAdded = () => {
    fetchReviews(id);
  };

  if (loading) {
    return (
      <div className="container d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container text-center py-5">
        <div className="alert alert-danger">
          {error}
        </div>
      </div>
    );
  }

  if (!singleBook) {
    return (
      <div className="container text-center py-5">
        <div className="alert alert-warning">
          Book not found
        </div>
      </div>
    );
  }

  // ← ← ← التعديل المهم هنا
  const bookData = singleBook;
  const bookImage = bookData.image?.data?.attributes || bookData.image;
  const imageUrl = bookImage?.url;

  const bookOriginalPrice = bookData.book_price;
  const discountedPrice = bookData.hasDiscount 
    ? calculateDiscountedPrice(bookOriginalPrice, bookData.discount_value)
    : bookOriginalPrice;

  const displayReviews = reviews.length > 0 ? reviews : reviewData;

  return (
    <div className=" px-4 py-5" >
      <div className="singlebook-card  rounded-4 p-0 animate-on-scroll">
        <div className="row g-0">
          {/* Book Images Section */}
          <div className="col-lg-4 col-12 p-4 h-100">
            <BookImageSwiper 
              images={bookImage}  // ← ← ← بدون API_LINK
              title={bookData.book_title} 
              className="singleboo-img"
            />
          </div>

          {/* Book Details Section */}
          <div className="col-lg-8 col-12 p-4">
            <div className="d-flex justify-content-between align-items-start mb-3 flex-column-reverse flex-lg-row gap-4">
              <div className="flex-grow-1">
                <h1 className="h2 mb-2">{bookData.book_title}</h1>
                <div className="d-flex align-items-center gap-3 mb-3 flex-wrap">
                  <StarRating rating={bookData.book_rating} reviews={displayReviews.length || 1210} />
                  {bookData.bestSelling && (
                    <span className="bestseller-badge">
                      #1 Best Seller
                    </span>
                  )}
                </div>
              </div>
              <div className="social-icons d-flex gap-2">
                <button className="btn facebook-btn p-1 d-flex justify-content-center align-items-center">
                  <Icon icon="ic:baseline-facebook" width="24" height="24" />
                </button>
                <button className="btn twitter-btn p-1 d-flex justify-content-center align-items-center">
                  <Icon icon="prime:twitter" width="14" height="14" />
                </button>
                <button className="btn pinterest-btn p-1 d-flex justify-content-center align-items-center">
                  <Icon icon="mdi:pinterest" width="24" height="24" />
                </button>
                <button className="btn whatsapp-btn p-1 d-flex justify-content-center align-items-center">
                  <Icon icon="ic:baseline-whatsapp" width="24" height="24" />
                </button>
                <button className="btn share-btn p-1 d-flex justify-content-center align-items-center">
                  <Icon icon="material-symbols:share" width="24" height="24" />
                </button>
              </div>
            </div>

            <div className="row mb-4">
              <div className="col-md-6">
                <ul className="list-unstyled">
                  <li className="mb-2"><strong>Author:</strong> <span className="text-muted">{bookData.author}</span></li>
                  <li className="mb-2"><strong>Publication Date:</strong> <span className="text-muted">{bookData.publication_date}</span></li>
                  <li className="mb-2"><strong>Language:</strong> <span className="text-muted">{bookData.language}</span></li>
                </ul>
              </div>
              <div className="col-md-6">
                <ul className="list-unstyled">
                  <li className="mb-2"><strong>Pages:</strong> <span className="text-muted">{bookData.pages}</span></li>
                  <li className="mb-2"><strong>ASIN:</strong> <span className="text-muted">{bookData.ASIN}</span></li>
                  <li className="mb-2"><strong>Category:</strong> <span className="text-muted">
                    {bookData.category?.data?.category_name || "Uncategorized"}
                  </span></li>
                </ul>
              </div>
            </div>

            <div className="border rounded-3 p-3 mb-4" style={{ backgroundColor: '#f8f9fa' }}>
              <div className="row align-items-center">
                <div className="col-md-3">
                  <div className="d-flex align-items-baseline gap-2 justify-content-center mb-3 mb-md-0">
                    <span className="h3 text-primary mb-0">${discountedPrice?.toFixed(2)}</span>
                    {bookData.hasDiscount && (
                      <span className="text-muted text-decoration-line-through">${bookOriginalPrice?.toFixed(2)}</span>
                    )}
                  </div>
                </div>
                <div className="col-md-9">
                  <div className="d-flex gap-2 justify-content-center justify-content-md-end">
                    <div className="d-flex align-items-center border rounded-3 bg-white">
                      <button className="quantity-btn"
                        onClick={decrementQuantity}
                        disabled={quantity <= 1}
                      >-</button>
                      <span className="px-3 py-2">{quantity}</span>
                      <button className="quantity-btn"
                        onClick={incrementQuantity}
                      >+</button>
                    </div>
                    <button onClick={handleAddToCart} className="btn btn-primary add-to-cart-btn">
                      Add To Cart
                    </button>
                    <button 
                      onClick={handleAddToWishlist}
                      disabled={wishlistLoading}
                      className="btn btn-outline-secondary rounded-circle" 
                      style={{ width: '48px', height: '48px' }}
                      >
                      {wishlistLoading ? (
                        <span className="spinner-border spinner-border-sm"></span>
                      ) : isInWishlist(bookData.id) ? (
                          <Icon icon="line-md:heart-filled" width="24" height="24" style={{ color: '#e91e63' }} />
                      ) : (
                          <Icon icon="line-md:heart" width="24" height="24" />
                      )
                    }
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs Section */}
        <div className="p-4 pt-0">
          <ul className="nav nav-tabs border-0 mb-4 d-flex flex-column flex-md-row justify-content-center align-items-center" role="tablist">
            <li className="nav-item">
              <button
                className={`nav-link ${activeTab === 'details' ? 'active' : ''}`}
                onClick={() => setActiveTab('details')}
              >
                Product Details
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link ${activeTab === 'reviews' ? 'active' : ''}`}
                onClick={() => setActiveTab('reviews')}
              >
                Customer Reviews ({displayReviews.length})
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link ${activeTab === 'recommended' ? 'active' : ''}`}
                onClick={() => setActiveTab('recommended')}
              >
                Recommended For You
              </button>
            </li>
          </ul>

          <div className="tab-content-section">
            {activeTab === 'details' && (
              <div className="animate-on-scroll">
                <div className="row">
                  <div className="col-md-6">
                    <h5>Book Details</h5>
                    <table className="table table-borderless">
                      <tbody>
                        <tr>
                          <td className="fw-bold">Book Title:</td>
                          <td>{bookData.book_title}</td>
                        </tr>
                        <tr>
                          <td className="fw-bold">Author:</td>
                          <td>{bookData.author}</td>
                        </tr>
                        <tr>
                          <td className="fw-bold">Publication Date:</td>
                          <td>{bookData.publication_date}</td>
                        </tr>
                        <tr>
                          <td className="fw-bold">ASIN:</td>
                          <td>{bookData.ASIN}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div className="col-md-6">
                    <h5>&nbsp;</h5>
                    <table className="table table-borderless">
                      <tbody>
                        <tr>
                          <td className="fw-bold">Language:</td>
                          <td>{bookData.language}</td>
                        </tr>
                        <tr>
                          <td className="fw-bold">Category:</td>
                          <td>{bookData.category?.data?.category_name || "Uncategorized"}</td>
                        </tr>
                        <tr>
                          <td className="fw-bold">Pages:</td>
                          <td>{bookData.pages}</td>
                        </tr>
                        <tr>
                          <td className="fw-bold">Book Format:</td>
                          <td>{bookData.book_format}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                    <div>
                      <h5>Description</h5>
                      <p className="text-muted">{bookData.desc}</p>
                    </div>
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="animate-on-scroll">
                <ReviewForm bookId={singleBook.id} onReviewAdded={handleReviewAdded} />
                
                <div className="row">
                  {displayReviews.length > 0 ? (
                    displayReviews.map((review, index) => (
                      <div key={review.id} className={`col-md-6 ${index % 2 === 0 ? '' : ''}`}>
                        <ReviewCard review={review} />
                      </div>
                    ))
                  ) : (
                    <div className="col-12 text-center py-4">
                      <p className="text-muted">No reviews yet. Be the first to review this book!</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'recommended' && (
              <div className="animate-on-scroll">
                <RecommendedBooks 
                categoryId={bookData.category.id}
                docId={bookData.documentId}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SingleBooks;