// frontend/src/components/Login.js
import React, { useState } from "react";
import { useNavigate } from 'react-router-dom';
import Footer from "./Footer"; // Import the Footer component

const Login = () => {
    const [activeTab, setActiveTab] = useState("patient");
    const [formData, setFormData] = useState({ id: "", password: "", name: "" }); // Added 'name' to formData
    const [errors, setErrors] = useState({ id: "", password: "", name: "" }); // Added 'name' to errors
    const [loginError, setLoginError] = useState("");
    const navigate = useNavigate();

    const handleTabChange = (tab) => {
        setActiveTab(tab);
        setFormData({ id: "", password: "", name: "" }); // Reset name as well
        setErrors({ id: "", password: "", name: "" }); // Reset name error
        setLoginError("");
    };

    const validateForm = () => {
        let isValid = true;
        const newErrors = { id: "", password: "", name: "" };

        if (!formData.id) {
            newErrors.id = "ID is required.";
            isValid = false;
        }

        if (!formData.password) {
            newErrors.password = "Password is required.";
            isValid = false;
        }

        // Validate doctor name only when the doctor tab is active
        // if (activeTab === "doctor" && !formData.name) {
        //     newErrors.name = "Doctor Name is required.";
        //     isValid = false;
        // }

        setErrors(newErrors);
        return isValid;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (validateForm()) {
            try {
                const response = await fetch('http://localhost:5000/api/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ ...formData, role: activeTab }),
                });

                if (response.ok) {
                    const data = await response.json();
                    setLoginError("");
                    localStorage.setItem('role', data.role); // Store the role in local storage
                    alert(`Logged in as ${data.role.toUpperCase()}!`);
                    if (data.role === 'patient') {
                        localStorage.setItem('patientId', formData.id); // Store patient ID
                        navigate('/patient-dashboard');
                    } else if (data.role === 'doctor') {
                        localStorage.setItem('doctorId', formData.id); // Store doctor ID
                        navigate('/doctor-dashboard');
                    } else if (data.role === 'admin') {
                        localStorage.setItem('adminId', formData.id);
                        navigate('/admin-dashboard'); // Assuming you have an admin dashboard
                    }
                } else {
                    const errorData = await response.json();
                    setLoginError(errorData.message || "Invalid credentials.");
                }
            } catch (error) {
                console.error('Error logging in:', error);
                setLoginError("Failed to connect to the server.");
            }
        }
    };
    

    return (
        <>
            
            <div className="container my-5">
                <h2 className="text-center text-primary mb-4">Login</h2>
                <div className="card mx-auto p-4 shadow-sm border-primary" style={{ maxWidth: "600px", backgroundColor: '#e0f7fa' }}>
                    <ul className="nav nav-tabs nav-fill border-bottom border-info">
                        <li className="nav-item">
                            <button
                                className={`nav-link ${activeTab === "patient" ? "active bg-primary text-white" : "text-info"}`}
                                onClick={() => handleTabChange("patient")}
                                style={{ border: 'none' }}
                            >
                                Patient
                            </button>
                        </li>
                        <li className="nav-item">
                            <button
                                className={`nav-link ${activeTab === "doctor" ? "active bg-primary text-white" : "text-info"}`}
                                onClick={() => handleTabChange("doctor")}
                                style={{ border: 'none' }}
                            >
                                Doctor
                            </button>
                        </li>
                        <li className="nav-item">
                            <button
                                className={`nav-link ${activeTab === "admin" ? "active bg-primary text-white" : "text-info"}`}
                                onClick={() => handleTabChange("admin")}
                                style={{ border: 'none' }}
                            >
                                Admin
                            </button>
                        </li>
                    </ul>
                    <div className="tab-content p-3">
                        <div className={`tab-pane fade ${activeTab === "patient" ? "show active" : ""}`}>
                            <form onSubmit={handleSubmit}>
                                {loginError && <div className="alert alert-danger mt-3 text-center">{loginError}</div>}
                                <div className="mb-3">
                                    <label className="form-label text-secondary">Patient ID</label>
                                    <input
                                        type="text"
                                        className={`form-control border-info ${errors.id ? "is-invalid" : ""}`}
                                        value={formData.id}
                                        onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                                    />
                                    <div className="invalid-feedback text-danger">{errors.id}</div>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label text-secondary">Password</label>
                                    <input
                                        type="password"
                                        className={`form-control border-info ${errors.password ? "is-invalid" : ""}`}
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    />
                                    <div className="invalid-feedback text-danger">{errors.password}</div>
                                </div>
                                <button type="submit" className="btn btn-primary w-100">
                                    Login
                                </button>
                                <p className="mt-3 text-center text-secondary">
                                    New user? <a href="/register" className="text-primary">Register</a>
                                </p>
                            </form>
                        </div>
                        <div className={`tab-pane fade ${activeTab === "doctor" ? "show active" : ""}`}>
                            <form onSubmit={handleSubmit}>
                                {loginError && <div className="alert alert-danger mt-3 text-center">{loginError}</div>}
                                <div className="mb-3">
                                    <label className="form-label text-secondary">Doctor ID</label>
                                    <input
                                        type="text"
                                        className={`form-control border-info ${errors.id ? "is-invalid" : ""}`}
                                        value={formData.id}
                                        onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                                    />
                                    <div className="invalid-feedback text-danger">{errors.id}</div>
                                </div>
                                {/* <div className="mb-3">
                                    <label className="form-label text-secondary">Doctor Name</label>
                                    <input
                                        type="text"
                                        className={`form-control border-info ${errors.name ? "is-invalid" : ""}`}
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    />
                                    <div className="invalid-feedback text-danger">{errors.name}</div>
                                </div> */}
                                <div className="mb-3">
                                    <label className="form-label text-secondary">Password</label>
                                    <input
                                        type="password"
                                        className={`form-control border-info ${errors.password ? "is-invalid" : ""}`}
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    />
                                    <div className="invalid-feedback text-danger">{errors.password}</div>
                                </div>
                                <button type="submit" className="btn btn-primary w-100">
                                    Login
                                </button>
                            </form>
                        </div>
                        <div className={`tab-pane fade ${activeTab === "admin" ? "show active" : ""}`}>
                            <form onSubmit={handleSubmit}>
                                {loginError && <div className="alert alert-danger mt-3 text-center">{loginError}</div>}
                                <div className="mb-3">
                                    <label className="form-label text-secondary">Admin ID</label>
                                    <input
                                        type="text"
                                        className={`form-control border-info ${errors.id ? "is-invalid" : ""}`}
                                        value={formData.id}
                                        onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                                    />
                                    <div className="invalid-feedback text-danger">{errors.id}</div>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label text-secondary">Password</label>
                                    <input
                                        type="password"
                                        className={`form-control border-info ${errors.password ? "is-invalid" : ""}`}
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    />
                                    <div className="invalid-feedback text-danger">{errors.password}</div>
                                </div>
                                <button type="submit" className="btn btn-primary w-100">
                                    Login
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
            
        </>
    );
};

export default Login;