import React, { useState, useEffect } from 'react';
import './SingleBook.css';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import { useCart } from '../../Context/CartContext';
import toast from 'react-hot-toast';
import API_LINK from '../../API/API';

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

// Swiper component for book images
const BookImageSwiper = ({ images, title }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  
  // If images is a single object instead of an array, convert it to an array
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
      {review.name.charAt(0)}
    </div>
    <div className="flex-grow-1">
      <div className="d-flex align-items-center gap-2 mb-1">
        <h6 className="mb-0">{review.name}</h6>
        {review.verified && <small className="text-success">Verified Purchase</small>}
      </div>
      <div className="d-flex align-items-center gap-2 mb-2">
        <div className="d-flex">
          {[...Array(5)].map((_, i) => (
            <span key={i} className={i < review.rating ? 'text-warning' : 'text-muted'}>★</span>
          ))}
        </div>
        <span className="fw-bold">{review.title}</span>
      </div>
      <p className="text-muted mb-0">{review.review}</p>
    </div>
  </div>
);

// Recommended books component
const RecommendedBooks = ({ books }) => (
  <div className="row">
    {books && books.map((book) => (
      <div key={book.id} className="col-md-6 mb-3">
        <div className="card border-0 shadow-sm h-100 recommended-card p-3">
          <div className="d-flex gap-3">
            <img
              src={book.image?.url || "/images/book-placeholder.png"}
              alt={book.book_title || book.title}
              className="rounded-2"
              style={{ width: '80px', height: '100px', objectFit: 'cover' }}
            />
            <div className="flex-grow-1">
              <h6 className="card-title mb-1">{book.book_title || book.title}</h6>
              <p className="text-muted small mb-2">by {book.author}</p>
              <div className="d-flex align-items-center gap-1 mb-2">
                <StarRating rating={book.book_rating || book.rating} showText={false} />
                <span className="text-muted small">({book.reviews || 0})</span>
              </div>
              <div className="d-flex justify-content-between align-items-center">
                <span className="h6 text-primary mb-0">${book.book_price || book.price}</span>
                <button className="btn btn-sm" style={{ backgroundColor: '#e91e63', color: 'white', borderRadius: '20px' }}>
                  <i className="fas fa-shopping-cart me-1"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    ))}
  </div>
);

// Mock reviews data for now - this would come from API in production
const reviewsData = [
  {
    id: 1,
    name: "John Smith",
    rating: 5,
    title: "Excellent Book",
    review: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Mauris a ultrices est. Aliquam in justo velit, sagittis neque ut.",
    date: "Verified Purchase",
    verified: true
  },
  {
    id: 2,
    name: "Jane Doe",
    rating: 4,
    title: "Great Read",
    review: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Mauris a ultrices est. Aliquam in justo velit, sagittis neque ut.",
    date: "Verified Purchase",
    verified: true
  },
  {
    id: 3,
    name: "Robert Johnson",
    rating: 5,
    title: "Life Changing",
    review: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Mauris a ultrices est. Aliquam in justo velit, sagittis neque ut.",
    date: "Verified Purchase",
    verified: true
  },
  {
    id: 4,
    name: "Emily Williams",
    rating: 4,
    title: "Worth Reading",
    review: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Mauris a ultrices est. Aliquam in justo velit, sagittis neque ut.",
    date: "Verified Purchase",
    verified: true
  }
];

// Main component
const SingleBooks = () => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('details');
  const [quantity, setQuantity] = useState(1);
  const [singleBook, setSingleBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [recommendedBooks, setRecommendedBooks] = useState([]);
    const { addToCart } = useCart();


  useEffect(() => {
    const fetchBook = async () => {
      try {
        setLoading(true);
        const domain = 'http://localhost:1337/';
        const endPoint = `api/books/${id}`;
        const url = domain + endPoint;
        
        const response = await axios.get(url, {
          params: {
            populate: "*"
          }
        });
        
        setSingleBook(response.data.data);
        
        // Also fetch some recommended books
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

  //add to cart function
const handleAddToCart = () => {
  // if (!selectedSize || selectedSize.stock <= 0) {
  //   toast.error("Please select an available size");
  //   return;
  // }
  // const finalPrice = product.hasDiscount
  //   ? product.product_price - (product.product_price * product.discount_value) / 100
  //   : product.product_price;

  // // Get the image ID instead of the URL path
  // const imageId = product.image && product.image.length > 0 
  //   ? product.image[0].id  // Use the image ID rather than the URL
  //   : null;

  const cartItems = {
    ...singleBook,
    quantity: quantity,
  };
  console.log(cartItems);

  // Save to localStorage for local cart management
  // let existingCart = JSON.parse(localStorage.getItem("cart")) || [];

  // const existingIndex = existingCart.findIndex(
  //   (item) => item.product_id === cartItem.product_id && item.size === cartItem.size
  // );

  // if (existingIndex >= 0) {
  //   // If item with same ID and size exists, increase quantity
  //   const existingItem = existingCart[existingIndex];
  //   const newQuantity = existingItem.quantity + cartItem.quantity;

  //   existingCart[existingIndex] = {
  //     ...existingItem,
  //     quantity: newQuantity > cartItem.maxStock ? cartItem.maxStock : newQuantity,
  //   };
  // } else {
  //   existingCart.push(cartItem);
  // }

  // localStorage.setItem("cart", JSON.stringify(existingCart));

  // Call the context function to update the server-side cart
  addToCart(cartItems);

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

  // Extract book data
  const bookData = singleBook;
  const bookImage = bookData.image?.url || bookData.image;
  const imageUrl = bookImage?.url || bookImage?.url;
  const bookOriginalPrice = bookData.book_price;
  const discountedPrice = bookData.hasDiscount 
    ? calculateDiscountedPrice(bookOriginalPrice, bookData.discount_value)
    : bookOriginalPrice;

  return (
    <div className="container-fluid px-4 py-5" style={{ backgroundColor: '#f8f9fa' }}>
      <div className="book-card shadow-lg rounded-4 p-0 animate-on-scroll">
        <div className="row g-0">
          {/* Book Images Section */}
          <div className="col-lg-4 col-12 p-4 h-100">
            <BookImageSwiper 
              images={`${API_LINK}${bookImage}`} 
              title={bookData.book_title} 
              className="h-100"
            />
          </div>

          {/* Book Details Section */}
          <div className="col-lg-8 col-12 p-4">
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div className="flex-grow-1">
                <h1 className="h2 mb-2">{bookData.book_title}</h1>
                <p className="text-muted mb-3">{bookData.desc}</p>
                <div className="d-flex align-items-center gap-3 mb-3 flex-wrap">
                  <StarRating rating={bookData.book_rating} reviews={1210} />
                  {bookData.bestSelling && (
                    <span className="bestseller-badge">
                      #1 Best Seller
                    </span>
                  )}
                  <span className="free-shipping">Free Shipping Today</span>
                </div>
              </div>
              <div className="social-icons d-flex gap-2">
                <button className="btn">
                  <i className="fab fa-facebook-f"></i>
                </button>
                <button className="btn">
                  <i className="fab fa-twitter"></i>
                </button>
                <button className="btn">
                  <i className="fab fa-pinterest"></i>
                </button>
                <button className="btn">
                  <i className="fab fa-whatsapp"></i>
                </button>
                <button className="btn">
                  <i className="fas fa-share"></i>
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
                <div className="col-md-6">
                  <div className="d-flex align-items-baseline gap-2">
                    <span className="h3 text-primary mb-0">${discountedPrice?.toFixed(2)}</span>
                    {bookData.hasDiscount && (
                      <span className="text-muted text-decoration-line-through">${bookOriginalPrice?.toFixed(2)}</span>
                    )}
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="d-flex gap-2 justify-content-md-end">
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
                      <i className="fas fa-shopping-cart me-2"></i>
                      Add To Cart
                    </button>
                    <button className="btn btn-outline-secondary rounded-circle" style={{ width: '48px', height: '48px' }}>
                      <i className="fas fa-heart"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs Section */}
        <div className="p-4 pt-0">
          <ul className="nav nav-tabs border-0 mb-4">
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
                Customer Reviews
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
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="animate-on-scroll">
                <div className="row">
                  {reviewsData.map((review, index) => (
                    <div key={review.id} className={`col-md-6 ${index % 2 === 0 ? '' : ''}`}>
                      <ReviewCard review={review} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'recommended' && (
              <div className="animate-on-scroll">
                <RecommendedBooks books={recommendedBooks} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SingleBooks;