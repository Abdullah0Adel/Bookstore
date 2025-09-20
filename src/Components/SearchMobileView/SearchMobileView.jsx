import React, { useEffect, useState, useRef } from 'react'
import API_LINK from '../../API/API';
import { Icon } from '@iconify/react/dist/iconify.js';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './SearchMobileView.css'

function SearchMobileView({closeSearchToggle}) {
        const [allBooks, setAllBooks] = useState([]);
    const [showResults, setShowResults] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState([]); // Fixed typo: searchReults -> searchResults
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const wrapperRef = useRef(null);

    useEffect(() => {
        const fetchBooks = async () => {
            setLoading(true);
            try {
                const res = await axios.get(`${API_LINK}/api/books`, {
                    params: {
                        populate: '*'
                    }
                });
                setAllBooks(res.data.data);
            } catch (error) {
                console.error('Error fetching books:', error);
            } finally {
                setLoading(false);
            }
        }
        
        fetchBooks();
    }, []);

    const handleInputChange = (e) => {
        const value = e.target.value;
        setSearchTerm(value);

        if (value.trim() === '') {
            setShowResults(false);
            setSearchResults([]);
            return;
        }

        // Enhanced search: check both title and author
        const filteredBooks = allBooks.filter(book => {
            const title = book.book_title?.toLowerCase() || '';
            const author = book.author?.toLowerCase() || '';
            const searchValue = value.toLowerCase();
            
            return title.includes(searchValue) || author.includes(searchValue);
        });
        
        setSearchResults(filteredBooks);
        setShowResults(true);
    }

    const handleSearchSubmit = (e) => { // Fixed typo: hndleSearchSubmit -> handleSearchSubmit
        e.preventDefault();
        
        if (searchTerm.trim() === '') return; // Fixed: trim() instead of trim === ''

        console.log("Searching for:", searchTerm);

        // Navigate to search results page
        setShowResults(false);
        navigate(`/shop?search=${encodeURIComponent(searchTerm)}`);
    }

    const handleResultClick = (book) => {
        navigate(`/singlebook/${book.documentId}`);
        setShowResults(false);
        setSearchTerm('');
        setSearchResults([]);
        if (closeSearchToggle){
            closeSearchToggle(false);
        }
    }

    const handleInputBlur = () => {
        // Delay hiding results to allow for clicks
        setTimeout(() => setShowResults(false), 200);
    }

//     useEffect(() => {
//         function handleClickOutside(event){
//             if (wrapperRef.current && !wrapperRef.current.contains(event.target)){
//                 closeSearchToggle(false);
//             }
//             document.addEventListener("mousedown", handleClickOutside);
//   return () => document.removeEventListener("mousedown", handleClickOutside);
//         }
//     }, [closeSearchToggle])


    useEffect(() => {
  function handleClickOutside(event) {
    if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
      closeSearchToggle(false);
    }
  }
  document.addEventListener("mousedown", handleClickOutside);
  return () => document.removeEventListener("mousedown", handleClickOutside);
}, [closeSearchToggle]);





  return (
    <div ref={wrapperRef} className='container '>

    <form onSubmit={handleSearchSubmit} className="m-0 p-0 ">
        <div className="w-100 position-relative  ">
            <input
                type="search"
                className="search-mobile-container"
                value={searchTerm}
                onChange={handleInputChange}
                onFocus={() => searchTerm.trim() && setShowResults(true)}
                onBlur={handleInputBlur}
                placeholder="Search books by title or author..."
                disabled={loading}
            />
            <Icon 
                icon="material-symbols:search-rounded" 
                width="24" 
                height="24" 
                className="search-icon" 
            />
      
            {/* Enhanced dropdown with better styling and features */}
            {showResults && (
                <div className="search-results-dropdown position-absolute bg-white border border-secondary rounded shadow-lg mt-1 w-100" 
                     style={{ zIndex: 1000, maxHeight: '300px', maxWidth: '500px' , overflowY: 'auto' }}>
                    {searchResults.length > 0 ? (
                        <ul className="list-unstyled m-0 p-0">
                            {searchResults.slice(0, 8).map((book) => (
                                <li 
                                    key={book.id}
                                    className="search-result-item px-3 py-2 border-bottom cursor-pointer"
                                    onClick={() => handleResultClick(book)}
                                    onMouseDown={(e) => e.preventDefault()} // Prevent blur when clicking
                                    style={{ 
                                        cursor: 'pointer',
                                        transition: 'background-color 0.2s ease'
                                    }}
                                    onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                                    onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                                >
                                    <div className="d-flex align-items-center">
      
                                        <img 
                                            src={`http://localhost:1337${book?.image?.url}`} 
                                            alt={book.book_title}
                                            className="me-3"
                                            style={{ width: '40px', height: '60px', objectFit: 'cover', borderRadius: '4px' }}
                                        />
                                        <div>
                                            <div className="fw-medium text-dark">
                                                {book.book_title}
                                            </div>
                                            {book.author && (
                                                <div className="small text-muted">
                                                    by {book.author}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </li>
                            ))}
                            {searchResults.length > 8 && (
                                <li className="px-3 py-2 text-center text-muted small border-top">
                                    Showing 8 of {searchResults.length} results
                                </li>
                            )}
                        </ul>
                    ) : (
                        <div className="px-3 py-2 text-muted text-center">
                            <Icon 
                                icon="material-symbols:search-off" 
                                width="20" 
                                height="20" 
                                className="me-2"
                            />
                            No books found for "{searchTerm}"
                        </div>
                    )}
                </div>
            )}
        </div>
    </form>
      
    </div>
  )
}

export default SearchMobileView
