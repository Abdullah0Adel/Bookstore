import React, { useState, useEffect, useRef } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import axios from 'axios';
import styles from './Shop.module.css'; // Import CSS Modules
import { Icon } from '@iconify/react/dist/iconify.js';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useWishlist } from '../../Context/WishlistContext';
import { useCart } from '../../Context/CartContext';

const Shop = () => {
  const [books, setBooks] = useState([]);
  const [filteredBooks, setFilteredBooks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categories, setCategories] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [sortBy, setSortBy] = useState('');
  const [animatedItems, setAnimatedItems] = useState(new Set());
  const shopRef = useRef(null);
  const [wishlistLoading, setWishlistLoading] = useState(false)
  const {addToWishlist, isInWishlist, removeFromWishlist} = useWishlist();
  const {addToCart} = useCart();
  
  // Add these hooks for URL search integration
  const location = useLocation();
  const navigate = useNavigate();

  // Extract search parameter from URL on component mount
  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const searchParam = urlParams.get('search');
    
    if (searchParam) {
      setSearchTerm(searchParam);
    }
  }, [location.search]);

  // Update URL when search term changes (optional - for better UX)
  const updateSearchInUrl = (newSearchTerm) => {
    const urlParams = new URLSearchParams(location.search);
    
    if (newSearchTerm.trim() === '') {
      urlParams.delete('search');
    } else {
      urlParams.set('search', newSearchTerm);
    }
    
    const newUrl = urlParams.toString() ? `${location.pathname}?${urlParams.toString()}` : location.pathname;
    navigate(newUrl, { replace: true });
  };

  // Fetch books from API
  useEffect(() => {
    const getBooks = () => {
      try {
        let domain = `http://localhost:1337/`;
        let endPoint = `api/books`;
        let url = domain + endPoint;
        axios
          .get(url, {
            params: {
              populate: "*"
            },
          })
          .then((res) => {
            console.log(res.data.data);
            // Transform the data to make it easier to work with
            const transformedBooks = res.data.data.map(book => {
              // Extract the attributes and add the id directly to the root
              const bookData = {
                id: book.id,
                ...book
              };
              
              // If there's a category and it has data, extract it
              if (bookData.category && bookData.category.data) {
                bookData.category = {
                  id: bookData.category.data.id,
                  ...bookData.category.data
                };
              }
              
              // Similar transformation for image if needed
              if (bookData.image && bookData.image.data) {
                bookData.image = {
                  id: bookData.image.data.id,
                  ...bookData.image.data
                };
              }
              
              return bookData;
            });
            
            setBooks(transformedBooks);
            setFilteredBooks(transformedBooks); // Initialize filtered books with all books
          });
      } catch (error) {
        console.log(error);
      }
    };

    getBooks();
  }, []);

  // Fetch categories from API
  useEffect(() => {
    const getCategories = () => {
      try {
        let domainCat = `http://localhost:1337/`;
        let endPointCat = 'api/categories';
        let urlCat = domainCat + endPointCat;
        axios.get(urlCat, {
          params: {
            populate: "*"
          },
        })
          .then((response) => {
            console.log(response.data.data);
            // Transform category data similar to books
            const transformedCategories = response.data.data.map(cat => ({
              id: cat.id,
              ...cat,
              // Extract books count if needed
              books: cat.books?.length ? cat.books: []
            }));
            
            setCategories(transformedCategories);
          });

      }
      catch (error) {
        console.log(error);
      }
    };
    getCategories();
  }, []);

  // Apply filters and search
  useEffect(() => {
    let result = [...books];

    // Apply category filter
    if (selectedCategories.length > 0) {
      result = result.filter(book => {
        // Check if the book's category is in the selected categories
        // Now we correctly check the single category property
        return selectedCategories.includes(book.category?.id);
      });
    }

    // Apply search filter
    if (searchTerm.trim() !== '') {
      const searchLower = searchTerm.toLowerCase();
      result = result.filter(book =>
        book.book_title?.toLowerCase().includes(searchLower) ||
        book.author?.toLowerCase().includes(searchLower) ||
        book.description?.toLowerCase().includes(searchLower) ||
        book.desc?.toLowerCase().includes(searchLower)
      );
    }

    // Apply sorting
    if (sortBy) {
      switch (sortBy) {
        case 'price-low':
          result.sort((a, b) => a.book_price - b.book_price);
          break;
        case 'price-high':
          result.sort((a, b) => b.book_price - a.book_price);
          break;
        case 'rating':
          result.sort((a, b) => b.book_rating - a.book_rating);
          break;
        case 'newest':
          result.sort((a, b) => new Date(b.publication_date) - new Date(a.publication_date));
          break;
        default:
          break;
      }
    }

    setFilteredBooks(result);
    setCurrentPage(1); // Reset to first page when filters change
  }, [books, selectedCategories, searchTerm, sortBy]);

  // Handle category selection
  const handleCategoryChange = (categoryId) => {
    setSelectedCategories(prev => {
      if (prev.includes(categoryId)) {
        return prev.filter(id => id !== categoryId);
      } else {
        return [...prev, categoryId];
      }
    });
  };

  // Updated search handler to also update URL
  const handleSearchChange = (e) => {
    const newSearchTerm = e.target.value;
    setSearchTerm(newSearchTerm);
    updateSearchInUrl(newSearchTerm);
  };

  const itemsPerPage = 4;
  const totalPages = Math.ceil(filteredBooks.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentBooks = filteredBooks.slice(startIndex, startIndex + itemsPerPage);

  // Intersection Observer for scroll animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const itemId = entry.target.getAttribute('data-item-id');
            setAnimatedItems(prev => new Set([...prev, itemId]));
          }
        });
      },
      { threshold: 0.1 }
    );

    const items = document.querySelectorAll(`.${styles.productItem}`);
    items.forEach(item => observer.observe(item));

    return () => observer.disconnect();
  }, [currentPage]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    // Reset animations for new products
    setAnimatedItems(new Set());
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      if (i < Math.floor(rating)) {
        stars.push(<i key={i} className="fas fa-star text-warning"></i>);
      } else if (i === Math.floor(rating) && rating % 1 !== 0) {
        stars.push(<i key={i} className="fas fa-star-half-alt text-warning"></i>);
      } else {
        stars.push(<i key={i} className="far fa-star text-warning"></i>);
      }
    }
    return stars;
  };

  // Clear search function (optional - for better UX)
  const clearSearch = () => {
    setSearchTerm('');
    updateSearchInUrl('');
  };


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
    <>
      <div className={styles.shopContainer}>
        <div className="container-fluid">
          <div className="row">
            {/* Sidebar */}
            <div className="col-lg-3 col-12">
              <div className={styles.filterSidebar}>
                <div className={styles.filterHeader}>
                  <h5 className="mb-0">
                    <i className={`fas fa-filter ${styles.filterIcon}`}></i>
                    Filter
                  </h5>
                </div>

                <div className="mb-4">
                  <h6 className="mb-3">Categories</h6>
                  {categories.map((cat) => (
                    <div
                      key={cat.id}
                      className={`${styles.categoryItem} d-flex justify-content-between align-items-center`}
                    >
                      <label className="d-flex align-items-center mb-0 cursor-pointer">
                        <input
                          type="checkbox"
                          className={styles.categoryCheckbox}
                          checked={selectedCategories.includes(cat.id)}
                          onChange={() => handleCategoryChange(cat.id)}
                        />
                        <span>{cat.category_name || 'Unknown Category'}</span>
                      </label>
                      <span className="text-muted small">
                        ({cat.books.length || 0})
                      </span>
                    </div>
                  ))}
                  <button className={styles.loadMoreBtn}>
                    Load More
                  </button>
                </div>

                <div className="mb-4">
                  <h6 className="mb-3">Publisher</h6>
                  <i className="fas fa-chevron-right text-muted"></i>
                </div>

                <div>
                  <h6 className="mb-3">Year</h6>
                  <i className="fas fa-chevron-right text-muted"></i>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="col-lg-9 col-12">

              {/* Search and Sort */}
              <div className="row mb-4 align-items-center">
                <div className="col-md-6">
                  <div className="position-relative">
                    <input
                      type="text"
                      className={` ${styles.searchBar}`}
                      placeholder="Search"
                      value={searchTerm}
                      onChange={handleSearchChange}
                    />
                    <i className="fas fa-search position-absolute"
                      style={{ right: '20px', top: '50%', transform: 'translateY(-50%)', color: '#999' }}></i>
                    {/* Optional: Add clear button when there's a search term */}
                    {searchTerm && (
                      <button
                        type="button"
                        className="btn btn-sm position-absolute"
                        style={{ right: '45px', top: '50%', transform: 'translateY(-50%)', border: 'none', background: 'none' }}
                        onClick={clearSearch}
                      >
                        <i className="fas fa-times text-muted"></i>
                      </button>
                    )}
                  </div>
                </div>
                <div className="col-md-6 text-md-end mt-3 mt-md-0">
                  <label className="me-2">Sort by:</label>
                  <select
                    className={styles.sortSelect}
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="">Choose</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="rating">Rating</option>
                    <option value="newest">Newest</option>
                  </select>
                </div>
              </div>

              {/* Show search results info if searching */}
              {searchTerm && (
                <div className="mb-3">
                  <p className="text-muted">
                    Showing results for: <strong>"{searchTerm}"</strong>
                    <button 
                      className="btn btn-sm btn-outline-secondary ms-2"
                      onClick={clearSearch}
                    >
                      Clear search
                    </button>
                  </p>
                </div>
              )}

              {/* Products */}
              <div ref={shopRef}>
                {currentBooks.length > 0 ? (
                  
                  currentBooks.map((book, index) => {

                  const finalPrice = book.hasDiscount
                  ? book.book_price - (book.book_price * book.discount_value) / 100
                  : book.book_price;
                  return(
                    <div
                      key={book.id}
                      className={`${styles.productItem} ${!animatedItems.has(book.id) ? 'invisibleBeforeAnimate' : styles.animated}`}
                      data-item-id={book.id}
                      style={{
                        transitionDelay: `${index * 0.1}s`
                      }}
                    >
                      <div className="row align-items-center">
                        <div className="col-md-3 col-sm-4 text-center position-relative">
                          {book.bestSelling && (
                            <span className="badge bg-warning text-dark position-absolute zindex-1"
                              style={{ top: '-10px', left: '0', borderRadius: '15px' }}>
                              <Icon icon="material-symbols:crown" width="24" height="24" />
                            </span>
                          )}
                            <Link to={`/singlebook/${book.documentId}`}>
                          <div className="mx-2">
                            <img
                              src={`http://localhost:1337${book?.image?.url}`}
                              alt={book?.book_title || 'Book Cover'}
                              className={`${styles.productImage} mb-1`}
                            />
                          </div>
                          </Link>
                        </div>
                        <div className="col-md-6 col-sm-8">
                          <div className='d-flex gap-2'>

                          {book.bestSelling && (
                            <div className={styles.bestSellingBadge}>Best Selling</div>
                          )}
                          </div>
                          <Link to={`/singlebook/${book.documentId}`} className='text-decoration-none text-dark' >
                          <h5 className="fw-bold mb-2">{book.book_title}</h5>
                          </Link>
                          <div className="d-flex align-items-center mb-2">
                            <div className="me-3">
                              {renderStars(book.book_rating || 0)}
                              {/* <span className="text-muted">({book?.reviews || 0} Reviews)</span> */}
                            </div>
                          </div>
                          <div className="text-muted small d-flex flex-column gap-3">
                            <span className="me-3 d-flex gap-2 align-items-center"><strong>Rating:</strong> {book?.book_rating || 0}
                              {[...Array(5)].map((_, i) => (
                                <Icon
                                  key={i}
                                  icon={i < Math.floor(book?.book_rating || 0) ? "mdi:star" : "mdi:star-outline"}
                                  className="text-warning me-1"
                                />
                              ))}
                            </span>
                            <span className="me-3"><strong>Author:</strong> {book?.author || 'Unknown'}</span>
                            <span><strong>Year:</strong> {book?.publication_date || 'Unknown'}</span>
                          </div>
                        </div>
                        <div className="col-md-3 text-md-end text-center mt-3 mt-md-0">
                          {book.hasDiscount ? (
                            <div className='d-flex gap-3 justify-content-end align-items-center'>
                              <div className="h3   mb-3"
                              style={{ textDecoration: 'line-through', color: 'gray',  fontSize: '1.2rem' }}
                              >
                                ${(book?.book_price || 0).toFixed(2)}
                              </div>
                              <div className="h3 fw-bold text-primary mb-3">${finalPrice.toFixed(2)}</div>
                            </div>
                          ) :(

                          <div className="h3 fw-bold text-primary mb-3">${book?.book_price.toFixed(2)}</div>
                          )}
                          <div className="d-flex flex-column gap-2">
                            <button
                            onClick={() => addToCart({...book, quantity: 1})} 
                            className={styles.btnCart}>
                              <i className="fas fa-shopping-cart me-2"></i>
                              Add To Cart
                            </button>
                            <button
                            onClick={() => handleAddToWishlist(book)} 
                            className={styles.btnWishlist}>
                            {wishlistLoading ? (
                                  <span className="spinner-border spinner-border-sm"></span>
                                ) :
                              isInWishlist(book.id) ? (
                                    <Icon icon="line-md:heart-filled" width="24" height="24" style={{ color: '#e91e63' }} />
                                ) : (
                                    <Icon icon="line-md:heart" width="24" height="24" />
                                )
                            }                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                  })
                ) : (
                  <div className="text-center py-5">
                    <h4>No books found matching your criteria</h4>
                    <p>Try adjusting your filters or search term</p>
                    {searchTerm && (
                      <button 
                        className="btn btn-primary mt-2"
                        onClick={clearSearch}
                      >
                        Clear search and show all books
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Pagination */}
              {filteredBooks.length > 0 && (
                <div className={styles.paginationCustom}>
                  <button
                    className={styles.paginationBtn}
                    onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                  >
                    <i className="fas fa-chevron-left"></i> Previous
                  </button>

                  {[...Array(totalPages)].map((_, index) => (
                    <button
                      key={index + 1}
                      className={`${styles.paginationBtn} ${currentPage === index + 1 ? styles.active : ''}`}
                      onClick={() => handlePageChange(index + 1)}
                    >
                      {index + 1}
                    </button>
                  ))}

                  <button
                    className={styles.paginationBtn}
                    onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Next <i className="fas fa-chevron-right"></i>
                  </button>
                </div>
              )}

              <div className={styles.productsCount}>
                {startIndex + 1}-{Math.min(startIndex + itemsPerPage, filteredBooks.length)} of {filteredBooks.length} Book{filteredBooks.length !== 1 ? 's' : ''} available
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Shop;