// register.js
import React, { useState } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { Link, useNavigate } from "react-router-dom";

const Register = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    dob: "",
    address: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();

  const validateForm = () => {
    let isValid = true;
    const newErrors = {};

    if (!formData.fullName) {
      newErrors.fullName = "Full name is required.";
      isValid = false;
    }

    if (!formData.phone || !/^\d{10}$/.test(formData.phone)) {
      newErrors.phone = "Valid phone number is required (10 digits).";
      isValid = false;
    }

    if (!formData.dob) {
      newErrors.dob = "Date of birth is required.";
      isValid = false;
    }

    if (!formData.address) {
      newErrors.address = "Address is required.";
      isValid = false;
    }

    if (!formData.password) {
      newErrors.password = "Password is required.";
      isValid = false;
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters long.";
      isValid = false;
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Confirm password is required.";
      isValid = false;
    } else if (formData.confirmPassword !== formData.password) {
      newErrors.confirmPassword = "Passwords do not match.";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (validateForm()) {
      try {
        const { confirmPassword, ...registrationData } = formData; // Don't send confirmPassword
        const response = await fetch('http://localhost:5000/api/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(registrationData),
        });

        if (response.ok) {
          const data = await response.json();
          setSuccessMessage(data.message);
          setErrorMessage("");
          setFormData({ fullName: "", phone: "", dob: "", address: "", password: "", confirmPassword: "" });
          setErrors({});
        } else {
          const errorData = await response.json();
          setErrorMessage(errorData.message || "Registration failed.");
          setSuccessMessage("");
        }
      } catch (error) {
        console.error('Error registering user:', error);
        setErrorMessage("Failed to connect to the server.");
        setSuccessMessage("");
      }
    }
  };

  const handleLoginHereClick = () => {
    navigate('/login');
  };

  return (
    <>
      
      <div className="container my-5">
        <h2 className="text-center text-primary mb-4">Create an Account</h2>
        <div className="card mx-auto p-4 shadow-sm border-primary" style={{ maxWidth: "600px", backgroundColor: '#e0f7fa' }}>
          {successMessage && (
            <div className="alert alert-success text-center" role="alert">
              {successMessage}
            </div>
          )}
          {errorMessage && (
            <div className="alert alert-danger text-center" role="alert">
              {errorMessage}
            </div>
          )}
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label text-secondary">Full Name</label>
              <input
                type="text"
                className={`form-control border-info ${errors.fullName ? "is-invalid" : ""}`}
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
              />
              <div className="invalid-feedback text-danger">{errors.fullName}</div>
            </div>
            <div className="mb-3">
              <label className="form-label text-secondary">Phone Number</label>
              <input
                type="text"
                className={`form-control border-info ${errors.phone ? "is-invalid" : ""}`}
                name="phone"
                value={formData.phone}
                onChange={handleChange}
              />
              <div className="invalid-feedback text-danger">{errors.phone}</div>
            </div>
            <div className="mb-3">
              <label className="form-label text-secondary">Date of Birth</label>
              <input
                type="date"
                className={`form-control border-info ${errors.dob ? "is-invalid" : ""}`}
                name="dob"
                value={formData.dob}
                onChange={handleChange}
              />
              <div className="invalid-feedback text-danger">{errors.dob}</div>
            </div>
            <div className="mb-3">
              <label className="form-label text-secondary">Address</label>
              <textarea
                className={`form-control border-info ${errors.address ? "is-invalid" : ""}`}
                name="address"
                rows="3"
                value={formData.address}
                onChange={handleChange}
              ></textarea>
              <div className="invalid-feedback text-danger">{errors.address}</div>
            </div>
            <div className="mb-3">
              <label className="form-label text-secondary">Password</label>
              <input
                type="password"
                className={`form-control border-info ${errors.password ? "is-invalid" : ""}`}
                name="password"
                value={formData.password}
                onChange={handleChange}
              />
              <div className="invalid-feedback text-danger">{errors.password}</div>
            </div>
            <div className="mb-3">
              <label className="form-label text-secondary">Confirm Password</label>
              <input
                type="password"
                className={`form-control border-info ${errors.confirmPassword ? "is-invalid" : ""}`}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
              <div className="invalid-feedback text-danger">{errors.confirmPassword}</div>
            </div>
            <button type="submit" className="btn btn-primary w-100">
              Register
            </button>
          </form>
          <p className="mt-3 text-center text-secondary">
            Already have an account? <span className="text-primary" style={{ cursor: 'pointer' }} onClick={handleLoginHereClick}>Login here</span>.
          </p>
        </div>
      </div>
      
    </>
  );
};

export default Register;