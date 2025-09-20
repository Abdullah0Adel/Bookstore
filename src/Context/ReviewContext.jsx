import React, { createContext, useContext, useState } from "react";
import axios from "axios";
import API_LINK from "../API/API";

const ReviewContext = createContext();

export const useReviews = () => {
  const context = useContext(ReviewContext);
  if (!context) {
    throw new Error("useReviews must be used within a ReviewProvider");
  }
  return context;
};

export const ReviewProvider = ({ children }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // 1. Fetch reviews for a specific book
  const fetchReviews = async (bookId) => {
    if (!bookId) {
      console.warn("fetchReviews: bookId is required");
      return;
    }

    try {
      setLoading(true);
      setError(""); // Clear previous errors
      
      const res = await axios.get(`${API_LINK}/api/reviews`, {
        params: {
          filters: { book: bookId },
          populate: ["users_permissions_user"], // populate user info
        },
      });
      
      setReviews(res.data.data || []);
      console.log("Fetched reviews:", res.data.data);
      return res.data.data || [];
    } catch (err) {
      const errorMessage = err.response?.data?.error?.message || "Failed to load reviews";
      setError(errorMessage);
      console.error("Error fetching reviews:", err);
      setReviews([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  
  // 2. Add a new review
  const addReview = async (bookId, userId, rating, comment, token) => {
    if (!bookId || !userId || !rating || !comment || !token) {
      const errorMessage = "All fields are required to add a review";
      setError(errorMessage);
      throw new Error(errorMessage);
    }

    try {
      setError(""); // Clear previous errors
      
      const res = await axios.post(
        `${API_LINK}/api/reviews`,
        {
          data: {
            book: bookId,
            users_permissions_user: userId,
            customer_rating: rating,
            comment: comment,
          },
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      
      const newReview = res.data.data;
      setReviews((prev) => [...prev, newReview]);
      console.log("Review added successfully:", newReview);
      return newReview;
    } catch (err) {
      const errorMessage = err.response?.data?.error?.message || "Error adding review";
      setError(errorMessage);
      console.error("Error adding review:", err);
      throw err; // Re-throw to allow caller to handle
    }
  };

  // 3. Delete a review
  const deleteReview = async (reviewId, token) => {
    if (!reviewId || !token) {
      const errorMessage = "Review ID and token are required to delete a review";
      setError(errorMessage);
      throw new Error(errorMessage);
    }

    try {
      setError(""); // Clear previous errors
      
      await axios.delete(`${API_LINK}/api/reviews/${reviewId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      setReviews((prev) => prev.filter((rev) => rev.id !== reviewId));
      console.log("Review deleted successfully");
    } catch (err) {
      const errorMessage = err.response?.data?.error?.message || "Error deleting review";
      setError(errorMessage);
      console.error("Error deleting review:", err);
      throw err; // Re-throw to allow caller to handle
    }
  };

  // 4. Clear error state
  const clearError = () => {
    setError("");
  };

  // 5. Get reviews by rating
  const getReviewsByRating = (rating) => {
    return reviews.filter(review => review.customer_rating === rating);
  };

  // 6. Calculate average rating
  const getAverageRating = () => {
    if (reviews.length === 0) return 0;
    const total = reviews.reduce((sum, review) => sum + review.customer_rating, 0);
    return (total / reviews.length).toFixed(1);
  };

  const contextValue = {
    reviews,
    loading,
    error,
    fetchReviews,
    addReview,
    deleteReview,
    clearError,
    getReviewsByRating,
    getAverageRating,
  };

  return (
    <ReviewContext.Provider value={contextValue}>
      {children}
    </ReviewContext.Provider>
  );
};