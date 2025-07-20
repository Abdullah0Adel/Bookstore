import React, { useState, useEffect } from 'react';
import styles from './OrderHistory.module.css';
import API_LINK from '../../API/API';

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

    const getUserId = () => {
    const user = localStorage.getItem('user');
    if (!user) return null;

    try {
      const parsedUser = JSON.parse(user);
      return parsedUser.id;
    } catch (error) {
      console.error('Failed to parse user from localStorage', error);
      return null;
    }
  };

  // ✅ Get authentication token
  const getAuthToken = () => {
    return localStorage.getItem('token');
  };

  // Replace with your actual API link

  useEffect(() => {
    fetchOrders();
  }, []);
  

const fetchOrders = async () => {
  try {
    setLoading(true);

    const userId = getUserId();
    const token = getAuthToken();

    if (!userId) {
      setError("User not logged in");
      setLoading(false);
      return;
    }

    const params = new URLSearchParams({
      'filters[users_permissions_user]': userId,
      'populate': '*',
      'sort': 'createdAt:desc',
    }).toString();

    const response = await fetch(`${API_LINK}/api/orders?${params}`, {
      headers: {
        Authorization: token ? `Bearer ${token}` : undefined,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch orders');
    }

    const data = await response.json();
    setOrders(data?.data || []);

  } catch (err) {
    setError(err.message);
    setOrders([]);
  } finally {
    setLoading(false);
  }
};

  const getStatusBadgeClass = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return styles.statusPending;
      case 'confirmed':
        return styles.statusConfirmed;
      case 'shipped':
        return styles.statusShipped;
      case 'delivered':
        return styles.statusDelivered;
      case 'canceled':
        return styles.statusCanceled;
      default:
        return styles.statusDefault;
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  if (loading) {
    return (
      <div className={`container-fluid ${styles.container}`}>
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`container-fluid ${styles.container}`}>
        <div className="alert alert-danger" role="alert">
          <h4 className="alert-heading">Error!</h4>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`container-fluid ${styles.container}`}>
      <div className="row">
        <div className="col-12">
          <h1 className={styles.pageTitle}>Order History</h1>
          
          {orders.length === 0 ? (
            <div className={`card ${styles.card}`}>
              <div className="card-body text-center">
                <h5 className="card-title">No Orders Found</h5>
                <p className="card-text">You haven't placed any orders yet.</p>
              </div>
            </div>
          ) : (
            <div className="row">
              {Array.isArray(orders) && orders.map((order, index) => (
                <div key={order.id || index} className="col-12 mb-4 mt-5">
                  <div className={`card ${styles.card}`}>
                    <div className={`cardHeader ${styles.cardHeader}`}>
                      <div className="row align-items-center">
                        <div className="col-md-6">
                          <h5 className={`mb-0 ${styles.orderTitle}`}>
                            Order #{order.id || index + 1}
                          </h5>
                          <p className="mb-0 text-white">
                            Placed on {new Date(order.createdAt).toLocaleString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: 'numeric',
                              minute: 'numeric',
                              hour12: true, 
                            })}
                          </p>
                        </div>
                        <div className="col-md-6 text-md-end">
                          <span className={`badge ${getStatusBadgeClass(order.order_status)}`}>
                            {order.order_status?.toUpperCase() || 'PENDING'}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="card-body">
                      <div className="row">
                        {/* Customer Information */}
                        <div className="col-lg-6 mb-4">
                          <h6 className={styles.sectionTitle}>Customer Information</h6>
                          <div className={styles.infoGrid}>
                            <div className="row mb-2">
                              <div className="col-4">
                                <strong>Name:</strong>
                              </div>
                              <div className="col-8">
                                {order.user_name || 'N/A'}
                              </div>
                            </div>
                            <div className="row mb-2">
                              <div className="col-4">
                                <strong>Phone:</strong>
                              </div>
                              <div className="col-8">
                                {order.phone || 'N/A'}
                              </div>
                            </div>
                            <div className="row mb-2">
                              <div className="col-4">
                                <strong>Email:</strong>
                              </div>
                              <div className="col-8">
                                {order.email || 'N/A'}
                              </div>
                            </div>
                            <div className="row mb-2">
                              <div className="col-4">
                                <strong>City:</strong>
                              </div>
                              <div className="col-8">
                                {order.city || 'N/A'}
                              </div>
                            </div>
                            <div className="row mb-2">
                              <div className="col-4">
                                <strong>State:</strong>
                              </div>
                              <div className="col-8">
                                {order.state || 'N/A'}
                              </div>
                            </div>
                            <div className="row mb-2">
                              <div className="col-4">
                                <strong>Address:</strong>
                              </div>
                              <div className="col-8">
                                {order.address || 'N/A'}
                              </div>
                            </div>
                            <div className="row mb-2">
                              <div className="col-4">
                                <strong>Payment:</strong>
                              </div>
                              <div className="col-8">
                                {order.payment_method || 'N/A'}
                              </div>
                            </div>
                            {order.note && (
                              <div className="row mb-2">
                                <div className="col-4">
                                  <strong>Note:</strong>
                                </div>
                                <div className="col-8">
                                  {order.note}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Order Items */}
                        <div className="col-lg-6 mb-4">
                          <h6 className={styles.sectionTitle}>Order Items</h6>
                          <div className={styles.itemsContainer}>
                            {order.items && Array.isArray(order.items) && order.items.length > 0 ? (
                              order.items.map((item, itemIndex) => (
                                <div key={itemIndex} className={styles.orderItem}>
                                  <div className="d-flex justify-content-between align-items-center">
                                    <div className={styles.itemImage}>
                                      <img 
                                      src={`${API_LINK}${item.image.url}`}
                                       alt={item.book_title}
                                       className='w-100 h-100'
                                       />
                                    </div>
                                    <div>
                                      <h6 className={styles.itemName}>
                                        {item.book_title}
                                      </h6>
                                      <small className={styles.itemDetails}>
                                        Quantity: {item.quantity || 1} × {formatPrice(item.price || item.book_price || 0)}
                                      </small>
                                    </div>
                                    <div className={styles.itemTotal}>
                                      {formatPrice((item.quantity || 1) * (item.price || item.book_price || 0))}
                                    </div>
                                  </div>
                                </div>
                              ))
                            ) : (
                              <p className="text-muted">No items found</p>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Order Summary */}
                      <div className="row">
                        <div className="col-12">
                          <div className={styles.orderSummary}>
                            <h6 className={styles.sectionTitle}>Order Summary</h6>
                            <div className="row">
                              <div className="col-md-6">
                                {order.applied_promo_code && (
                                  <div className="row mb-2">
                                    <div className="col-6">
                                      <strong>Promo Code:</strong>
                                    </div>
                                    <div className="col-6">
                                      {order.applied_promo_code}
                                    </div>
                                  </div>
                                )}
                                {order.discount_amount && (
                                  <div className="row mb-2">
                                    <div className="col-6">
                                      <strong>Discount:</strong>
                                    </div>
                                    <div className="col-6 text-success">
                                      -{formatPrice(order.discount_amount)}
                                    </div>
                                  </div>
                                )}
                              </div>
                              <div className="col-md-6 text-md-end">
                                <div className={styles.totalPrice}>
                                  <strong>Total: {formatPrice(order.total_price || 0)}</strong>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderHistory;