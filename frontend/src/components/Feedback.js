import React, { useState, useEffect } from "react";
import { FaStar, FaUser, FaSmile } from 'react-icons/fa';

const Feedback = () => {
  // Keeping the state as provided by the user
  const [feedback, setFeedback] = useState({ name: "", rating: "", review: "" });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [satisfactionRate, setSatisfactionRate] = useState(0);
  const [allFeedback, setAllFeedback] = useState([]); // State to store all feedback
  const backendUrl = 'http://localhost:5000'; // Define backend URL for consistency

  // Function to fetch feedback statistics
  const fetchFeedbackStats = async () => {
    try {
      const responseStats = await fetch(`${backendUrl}/api/feedback-stats`);
      if (responseStats.ok) {
        const data = await responseStats.json();
        setAverageRating(data.averageRating || 0);
        setTotalReviews(data.totalReviews || 0);
        setSatisfactionRate(data.satisfactionRate || 0);
      } else {
        console.error('Failed to fetch feedback stats.');
      }
    } catch (error) {
      console.error('Error fetching feedback stats:', error);
    }
  };

  // Function to fetch all feedback
  const fetchAllFeedback = async () => {
    try {
      // This endpoint is now handled by the GET /api/feedback in server.js
      const feedbackResponse = await fetch(`${backendUrl}/api/feedback`);
      if (feedbackResponse.ok) {
        const feedbackData = await feedbackResponse.json();
        setAllFeedback(feedbackData);
      } else {
        console.error('Failed to fetch all feedback.');
      }
    } catch (error) {
      console.error('Error fetching all feedback:', error);
    }
  };

  useEffect(() => {
    // Fetch initial data when the component mounts
    fetchFeedbackStats();
    fetchAllFeedback();
  }, []); // Empty dependency array means this runs once on mount

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmissionError(""); // Clear previous errors

    // Basic client-side validation
    if (!feedback.name.trim() || !feedback.rating || !feedback.review.trim()) {
      setSubmissionError('Please fill in all fields.');
      return;
    }

    try {
      // Changed endpoint from '/api/submit-feedback' to '/api/feedback' to match server.js POST endpoint
      // Explicitly map 'review' to 'comment' to match your backend feedbackSchema
      const payload = {
        name: feedback.name,
        // The 'email' field is present in your server.js feedbackSchema but not in this component's state.
        // If email is a required field on the backend, submission might fail without it.
        rating: feedback.rating,
        comment: feedback.review, // Map frontend 'review' to backend 'comment'
      };

      const response = await fetch(`${backendUrl}/api/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload), // Send the modified payload
      });

      if (response.status === 201) { // Check for 201 Created status, as sent by server.js on success
        setIsSubmitted(true);
        setSubmissionError("");
        setTimeout(() => setIsSubmitted(false), 3000);

        // Re-fetch stats and all feedback to update the UI immediately
        fetchFeedbackStats();
        fetchAllFeedback();

        setFeedback({ name: "", rating: "", review: "" }); // Clear form
      } else {
        const errorData = await response.json();
        setSubmissionError(errorData.message || "Failed to submit feedback.");
      }
    } catch (error) {
      console.error('Error submitting feedback:', error);
      // More specific error message for network/server connection issues
      setSubmissionError("Failed to connect to the server. Please ensure the backend is running and accessible.");
    }
  };

  return (
    <>

      <div className="container my-5">
        <h2 className="text-center text-primary mb-4">Feedback</h2>
        <div className="row text-center my-4">
          <div className="col-md-4">
            <FaUser size={40} className="text-primary" />
            <h5 className="text-info">Average Rating</h5>
            <p className="text-primary">{averageRating.toFixed(1)}</p>
          </div>
          <div className="col-md-4">
            <FaStar size={40} className="text-primary" />
            <h5 className="text-info">Total Reviews</h5>
            <p className="text-primary">{totalReviews}</p>
          </div>
          <div className="col-md-4">
            <FaSmile size={40} className="text-primary" />
            <h5 className="text-info">Satisfaction Rate</h5>
            <p className="text-primary">{satisfactionRate.toFixed(0)}%</p>
          </div>
        </div>
        <div className="card mx-auto p-4 shadow-sm border-primary" style={{ maxWidth: "600px", backgroundColor: '#e0f7fa' }}>
          <h4 className="text-center text-primary">Share Your Experience</h4>
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label text-secondary">Your Name</label>
              <input
                type="text"
                className="form-control border-info"
                value={feedback.name}
                onChange={(e) => setFeedback({ ...feedback, name: e.target.value })}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label text-secondary">Rating</label>
              <select
                className="form-select border-info"
                value={feedback.rating}
                onChange={(e) => setFeedback({ ...feedback, rating: parseInt(e.target.value) })}
                required
              >
                <option value="">Choose...</option>
                <option value="1" className="text-secondary">1 - Poor</option>
                <option value="2" className="text-secondary">2 - Fair</option>
                <option value="3" className="text-secondary">3 - Good</option>
                <option value="4" className="text-secondary">4 - Very Good</option>
                <option value="5" className="text-secondary">5 - Excellent</option>
              </select>
            </div>
            <div className="mb-3">
              <label className="form-label text-secondary">Your Review</label>
              <textarea
                className="form-control border-info"
                rows="3"
                value={feedback.review}
                onChange={(e) => setFeedback({ ...feedback, review: e.target.value })}
                required
              ></textarea>
            </div>
            <button type="submit" className="btn btn-primary w-100">
              Submit Review
            </button>
          </form>
        </div>
        {isSubmitted && (
          <div className="alert alert-success mt-3 text-center">
            Feedback submitted!
          </div>
        )}
        {submissionError && (
          <div className="alert alert-danger mt-3 text-center">
            {submissionError}
          </div>
        )}

        {/* Display All Feedback */}
        <div className="mt-4">
          <h4 className="text-center text-info mb-2" style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
            What Customers Say
          </h4>
          <div className="row g-4">
            {allFeedback.length > 0 ? (
              // Iterate through allFeedback to display each item
              allFeedback.map((item, index) => (
                <div key={index} className="col-md-6 col-lg-4">
                  <div className="card h-100 shadow-sm border-0 bg-light rounded-3">
                    <div className="card-body p-4">
                      <h5 className="card-title mb-2" style={{ fontSize: '1.1rem', color: '#2c3e50' }}>
                        {item.name}
                      </h5>
                      <div className="mb-2">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <FaStar
                            key={i}
                            size={18}
                            className={i < item.rating ? "text-warning" : "text-gray-300"}
                          />
                        ))}
                      </div>
                      <p className="card-text" style={{ fontSize: '0.95rem', color: '#555' }}>
                        {item.comment} {/* Display item.comment as that's what's saved in the backend */}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-12 text-center text-muted py-5">
                <p style={{ fontSize: '1rem' }}>No reviews yet.</p>
              </div>
            )}
          </div>
        </div>

      </div>

    </>
  );
};

export default Feedback;