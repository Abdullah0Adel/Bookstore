import React, { useEffect, useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import styles from './Cart.module.css';
import { useCart } from '../../Context/CartContext';
import toast from 'react-hot-toast';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Icon } from '@iconify/react/dist/iconify.js';

const Cart = () => {

  const {
    cartItems,
    updateCartItem,
    removeFromCart
  } = useCart();

 const navigate = useNavigate();  

  const updateQuantity = (item, newQuantity) => {
    if (newQuantity === 0) {
      removeItem(item.id);
      return;
    }
    if (newQuantity > item.maxStok){
      newQuantity = item.maxStok
    }
    if (updateCartItem) {
      updateCartItem(item.id, { quantity: newQuantity });
    }
  };

const removeItem = (id) => {
  removeFromCart(id); // Call the context function
};

  const subtotal = cartItems.flatMap(cart => cart.items || []).reduce((sum, item) => sum + (item.book_price * item.quantity), 0);
  console.log('Subtotal:', subtotal);
  const tax = 4;
  const total = subtotal + tax;



  console.log('Cart Items:', cartItems);






const chekCart = () => {
  const books = cartItems[0].items;
  if (books.length === 0) {
    toast.error("Your Cart is Empty");
  }else{
    navigate("/checkout")
  }
};



  return (
    <div className={`container-fluid bg-light min-vh-100 py-4`}>
      <div className={` ${styles.cartContainer}`}>
        <div className="row">
          <div className="col-12">
            <div className="card shadow-sm">
              <div className="card-body p-0">
                {/* Header */}
                <div className={`row bg-light border-bottom py-3 px-3 m-0 d-m-none ${styles.header}`}>
                  <div className="col-4">
                    <h6 className="mb-0 text-muted">Item</h6>
                  </div>
                  <div className="col-2 text-center">
                    <h6 className="mb-0 text-muted">Quantity</h6>
                  </div>
                  <div className="col-3 text-center">
                    <h6 className="mb-0 text-muted">Price</h6>
                  </div>
                  <div className="col-3 text-center">
                    <h6 className="mb-0 text-muted">Total Price</h6>
                  </div>
                </div>

                {/* Cart Items */}
                
                {/* // Option 1: Access the items array from the first cart object */}
{/* {cartItems[0]?.items?.map((item) => (
  <div key={item.id} className="row border-bottom py-4 px-3 m-0 align-items-center">
    <div className="col-4">
      <div className="d-flex align-items-start">
        <img 
          src={item.image?.url || item.image} 
          alt={item.book_title} 
          className={`${styles.bookImage} me-3`} 
        />
        <div className="flex-grow-1">
          <h6 className="mb-1 fw-bold">{item.book_title}</h6>
          <p className="mb-1 text-muted small">
            Author: <span className="text-primary">{item.author}</span>
          </p>
          <p className="mb-2 text-muted small">{item.desc}</p>
          <div className="d-flex align-items-center gap-2 mb-2">
            <span className="badge bg-success small">📦 Standard Shipping</span>
          </div>
          <p className="mb-0 text-muted small">{item.category?.category_name}</p>
        </div>
      </div>
    </div>
    
    <div className="col-2 text-center">
      <div className="d-flex align-items-center justify-content-center">
        <button 
          className="btn btn-outline-secondary btn-sm" 
          onClick={() => updateQuantity(item.id, item.quantity - 1)}
        >
          -
        </button>
        <span className="mx-3 fw-bold">{item.quantity}</span>
        <button 
          className="btn btn-outline-secondary btn-sm" 
          onClick={() => updateQuantity(item.id, item.quantity + 1)}
        >
          +
        </button>
      </div>
    </div>
    
    <div className="col-3 text-center">
      <span className="fw-bold">${item.book_price}</span>
    </div>
    
    <div className="col-3 text-center d-flex align-items-center justify-content-center">
      <span className="fw-bold me-3">${item.book_price * item.quantity}</span>
      <button 
        className="btn btn-link text-danger p-0" 
        onClick={() => removeItem(item.id)}
      >
        🗑️
      </button>
    </div>
  </div>
))} */}

{/* // Option 2: Flatten all items from all cart objects (if you might have multiple cart objects) */}

{cartItems.flatMap(cart => cart.items || []).map((item) => (
  
  <div key={item.id} className="row border-bottom py-4 px-3 m-0 align-items-center">
    <div className="col-lg-4 col-md-4 col-12">
      <div className="d-flex align-items-center flex-column flex-md-row flex-lg-row">
        <img    
          src= {item.image?.url
                              ? `http://localhost:1337${item.image.url}`
                              : '/images/placeholder.jpg'}
 
          alt={item.book_title} 
          className={`${styles.bookImage} me-3`} 
        />
        <div className="flex-grow-1 d-flex flex-column align-items-center">
          <h6 className="mb-1 fw-bold text-center">{item.book_title}</h6>
          <p className="mb-1 text-muted small">
            Author: <span className="text-primary">{item.author}</span>
          </p>

          <div className="d-flex align-items-center gap-2 mb-2">
            <span className="badge bg-success small">📦 Standard Shipping</span>
          </div>
          <p className="mb-0 text-muted small">{item.category?.category_name}</p>
        </div>
      </div>
    </div>
    
    <div className="col-lg-2 col-md-2 col-4 text-center">
      <div className="d-flex align-items-center justify-content-center">
        <button 
          className="btn btn-outline-secondary btn-sm" 
          onClick={() => updateQuantity(item, item.quantity - 1)}
        >
          -
        </button>
        <span className="mx-3 fw-bold">{item.quantity}</span>
        <button 
          className="btn btn-outline-secondary btn-sm" 
          onClick={() => updateQuantity(item, item.quantity + 1)}
        >
          +
        </button>
      </div>
    </div>
    
    <div className="col-md-3 col-lg-3 col-4 text-center">
      <span className="fw-bold">${item.book_price} <span className='small text-secondary'>each</span></span>
    </div>
    
    <div className="col-md-3 col-lg-3 col-4  text-center d-flex align-items-center justify-content-center">
      <span className="fw-bold me-3">${item.book_price * item.quantity}</span>
      <button 
        className="btn btn-link text-danger p-0" 
        onClick={() => removeFromCart(item.id)}
      >
      <Icon icon="twemoji:wastebasket" width="24" height="24" />
      </button>
    </div>
  </div>
))}
                {/* Payment Summary */}
                <div className="row m-0">
                  <div className="col-12 col-lg-8 p-4">
                    <h5 className="fw-bold mb-3">Payment Summary</h5>
                    <p className="text-muted mb-4">
                      Lorem ipsum dolor sit amet, consectetur adipiscing elit. Mauris et 
                      bibendum est. Aliquam rutrum lorem quis magna rutrum, ut tincidunt leo 
                      lacinia et. Sed finibus neque libero. Sed et dolor sed quam fermentum.
                    </p>
                    
                    {/* <div className="mb-3">
                      <label className="form-label text-muted">Have a discount code?</label>
                      <div className="d-flex gap-2">
                        <input 
                          type="text" 
                          className="form-control text-dark" 
                          placeholder="Enter Promo Code"
                          value={promoCode}
                          onChange={(e) => setPromoCode(e.target.value)}
                        />
                        <button 
                          className="btn btn-dark"
                          onClick={applyPromoCode}
                        >
                          Apply
                        </button>
                      </div>
                      {ErrorPromoCode && (
                        <div className='text-danger small m-2'>
                          {ErrorPromoCode}
                        </div>
                      )}
                    </div> */}
                  </div>
                  
                  <div className="col-12 col-lg-4 p-4 bg-light">
                    <div className="mb-3 d-flex justify-content-between">
                      <span className="text-muted">Subtotal</span>
                      <span className="fw-bold">${subtotal}</span>
                    </div>

                    <div className="mb-3 d-flex justify-content-between">
                      <span className="text-muted">Tax</span>
                      <span className="fw-bold">${tax}</span>
                    </div>
                    <hr />
                    <div className="mb-4 d-flex justify-content-between">
                      <span className="fw-bold">Total</span>
                      <span className="fw-bold text-danger fs-5">${total}</span>
                    </div>
                    
                    <div className="d-grid gap-2">
                      <Link className='w-100'>
                        <button
                      onClick={chekCart}
                      className="btn btn-danger btn-lg w-100">Check out</button></Link>
                      <Link to={'/shop'}>
                      <button className="btn btn-outline-secondary w-100">Keep Shopping</button>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;