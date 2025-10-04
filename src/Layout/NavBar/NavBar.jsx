import React, { useState, useEffect } from 'react';
import { FiSearch, FiShoppingCart, FiUser, FiBell } from 'react-icons/fi';
import 'bootstrap/dist/css/bootstrap.min.css';
import { Link, useLocation } from 'react-router-dom'; // Add useLocation import
import './NavBar.css'; // Import your custom CSS file
import { useCart } from '../../Context/CartContext';
import { useWishlist } from '../../Context/WishlistContext';
import { Icon } from '@iconify/react';
import SearchBar from '../../Components/SearchBar/SearchBar';
import SearchMobileView from '../../Components/SearchMobileView/SearchMobileView';


const NavBar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [userName, setUserName] = useState ("");
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const location = useLocation(); // Add this to get current location
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [mobileQuickLinks, setMobileQuickLinks] = useState(false);


const {
  cartItems,
  setCartItems
} = useCart();

const {
  wishlistItems,
} = useWishlist();



  // const cartLength = cartItems.flatMap(cart => cart.items)

const itemsCount = cartItems?.reduce((total, cart) => total + (cart.items?.length || 0), 0) || 0;
    console.log(itemsCount);


const wishlistCount = wishlistItems.reduce((total, wishlist) => total + (wishlist.items.length || 0), 0);

  // Helper function to check if a link is active
  const isActiveLink = (path) => {
    return location.pathname === path;
  };

  useEffect(() => {
    const getUserName = () => {
      const user = localStorage.getItem("user");
      if (!user) return null;
    
      const userParse = JSON.parse(user);
      return userParse?.username || null;
    };

    setUserName(getUserName());
    console.log(getUserName());
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);


  const handleToggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  }

  const token = localStorage.getItem("token");

  const handleSubmit = (e) => {
    e.preventDefault();
    // Handle search submission logic here
    if (searchQuery.trim() !== '') {
      console.log('Searching for:', searchQuery);
      // You can navigate to a search results page or perform the search action here
    }
  };

  const handlesearchMobileView = () => {
    setIsSearchOpen(!isSearchOpen);
  }

  const handleMobileQuickLinks = () => {
    setMobileQuickLinks(!mobileQuickLinks);
  }


  return (
    <nav className={`navbar navbar-expand-lg fixed-top transition-all duration-300 ${
      isScrolled ? 'navbar-scrolled' : 'navbar-transparent'
    }`}

    >
      <div className="container-fluid px-4 relative">


        {/* Overlay layer - with higher z-index */}
        <div 
          onClick={() => {
            if (isMenuOpen) handleToggleMenu();
          }} 
          className={`global-overlay ${isMenuOpen ? "overlay_appear" : ""}`}
        ></div>

        <div className={`toggle-menu d-flex flex-column justify-content-between  ${isMenuOpen ? "toggle-menu-active" : ""}`}>
          <div className="menu-links d-flex flex-column justify-content-between ">




            <Link to={"/"}
              onClick={() => {
              setIsMenuOpen(false)
            }}
            className={`toggle-link ${isActiveLink("/") ? "toggle-link-active" : ""}`}
            >
            <div>Home</div>
            </Link>

            <Link to={"/aboutus"}
              onClick={() => {
              setIsMenuOpen(false)
            }}
            className={`toggle-link ${isActiveLink("/aboutus") ? "toggle-link-active" : ""}`}
            >
            <div>About Us</div>
            </Link>
            
            <Link to={"/shop"}
              onClick={() => {
              setIsMenuOpen(false)
            }}
            className={`toggle-link ${isActiveLink("/shop") ? "toggle-link-active" : ""}`}
            >
            <div>Shop</div>
            </Link>
            
            <Link to={"/cart"}
              onClick={() => {
              setIsMenuOpen(false)
            }}
            className={`toggle-link ${isActiveLink("/cart") ? "toggle-link-active" : ""} d-flex gap-4 relative`}

            >
            <div>Your Cart</div>
            </Link>

            <Link to={"/wishlist"}
            onClick={() => {
              setIsMenuOpen(false)
            }}
            className={`toggle-link ${isActiveLink("/wishlist") ? "toggle-link-active" : ""}`}

            >
            <div>Wishlist</div>
            </Link>

            <Link to={"/orderhistory"}
              onClick={() => {
              setIsMenuOpen(false)
            }}
            className={`toggle-link ${isActiveLink("/orderhistory") ? "toggle-link-active" : ""}`}

            >
            <div>Your Orders</div>
            </Link>
          </div>

          <div className="account-check d-flex w-100 ">
            {!token ?(
              <>
              <div className="login-register d-flex flex-column w-100">
                <Link to={"/login"}
                  onClick={() => {
                  setIsMenuOpen(false)
                }}
                className={`toggle-link w-100`}
                >
                <div>Login</div>
                </Link>
    
                <Link to={"/register"}
                  onClick={() => {
                  setIsMenuOpen(false)
                }}
                className={`toggle-link w-100`}
                >
                <div>Register</div>
                </Link>
                </div>
              </>
            ) : (
              <Link to={"/profile"}
                onClick={() => {
                setIsMenuOpen(false)
              }}
              className={`toggle-link w-100 ${isActiveLink("/profile") ? "toggle-link-active" : ""}`}
              >
              <div>{userName}</div>
              </Link>
            )
            }
          </div>
        </div>

        {/* Brand */}
        <Link className="navbar-brand d-flex align-items-center" to={"/"}>
          <div className="brand-icon me-2">📚</div>
          <span className="brand-text">Bookrain</span>
        </Link>

        <div className='d-flex align-items-center gap-3'>

          
        <div className='.search-mobile-container'>
          <button onClick={handlesearchMobileView} className={`search-btn-mobile  btn border-0 d-lg-none d-block`}>
          <Icon icon="ic:round-search" width="30" height="30" />
          </button>
        </div>

        {/* Mobile toggle */}
        <button
          className="navbar-toggler  border-0"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
        >
          <Icon onClick={handleToggleMenu} icon="material-symbols:menu-rounded" width="40" height="40" />
        </button>
        </div>

        {/* Nav items */}
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav mx-auto">
            <li className="nav-item">
              <Link 
                to={"/"} 
                className={`nav-link nav-link-custom ${isActiveLink('/') ? 'active' : ''}`}
              >
                Home
              </Link>
            </li>
            <li className="nav-item">
              <Link 
                to={'/shop'} 
                className={`nav-link nav-link-custom ${isActiveLink('/shop') ? 'active' : ''}`}
              >
                Books
              </Link>
            </li>
            <li className="nav-item">
              <Link 
                to={"/aboutus"} 
                className={`nav-link nav-link-custom ${isActiveLink('/aboutus') ? 'active' : ''}`}
              >
                About Us
              </Link>
            </li>
          </ul>

          {/* Right side icons */}
          <div className="d-flex align-items-center gap-3">
            {/* <div className="search-container position-relative d-none d-md-block">
              <input
                type="text"
                className="form-control search-input"
                ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                placeholder="Search books..."
              />
              <FiSearch className="search-icon" />
            </div> */}
            <div className="search-container">
            <SearchBar  />
            </div>
            
            <div className="nav-icons d-flex gap-3">
              <div className="nav-icon-wrapper">
                <Link to={'/wishlist'} className='text-danger'>
                <Icon icon="bxs:book-heart" width="24" height="24" />
                {wishlistCount > 0 && (
                  <span className="notification-badge">{wishlistCount}</span>
                )}
                </Link>
              </div>
              <div className="nav-icon-wrapper">
                <Link to={"/cart"} className='text-secondary'>
                <Icon icon="mdi:cart" width="24" height="24" />
    {itemsCount > 0 && (
      <span className="cart-badge">{itemsCount}</span>
    )}

                </Link>
              </div>
                            <div className="nav-icon-wrapper">
                <Link to={"/orderhistory"} className='text-secondary'>
                <Icon icon="mdi:truck" width="24" height="24" />
                </Link>
              </div>


              
              {token ? (

              <>
              <div className="nav-icon-wrapper">
                <Link to={"/profile"} className='text-dark'>
                  <Icon icon="iconamoon:profile-fill" width="24" height="24" />
                  </Link>
              </div>
            <div className="user-info d-none d-lg-block">
              <span className="user-name text-dark">{userName || "Guest"}</span>
            </div>

              </>
              ) : (
                <>
                <div className="">
                <Link to={"/login"} className='text-dark'>
                <button className='btn-login'>
                Login
                </button>
                </Link>
              </div>
              <div>
                <Link to={"/register"}>
                <button className='btn-register'>
                Register
                </button>
                </Link>
              </div>
              </>
              )}
            </div>

          </div>
        </div>

        <div className={`search-mobile-toggle ${isSearchOpen ? 'search-btn-mobile-active' : ''}`}>
          <SearchMobileView closeSearchToggle = {() => {setIsSearchOpen(false)}} />
        </div>



        <div className="mobile-quick-links d-flex flex-column align-items-end gap-2">
          <button 
          onClick={handleMobileQuickLinks}
          className={`mobile-quick-links-toggle d-flex justify-content-center align-items-center`}
          >
            {mobileQuickLinks ? (
              <Icon icon="iconamoon:arrow-up-2-bold" width="30" height="30" />
            ) : (
              <Icon icon="iconamoon:arrow-down-2-bold" width="30" height="30" />
            )
          }
          </button>

          <div className={`mobile-quick-links-menu ${mobileQuickLinks ? "mobile-quick-links-menu-active" : ""} d-flex flex-column`}>
            <Link to={'/shop'}>
            <button className='mobile-quick-links-btns mb-2'>
              <Icon icon="lsicon:shelf-outline" width="30" height="30" />
            </button>
            </Link>

            <Link to={'/cart'}>
            <button className='mobile-quick-links-btns mb-2 length-relative'>
              <Icon icon="mdi:cart" width="30" height="30" />
              {itemsCount > 0 && (
                <span className="length-badge-mobile">{itemsCount}</span>
              )}
            </button>
            </Link>

            <Link to={'/wishlist'}>
            <button className='mobile-quick-links-btns mb-2 length-relative'>
              <Icon icon="bxs:book-heart" width="30" height="30" />
            {wishlistCount > 0 && (
              <span className="length-badge-mobile">{wishlistCount}</span>
            )}
            </button>
            </Link>
          </div>
        </div>
      </div>


    </nav>
  );
};

export default NavBar;