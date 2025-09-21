import React, { useEffect, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import "./Checkout.css"
import { useCart } from '../../Context/CartContext';
import toast from 'react-hot-toast';
import axios from 'axios';
import API_LINK from '../../API/API';
import { useNavigate } from 'react-router-dom';
import { Icon } from '@iconify/react';

function Checkout() {
  const {
    cartItems,
    updateCartItem,
    removeFromCart,
    clearCart
  } = useCart();

  const navigate = useNavigate();


  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [allPromocode, setAllPromocode] = useState([]);
  // const [promocodeToCopy, setPromocodeToCopy] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [availablePromoCodes, setAvailablePromoCodes] = useState([]);
  const [promoCodeError, setPromoCodeError] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState(null);
  const [discountValue, setDiscountValue] = useState(0);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [userName, setUserName] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);


  // Calculate totals
const subtotal = cartItems.flatMap(cart => cart.items || []).reduce((sum, item) => sum + (item.book_price * item.quantity), 0);
const tax = 4;
const shipping = 15;
const total = (subtotal + tax + shipping);

// Calculate discounted total dynamically based on current subtotal
const discountAmount = discountValue > 0 ? (total * discountValue) : 0;
const grandTotal = total - discountAmount;

useEffect(() => {
  const getUserEmail = () => {
    const user = localStorage.getItem("user");
    const userPars = JSON.parse(user);
    return userPars?.email || "";
  };

  const getUserName = () => {
    const user = localStorage.getItem("user");
    const userPars = JSON.parse(user);
    return userPars?.username || "";

  }

  setEmail(getUserEmail());
  setUserName(getUserName());
}, []);


  const updateQuantity = (item, newQuantity) => {
    if (newQuantity === 0){
        removeFromCart(item.id);
        return
    }
    if(newQuantity > item.maxStok){
        newQuantity = item.maxStok;
    }
    if (updateCartItem){
        updateCartItem (item.id, {quantity: newQuantity})
    }
  };

  const applyPromoCode = () => {
    if (!promoCode.trim()){
        setPromoCodeError("Please Enter Promo Code")
        return;
    }
    
    // ✅ FIXED: Check if promo code exists in available codes (not used codes)
    const foundPromoCode = availablePromoCodes.find(item => item.promo_code === promoCode);

    if (foundPromoCode) {
        // ✅ FIXED: If found in availablePromoCodes, it means user hasn't used it yet
        if(total >= foundPromoCode.range){
          console.log("Promo code applied successfully");
          console.log(foundPromoCode);
          setAppliedPromoCode(foundPromoCode);
          setDiscountValue(foundPromoCode.discount_value);
          setPromoCodeError('');
          toast.success('Promo code applied successfully!');
        }else{
          setPromoCodeError(foundPromoCode.range_desc)
        }
    } else {
        // ✅ FIXED: Either invalid code or already used
        setPromoCodeError('Invalid promo code or you have already used it before');
        setAppliedPromoCode(null);
        setDiscountValue(0);
    }
  };

  const removePromoCode = () => {
    setAppliedPromoCode(null);
    setDiscountValue(0);
    setPromoCode('');
    setPromoCodeError('');
  };

useEffect(() => {
    try {
        const loadPromoCode = async () => {
            // 🔥 MAIN ISSUE WAS HERE: You need to parse the JSON string from localStorage
            const userString = localStorage.getItem("user");
            
            if (!userString) {
                toast.error("User Not Found");
                return;
            }

            // ✅ FIXED: Parse the JSON string to get the user object
            const user = JSON.parse(userString);
            const userId = user.id; // Now this will work correctly
            
            if (!userId) {
                toast.error("User ID Not Found");
                return;
            }

            console.log("Current user ID:", userId); // Debug log

            const token = localStorage.getItem('token');
            
            const res = await axios.get(`http://localhost:1337/api/promo-codes`, {
                headers: {
                    Authorization: token ? `Bearer ${token}` : undefined,
                },
                params: {
                    populate: '*',
                },
            });

            setAllPromocode(res.data.data);
            if (res.status === 200 && res.data) {
                const data = res.data;
                if (data && data.data) {
                    console.log("All promocodes from API:", data.data);
                    
                    // Filter out promo codes already used by this user
                    const availableCodes = data.data.filter(item => {
                        // Check if current user ID exists in the promo code's users list
                        const hasUserUsedCode = item.users_permissions_users && 
                            item.users_permissions_users.some(promoUser => {
                                // 🔥 IMPORTANT: Convert both IDs to strings for comparison
                                const promoUserId = promoUser.id.toString();
                                const currentUserId = userId.toString();
                                
                                console.log(`Checking promo code ${item.promo_code}: promo user ID ${promoUserId} vs current user ID ${currentUserId}`);
                                
                                return promoUserId === currentUserId;
                            });
                        
                        if (hasUserUsedCode) {
                            console.log(`❌ Promo code ${item.promo_code} already used by user ${userId}`);
                            return false; // Skip this promo code (user already used it)
                        } else {
                            console.log(`✅ Promo code ${item.promo_code} is available for user ${userId}`);
                            return true; // Include this promo code (user hasn't used it)
                        }
                    });

                    // Always set available codes (even if empty)
                    setAvailablePromoCodes(availableCodes);
                    
                    console.log("Available promo codes for user:", availableCodes);
                    
                    availableCodes.forEach(item => {
                        console.log(item.promo_code, "===>", "discount value: ", item.discount_value);
                    });

                    // Show appropriate message based on results
                    if (availableCodes.length === 0 && data.data.length > 0) {
                        setPromoCodeError("You have already used all available promo codes");
                    } else if (data.data.length === 0) {
                        setPromoCodeError("No promo codes available");
                    } else {
                        setPromoCodeError(''); // Clear any previous errors
                    }
                } else {
                    setPromoCodeError("No promo codes data received");
                }
            } else {
                setPromoCodeError("Failed to fetch promo codes");
            }
        };
        
        loadPromoCode();
    } catch (error) {
        console.error('Error loading promo codes:', error);
        setPromoCodeError("Failed to load promo codes");
        
        // ADDITIONAL DEBUG: Log the error details
        if (error.message.includes('JSON')) {
            console.error('JSON parsing error - check localStorage user data format');
        }
    }
}, []);


  const proceedOrder = async ()=> {
    try {

      setIsProcessing(true);

      // Get user data from localStorage
      const userString = localStorage.getItem("user");
      if (!userString) {
        toast.error("User not found. Please log in again.");
        return;
      }

      const user = JSON.parse(userString);
      const userId = user.id;
      
      if (!userId) {
        toast.error("User ID not found. Please log in again.");
        return;
      }

      // Validate required fields
      if (!userName.trim() || !phone.trim() || !email.trim() || !city.trim() || !state.trim() || !address.trim()) {
        toast.error("Please fill in all required fields");
        return;
      }

      const token = localStorage.getItem('token');

      const orderData = {
        data: {
          user_name: userName,
          phone: phone,
          email: email,
          city: city,
          state: state,
          address: address,
          payment_method: paymentMethod,
          note: note || '',
          users_permissions_user: userId,
          items: cartItems.flatMap(cart => cart.items || []),
          total_price: grandTotal,
          applied_promo_code: appliedPromoCode?.promo_code || null,
          discount_amount: discountAmount,
          order_status: "pending"
        }
      };
      const orderResponse = await axios.post(`${API_LINK}/api/orders`, orderData,{
        headers: {
          Authorization: token ? `Bearer ${token}` : undefined,
          'Content-Type': 'application/json',
        },
      })
      if (orderResponse.status === 200 || orderResponse.status === 201) {
        toast.success('Order created successfully!');
        console.log(appliedPromoCode)

// If a promo code was applied, update its usage
        if (appliedPromoCode) {
          try {
            // Use documentId if available, otherwise use id
            const promoCodeId = appliedPromoCode.documentId || appliedPromoCode.id;
            
            // Get current promo code data
            const promoCodeRes = await axios.get(`${API_LINK}/api/promo-codes/${promoCodeId}`, {
              headers: {
                Authorization: token ? `Bearer ${token}` : undefined,
              },
              params: {
                populate: 'users_permissions_users',
              },
            });

            if (promoCodeRes.status === 200) {
              const currentPromoCode = promoCodeRes.data.data;
              const currentUsers = currentPromoCode.users_permissions_users || [];
              
              // Add current user to the users list (avoid duplicates)
              const currentUserIds = currentUsers.map(user => user.id);
              
              if (!currentUserIds.includes(userId)) {
                const updatedUsers = [...currentUserIds, userId];
                
                // Update the promo code with the new users list
                await axios.put(`${API_LINK}/api/promo-codes/${promoCodeId}`, {
                  data: {
                    users_permissions_users: updatedUsers
                  }
                }, {
                  headers: {
                    Authorization: token ? `Bearer ${token}` : undefined,
                    'Content-Type': 'application/json',
                  },
                });
                
                console.log(`✅ Added user ${userId} to promo code ${promoCodeId}`);
                toast.success('Promo code usage updated!');
              } else {
                console.log(`User ${userId} already exists in promo code ${promoCodeId}`);
              }
            }
          } catch (promoError) {
            console.error('Error updating promo code usage:', promoError);
            console.error('Error details:', promoError.response?.data || promoError);
            toast.error('Order created but failed to update promo code usage');
          }
        }      }
        navigate("/orderhistory");
        clearCart();

    } catch (error) {
      console.error('Error loading promo codes:', error);
    }finally {
      setIsProcessing(false);
    }
  }



  return (
    <div className="checkout-container">
      <div className="container-fluid px-3 px-md-4 py-4">
        <div className="row g-4">
          {/* Left Column - Forms */}
          <div className="col-lg-7">
            {/* Shipping Information */}
            <div className="checkout-card mb-4">
              <h5 className="card-title mb-4">Shipping information</h5>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Phone</label>
                  <input
                    type="tel"
                    className="form-control"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">City</label>
                  <input
                    type="text"
                    className="form-control"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">State</label>
                  <input
                    type="text"
                    className="form-control"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    required
                  />
                </div>
                {/* <div className="col-md-6">
                  <label className="form-label">Zip</label>
                  <input
                    type="text"
                    className="form-control"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    required
                  />
                </div> */}
                <div className="col-12">
                  <label className="form-label">Address</label>
                  <input
                    type="text"
                    className="form-control"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required                  
                    />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="checkout-card mb-4">
              <h5 className="card-title mb-4">Payment Method</h5>
              <div className="payment-options">
                <div className="payment-option">
                  <input
                    type="radio"
                    name="payment"
                    id="online"
                    value="online"
                    checked={paymentMethod === 'online'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <label htmlFor="online">Online payment</label>
                </div>
                <div className="payment-option">
                  <input
                    type="radio"
                    name="payment"
                    id="cash"
                    value="cash"
                    checked={paymentMethod === 'cash'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <label htmlFor="cash">Cash on delivery</label>
                </div>
                <div className="payment-option">
                  <input
                    type="radio"
                    name="payment"
                    id="pos"
                    value="pos"
                    checked={paymentMethod === 'pos'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <label htmlFor="pos">POS on delivery</label>
                </div>
              </div>
            </div>

            {/* Note */}
            <div className="checkout-card">
              <h5 className="card-title mb-4">Note</h5>
              <textarea
                className="form-control"
                rows="4"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              ></textarea>
            </div>
          </div>

          {/* Right Column - Order Summary */}
          <div className="col-lg-5">
            <div className="checkout-card order-summary">
              <h5 className="card-title mb-4">Order summary</h5>
              
              {/* Cart Items */}
              <div className="cart-items mb-4">
                {cartItems.flatMap(cart => cart.items || []).map((item) => (
                  <div key={item.id} className="cart-item">
                    <div className="item-image">
                      <img 
                      src= {item.image?.url
                      ? `http://localhost:1337${item.image.url}`
                      : '/images/placeholder.jpg'}
                      alt={item.book_title} />
                      <span className="sale-badge">S</span>
                    </div>
                    <div className="item-details">
                      <h6>{item.book_title}</h6>
                      <p className="author">Author: {item.author}</p>
                    </div>
                    <div className="item-price">${item.book_price}</div>
                    <div className="item-controls">
                      <button
                        className="btn-quantity"
                        onClick={() => updateQuantity(item, item.quantity -1)}
                      >
                        <Minus size={14} />
                      </button>
                      <span className="quantity">{item.quantity}</span>
                      <button
                        className="btn-quantity"
                        onClick={() => updateQuantity(item, item.quantity +1)}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Promo Code */}
              <div className="promo-section mb-4">
                <p className="promo-text">Have a discount code?</p>
                
                {/* Show applied promo code if exists */}
                {appliedPromoCode && (
                  <div className="applied-promo mb-3">
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="text-success">
                        <strong>{appliedPromoCode.promo_code}</strong> applied 
                        ({Math.round(discountValue * 100)}% off)
                      </span>
                      <button 
                        className="btn btn-sm btn-outline-danger"
                        onClick={removePromoCode}
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </div>
                )}

                {/* Promo code input (show only if no promo code is applied) */}
                {!appliedPromoCode && (
                  <div className="promo-input-group">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Enter Promo Code"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                    />
                    <button className="btn btn-apply" onClick={applyPromoCode}>
                      Apply
                    </button>
                  </div>
                )}

                {promoCodeError && (
                  <div className='text-danger small mt-2'>
                    {promoCodeError}
                  </div>
                )}
              </div>

              {/* Order Total */}
              <div className="order-total">
                <div className="total-line">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="total-line">
                  <span>Tax</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <div className="total-line">
                  <span>Shipping</span>
                  <span>${shipping.toFixed(2)}</span>
                </div>
                
                {/* Show discount line if promo code is applied */}
                {appliedPromoCode && (
                  <div className="total-line text-success">
                    <span>Discount ({Math.round(discountValue * 100)}%)</span>
                    <span>-${discountAmount.toFixed(2)}</span>
                  </div>
                )}
                
                <div className="total-line total-final">
                  <span>Total (USD)</span>
                  {appliedPromoCode ? (
                    <span className="final-amount">
                      <span className='discounted-total'>${total.toFixed(2)}</span>
                      ${grandTotal.toFixed(2)}
                    </span>
                  ) : (
                    <span className="final-amount">${total.toFixed(2)}</span>
                  )}
                </div>
              </div>

              {/* Confirm Order Button */}
              <button 
              className="btn btn-confirm w-100 mt-4"
              onClick={proceedOrder}
              disabled={isProcessing}
              >
                {isProcessing ? 'Processing...' : 'Proceed Order'}
              </button>
            </div>
          </div>




<div>
  <h3>Promocodes :</h3>
  {allPromocode.map((promo) => {
    
    const code = promo.promo_code ?? "";
    const discount = promo.discount_value ?? 0;
    const range = promo.range ??  0;
    const id = promo.id ;

    return (
      <div key={id} className='mb-2 p-2' style={{background: "#d5d5d5ff", borderRadius: "8px"}}>
        <div className="row align-items-center">
          <div className='col-3'>
            <strong>{code}</strong>
          </div>

          <div className='col-2'>
            {Math.round(discount * 100)}% off
          </div>

          <div className='col-5'>
            Min Order: ${range} 
          </div>

          <div className='col-2'>
            <button
              className="btn"
              onClick={() => {
                // انسخ النص مباشرة وحط state لو حابب تحتفظ به
                navigator.clipboard.writeText(code)
                  .then(() => {
                    toast.success("Text Copied");
                  })
                  .catch(err => {
                    console.error("error copy: ", err);
                    toast.error("error copy: ", err);
                  });
              }}
            >
              <Icon icon="stash:copy" width="20" height="20" />
            </button>
          </div>
        </div>
      </div>
    )
  })}
</div>



        </div>
      </div>
    </div>
  );
}

export default Checkout;