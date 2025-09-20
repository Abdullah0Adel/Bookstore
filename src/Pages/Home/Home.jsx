import React, { useEffect, useRef, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import './Home.css';
import Recommended from '../../Components/Home2/Recommended';
import { Link } from 'react-router-dom';
import API_LINK from '../../API/API';
import axios from 'axios';
import { useWishlist } from '../../Context/WishlistContext';
import { useCart } from '../../Context/CartContext';
import { Icon } from '@iconify/react/dist/iconify.js';
import Categories from '../../Components/Categories/Categories';

const Home = () => {
  const heroRef = useRef(null);
  const featuresRef = useRef(null);
  const bestSellerRef = useRef(null);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1)
  const [wishlistLoading, setWishlistLoading] = useState(false);

    const { addToCart } = useCart();
    const { addToWishlist, isInWishlist, removeFromWishlist } = useWishlist();


  // Background colors to cycle through
  const backgroundColors = ['#FDD600', '#4169E1', '#DC143C', '#FF4500', '#2E8B57', '#8B4B9B', '#CD853F', '#FF4500'];

  // Fetch books from API
useEffect(() => {
  const fetchBooks = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:1337/api/books', {
        params: {
          populate: '*',
        },
      });

      // axios لا يحتاج لفحص `ok`، لأنه يرمي خطأ لو status >= 400
      const books = response.data.data; // حسب شكل استجابة Strapi

      const booksWithColors = books.map((book, index) => ({
        ...book,
        color: backgroundColors[index % backgroundColors.length],
      }));

      setBooks(booksWithColors);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching books:', err);
    } finally {
      setLoading(false);
    }
  };

  fetchBooks();
}, []);

  useEffect(() => {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, observerOptions);

    const elements = [heroRef.current, featuresRef.current, bestSellerRef.current];
    elements.forEach(el => {
      if (el) {
        el.classList.add('fade-in-up');
        observer.observe(el);
      }
    });

    return () => {
      elements.forEach(el => {
        if (el) observer.unobserve(el);
      });
    };
  }, []);

  const features = [
    {
      icon: "🚚",
      title: "Fast & Reliable Shipping",
      description: "Get your books delivered quickly with our reliable shipping service. Free shipping on orders over $50."
    },
    {
      icon: "🔒",
      title: "Secure Payment",
      description: "Shop with confidence using our secure payment system. We accept all major credit cards and digital payments."
    },
    {
      icon: "↩️",
      title: "Easy Returns",
      description: "Not satisfied with your purchase? Return it within 30 days for a full refund, no questions asked."
    },
    {
      icon: "🎧",
      title: "24/7 Customer Support",
      description: "Our dedicated support team is available round the clock to help you with any questions or concerns."
    }
  ];


const handleAddToCart = (bookId) => {
  // 1️⃣ فلتر الكتاب من الـ state بالـ id
  const selectedBook = books.find(b => b.id === bookId);

  if (!selectedBook) {
    console.error("Book not found");
    return;
  }
    const cartItems = {
    ...selectedBook,
    quantity: quantity,
  };

  // 2️⃣ ابعت الكتاب نفسه للـ cart
  addToCart(cartItems);
};

const handleToggleWishlist = async (bookId) => {
  // 1️⃣ جيب الكتاب بالـ id
  const selectedBook = books.find(b => b.id === bookId);

  if (!selectedBook) {
    console.error("Book not found");
    return;
  }

  setWishlistLoading(true);

  try {
    if (isInWishlist(selectedBook.id)) {
      // ✅ لو موجود → شيله
      await removeFromWishlist(selectedBook.id);
      console.log("Removed from wishlist");
    } else {
      // ✅ لو مش موجود → ضيفه
      await addToWishlist(selectedBook);
      console.log("Added to wishlist");
    }
  } catch (err) {
    console.error("Error toggling wishlist:", err);
  } finally {
    setWishlistLoading(false);
  }
};




  return (
    <div className="home-container">
      {/* Hero Section */}
      <section ref={heroRef} className="hero-section">
        <div className="">
          <div className="row justify-content-center text-center">
            <div className="col-lg-8">
              <h1 className="display-4 text-white mb-4 hero-title">
                Discover Your Next Great Read
              </h1>
              <p className="lead text-white mb-5 hero-description">
                Explore thousands of books across all genres. From bestsellers to hidden gems, find your perfect book today.
              </p>
              <div className="hero-buttons">
                <Link to={"/shop"}>
                <button className="btn btn-primary">
                  Browse Books
                </button>
                </Link>
                <button className="btn btn-outline-light">
                  Learn More
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section ref={featuresRef} className="features-section">
        <div className="container">
          <div className="row">
            {features.map((feature, index) => (
              <div className="col-lg-3 col-md-6 mb-4" key={index}>
                <div className="card feature-card">
                  <div className="card-body feature-card-body">
                    <div className="feature-icon">
                      {feature.icon}
                    </div>
                    <h5 className="card-title feature-title">
                      {feature.title}
                    </h5>
                    <p className="card-text feature-description">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Best Sellers Section */}
      <section ref={bestSellerRef} className="bestsellers-section">
        <div className="container">
          <div className="row text-center mb-5">
            <div className="col">
              <h2 className="display-5 bestsellers-title">
                Best Sellers
              </h2>
              <p className="lead bestsellers-subtitle">
                Discover our most popular books across all categories
              </p>
            </div>
          </div>
          <div className="row">
            <div className="col">
              {loading && (
                <div className="text-center">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <p className="mt-2">Loading books...</p>
                </div>
              )}
              
              {error && (
                <div className="alert alert-danger text-center" role="alert">
                  Error loading books: {error}
                </div>
              )}
              
              {!loading && !error && books.length > 0 && (
                <Swiper
                  modules={[Navigation, Pagination, Autoplay]}
                  spaceBetween={20}
                  slidesPerView={1}
                  navigation
                  pagination={{ clickable: true }}
                  autoplay={{
                    delay: 3000,
                    disableOnInteraction: false,
                  }}
                  breakpoints={{
                    640: {
                      slidesPerView: 2,
                    },
                    768: {
                      slidesPerView: 3,
                    },
                    1024: {
                      slidesPerView: 3,
                    },
                    1200: {
                      slidesPerView: 3,
                    },
                  }}
                  className="swiper-container"
                >
                  {books.map((book) => (
                    <SwiperSlide key={book.id} >
                      <div className="card book-card ">
                        <div 
                          className="book-cover-container py-5" 
                          style={{ backgroundColor: book.color }}
                        >
                          <div className="book-cover w-75 h-75">
                            {/* Assuming the API returns image data, adjust the path as needed */}
                            <Link className='d-flex justify-content-center' to={`/singlebook/${book.documentId}`}>
                            <img 
                              src={`${API_LINK}${book.image?.url}`}
                              alt={book.book_title} 
                              className='img-fluid w-75 m-auto' 
                              style={{backgroundPosition: 'center', backgroundSize:'cover'}} 
                            />
                            </Link>
                          </div>
                        </div>
                        <div className="card-body book-card-body d-flex flex-column justify-content-between">
                          <Link to={`/singlebook/${book.documentId}`}>
                            <h5 className="card-title book-title">
                              {book.book_title || book.title}
                            </h5>
                          </Link>
                          <p className="card-text book-author">
                            {book.author}
                          </p>
                          <div className="d-flex justify-content-between align-items-center">
                            <strong className="book-price">
                              ${book.book_price}
                            </strong>

                            <div className='d-flex gap-1'>
                            <button
                              className='addToWishlist-home-btn btn '
                              onClick={() => handleToggleWishlist(book.id)}
                              disabled={wishlistLoading}
                            >
                              {wishlistLoading ? (
                                <span className="spinner-border spinner-border-sm"></span>
                              ) : isInWishlist(book.id) ? (
                                <Icon icon="line-md:heart-filled" width="24" height="24" style={{ color: '#F0E3E3' }} />
                              ) : (
                                <Icon icon="line-md:heart" width="24" height="24" style={{ color: '#F0E3E3' }}/>
                              )}
                            </button>

                            <button 
                            onClick={() => handleAddToCart(book.id)}
                            className=" btn-add-to-cart text-white">
                              Add to Cart
                            </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </SwiperSlide>
                  ))}
                </Swiper>
              )}
              
              {!loading && !error && books.length === 0 && (
                <div className="text-center">
                  <p>No books available at the moment.</p>
                </div>
              )}
            </div>
          </div>
          <div className="row text-center mt-4">
            <div className="col">
              <Link to={`/shop`}>
              <button className="btn btn-outline-light shop-now-btn">
                Shop Now
              </button>
              </Link>
            </div>
          </div>
        </div>
      </section>
      {/* {books.map((book) => (
        <Recommended
        key={book.id}
        funId={book.id}
        id={book.documentId}
        rating={book.book_rating}
        title={book.book_title}
        author={book.author}
        price={book.book_price}
        img={`${API_LINK}${book.image?.url}`}
        />
      ))} */}

      <section className='categories-section'>
        <h1>Categories</h1>
        <Categories />
      </section>

    </div>
  );
};

export default Home;