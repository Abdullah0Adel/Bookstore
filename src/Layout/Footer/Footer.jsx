import React from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@iconify/react/dist/iconify.js';
import './Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer-section">
      <div className="container">
        {/* Main Footer Content */}
        <div className="row footer-content">
          {/* Company Info */}
          <div className="col-lg-4 col-md-6 mb-4">
            <div className="footer-brand">
              <h4 className="footer-brand-title">BookStore</h4>
              <p className="footer-description">
                Your one-stop destination for discovering amazing books across all genres. 
                From bestsellers to hidden gems, we bring stories to your doorstep.
              </p>
              <div className="footer-social">
                <a href="#" className="social-link" aria-label="Facebook">
                  <Icon icon="ri:facebook-fill" width="24" height="24" />
                </a>
                <a href="#" className="social-link" aria-label="Twitter">
                  <Icon icon="ri:twitter-fill" width="24" height="24" />
                </a>
                <a href="#" className="social-link" aria-label="Instagram">
                  <Icon icon="ri:instagram-fill" width="24" height="24" />
                </a>
                <a href="#" className="social-link" aria-label="LinkedIn">
                  <Icon icon="ri:linkedin-fill" width="24" height="24" />
                </a>
                <a href="#" className="social-link" aria-label="YouTube">
                  <Icon icon="ri:youtube-fill" width="24" height="24" />
                </a>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="col-lg-3 col-md-6 mb-4">
            <h5 className="footer-heading">Quick Links</h5>
            <ul className="footer-links">
              <li><Link to="/" className="footer-link">Home</Link></li>
              <li><Link to="/shop" className="footer-link">Shop</Link></li>
              <li><Link to="/categories" className="footer-link">Categories</Link></li>
              <li><Link to="/bestsellers" className="footer-link">Best Sellers</Link></li>
              <li><Link to="/new-releases" className="footer-link">New Releases</Link></li>
              <li><Link to="/deals" className="footer-link">Special Deals</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div className="col-lg-3 col-md-6 mb-4">
            <h5 className="footer-heading">Customer Service</h5>
            <ul className="footer-links">
              <li><Link to="/contact" className="footer-link">Contact Us</Link></li>
              <li><Link to="/shipping" className="footer-link">Shipping Info</Link></li>
              <li><Link to="/returns" className="footer-link">Returns & Exchanges</Link></li>
              <li><Link to="/faq" className="footer-link">FAQ</Link></li>
              <li><Link to="/size-guide" className="footer-link">Size Guide</Link></li>
              <li><Link to="/track-order" className="footer-link">Track Your Order</Link></li>
            </ul>
          </div>

          {/* My Account */}
          <div className="col-lg-2 col-md-6 mb-4">
            <h5 className="footer-heading">My Account</h5>
            <ul className="footer-links">
              <li><Link to="/login" className="footer-link">Sign In</Link></li>
              <li><Link to="/register" className="footer-link">Create Account</Link></li>
              <li><Link to="/account" className="footer-link">My Account</Link></li>
              <li><Link to="/wishlist" className="footer-link">Wishlist</Link></li>
              <li><Link to="/cart" className="footer-link">Shopping Cart</Link></li>
              <li><Link to="/order-history" className="footer-link">Order History</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="col-12 mb-4 d-flex flex-column justify-content-center">
            <h5 className="footer-heading">Stay Connected</h5>
            <p className="newsletter-text">
              Subscribe to get updates on new releases and special offers.
            </p>
            <form className="newsletter-form">
              <div className="input-group">
                <input 
                  type="email" 
                  className="form-control newsletter-input" 
                  placeholder="Enter your email"
                  required
                />
                <button className="btn newsletter-btn" type="submit">
                  <Icon icon="ri:send-plane-2-fill" width="18" height="18" />
                </button>
              </div>
            </form>
            <div className="footer-contact-info mt-3">
              <div className="contact-item">
                <Icon icon="ri:phone-fill" width="16" height="16" />
                <span>+1 (555) 123-4567</span>
              </div>
              <div className="contact-item">
                <Icon icon="ri:mail-fill" width="16" height="16" />
                <span>support@bookstore.com</span>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Methods & Security */}
        <div className="row footer-payment">
          <div className="col-lg-6 col-md-12">
            <h6 className="payment-heading">Secure Payment Methods</h6>
            <div className="payment-methods">
              <div className="payment-icon">
                <Icon icon="logos:visa" width="40" height="24" />
              </div>
              <div className="payment-icon">
                <Icon icon="logos:mastercard" width="40" height="24" />
              </div>
              <div className="payment-icon">
                <Icon icon="logos:paypal" width="40" height="24" />
              </div>
              <div className="payment-icon">
                <Icon icon="simple-icons:applepay" width="40" height="24" />
              </div>
              <div className="payment-icon">
                <Icon icon="simple-icons:googlepay" width="40" height="24" />
              </div>
            </div>
          </div>
          <div className="col-lg-6 col-md-12">
            <div className="security-badges">
              <div className="security-item">
                <Icon icon="ri:shield-check-fill" width="20" height="20" />
                <span>SSL Secured</span>
              </div>
              <div className="security-item">
                <Icon icon="ri:award-fill" width="20" height="20" />
                <span>Trusted Store</span>
              </div>
              <div className="security-item">
                <Icon icon="ri:customer-service-2-fill" width="20" height="20" />
                <span>24/7 Support</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="row footer-bottom">
          <div className="col-lg-6 col-md-12">
            <p className="copyright">
              &copy; {currentYear} BookStore. All rights reserved.
            </p>
          </div>
          <div className="col-lg-6 col-md-12">
            <div className="footer-bottom-links">
              <Link to="/privacy" className="bottom-link">Privacy Policy</Link>
              <Link to="/terms" className="bottom-link">Terms of Service</Link>
              <Link to="/cookies" className="bottom-link">Cookie Policy</Link>
              <Link to="/sitemap" className="bottom-link">Sitemap</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;