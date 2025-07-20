import React, { useEffect, useRef } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';
import { Link } from 'react-router-dom';

import './Recommended.css'
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

const Recommended = ({ funId, id, rating, title, author, price, img, showHeader = false }) => {
  const recommendedRef = useRef(null);
  const flashSaleRef = useRef(null);

  // Intersection Observer for scroll animations
  useEffect(() => {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
        }
      });
    }, observerOptions);

    if (recommendedRef.current) observer.observe(recommendedRef.current);
    if (flashSaleRef.current) observer.observe(flashSaleRef.current);

    return () => observer.disconnect();
  }, []);

  // Don't render if required props are missing
  if (!id || !title || !author || !img) {
    return null;
  }

  return (
    <div className="home-container">
      <div className="container">
        {/* Recommended Books Section */}
        <section ref={recommendedRef} className="section-fade-in mb-5">
          {showHeader && (
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h2 className="fw-bold text-dark">Recommended For You</h2>
            </div>
          )}
          
          {rating > 4.5 && (
            <Swiper
              modules={[Navigation, Pagination, Autoplay]}
              spaceBetween={20}
              slidesPerView={1}
              navigation
              pagination={{ clickable: true }}
              autoplay={{ delay: 5000, disableOnInteraction: false }}
              breakpoints={{
                768: { slidesPerView: 2 },
                1200: { slidesPerView: 2 }
              }}
              className="recommended-swiper"
            >
              <SwiperSlide key={funId}>
                <div className="h-100 d-flex">
                  <div className="card border-0 shadow-sm h-100 book-card-inner">
                    <div className="p-4">
                      <div className="row g-3">
                        {/* Book Image */}
                        <div className="col-4">
                          <div className="book-image-container">
                            <Link to={`/singlebook/${id}`}>
                              <img 
                                src={img} 
                                alt={title}
                                className="img-fluid rounded shadow-sm book-image"
                              />                          
                            </Link>
                          </div>
                        </div>
                        
                        {/* Book Details */}
                        <div className="col-8">
                          <div className="d-flex flex-column h-100">
                            <h5 className="card-title fw-bold mb-1">{title}</h5>
                            <p className="text-muted small mb-2">{author}</p>
                            
                            {/* Rating */}
                            <div className="d-flex align-items-center mb-3">
                              <div className="rating me-2">
                                {[...Array(5)].map((_, i) => (
                                  <span 
                                    key={i} 
                                    className={`star ${i < Math.floor(rating || 0) ? 'filled' : ''}`}
                                  >
                                    ★
                                  </span>
                                ))}
                              </div>
                              <span className="badge bg-warning text-dark me-2">{rating || 0}</span>
                              <small className="text-muted">(0 Reviews)</small>
                            </div>
                            
                            {/* Price and Actions */}
                            <div className="d-flex justify-content-between align-items-center">
                              <div className="price">
                                <span className="h5 fw-bold text-primary">${price || '0.00'}</span>
                              </div>
                              <div className="d-flex gap-2">
                                <button className="btn btn-primary btn-sm add-to-cart-btn">
                                  Add To Cart
                                </button>
                                <button className="btn btn-outline-secondary btn-sm wishlist-btn">
                                  <i className="fas fa-heart"></i>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>              
              </SwiperSlide>
            </Swiper>
          )}
        </section>
      </div>
    </div>
  );
};

export default Recommended;