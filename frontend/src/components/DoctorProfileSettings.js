import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

// Import Nav and Footer components (adjust path if needed)
import Nav from './Nav.js';
import Footer from './Footer.js';

const DoctorProfileSettings = () => {
    const [profileData, setProfileData] = useState({
        name: "", // Corresponds to 'name' in Doctor schema
        specialty: "", // Corresponds to 'specialty' in Doctor schema
        phone: "", // Corresponds to 'phone' in Doctor schema
        email: "", // Corresponds to 'email' in Doctor schema
        availabilityStatus: "Available", // Added for doctor's availability
        unavailableUntil: null, // Added for doctor's availability
    });
    const [availabilityTempDate, setAvailabilityTempDate] = useState(""); // For date input control
    const [profileErrors, setProfileErrors] = useState({});
    const [isEditing, setIsEditing] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const doctorId = localStorage.getItem('doctorId'); // Assuming doctorId is stored here
        if (!doctorId) {
            navigate('/login'); // Redirect to login if doctorId is not found
            return;
        }

        const fetchDoctorProfile = async () => {
            try {
                // Fetch doctor's details including availability
                const response = await axios.get(`http://localhost:5000/api/doctors/${doctorId}`);
                if (response.status !== 200) {
                    throw new Error(`Failed to fetch doctor profile: ${response.status}`);
                }
                const { name, specialty, phone, email, availabilityStatus, unavailableUntil } = response.data;

                setProfileData({
                    name: name || "",
                    specialty: specialty || "",
                    phone: phone || "",
                    email: email || "",
                    availabilityStatus: availabilityStatus || "Available",
                    unavailableUntil: unavailableUntil ? new Date(unavailableUntil) : null,
                });
                // Set temporary date for input if unavailable
                if (unavailableUntil) {
                    setAvailabilityTempDate(new Date(unavailableUntil).toISOString().substring(0, 10));
                }
            } catch (error) {
                console.error("Error fetching doctor profile data:", error);
                alert("Failed to load doctor profile data. Please try again later.");
                // Optionally navigate back to a dashboard or login
                navigate('/doctor-dashboard'); // Or '/login'
            }
        };

        fetchDoctorProfile();
    }, [navigate]);

    const handleProfileInputChange = (e) => {
        const { name, value } = e.target;
        setProfileData({ ...profileData, [name]: value });
    };

    const handleAvailabilityChange = (e) => {
        const status = e.target.value;
        setProfileData(prevData => ({
            ...prevData,
            availabilityStatus: status,
            unavailableUntil: status === "Available" ? null : prevData.unavailableUntil // Clear date if becoming available
        }));
        if (status === "Available") {
            setAvailabilityTempDate(""); // Clear date input
        }
    };

    const handleUnavailableUntilChange = (e) => {
        const dateString = e.target.value;
        setAvailabilityTempDate(dateString);
        setProfileData(prevData => ({
            ...prevData,
            unavailableUntil: dateString ? new Date(dateString) : null
        }));
    };

    const validateProfile = () => {
        const errors = {};
        let isValid = true;

        if (!profileData.name.trim()) {
            errors.name = "Full name is required.";
            isValid = false;
        }
        if (!profileData.specialty.trim()) {
            errors.specialty = "Specialization is required.";
            isValid = false;
        }
        if (!profileData.phone.match(/^\d{10}$/)) {
            errors.phone = "Enter a valid 10-digit phone number.";
            isValid = false;
        }
        if (!profileData.email.match(/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/)) {
            errors.email = "Enter a valid email address.";
            isValid = false;
        }

        setProfileErrors(errors);
        return isValid;
    };

    const enableEdit = () => {
        setIsEditing(true);
    };

    const handleSaveClick = async (e) => {
        e.preventDefault();
        if (validateProfile()) {
            const doctorId = localStorage.getItem('doctorId');
            try {
                // Combine profile and availability updates into one PUT request
                const response = await axios.put(`http://localhost:5000/api/doctors/${doctorId}/availability`, {
                    name: profileData.name,
                    specialty: profileData.specialty,
                    phone: profileData.phone,
                    email: profileData.email,
                    availabilityStatus: profileData.availabilityStatus,
                    unavailableUntil: profileData.unavailableUntil,
                });
                if (response.status !== 200) {
                    throw new Error(`Failed to update profile: ${response.status}`);
                }
                alert("Doctor profile and availability updated successfully.");
                setIsEditing(false); // Go back to view mode
                // Re-fetch data to ensure UI is consistent with backend
                // window.location.reload(); // Or call fetchDoctorProfile() again if more granular control is needed
            } catch (error) {
                console.error("Error updating doctor profile:", error);
                alert("Failed to update doctor profile. Please try again.");
            }
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('doctorId'); // Clear doctorId from localStorage
        navigate('/login');
    };

    return (
        <>
            {/* Nav component for doctor, profile click action handled internally if already on profile page */}
            <Nav onLogout={handleLogout} userRole="doctor" />
            <div className="container my-5">
                <h2 className="text-primary">Doctor Profile Settings</h2>
                <p>Manage your professional information and availability.</p>

                <div className="row">
                    <div className="col-md-8 offset-md-2"> {/* Centering the content */}
                        <div className="card p-4 position-relative shadow-sm">
                            <h4 className="mb-0">Profile Information & Availability</h4>
                            {!isEditing && (
                                <button
                                    type="button"
                                    className="btn btn-sm btn-outline-primary position-absolute top-0 end-0 m-2"
                                    onClick={enableEdit}
                                >
                                    Edit
                                </button>
                            )}
                            <hr />
                            <form onSubmit={handleSaveClick}>
                                <div className="mb-3">
                                    <label className="form-label">Full Name</label>
                                    <input
                                        type="text"
                                        className={`form-control ${profileErrors.name ? "is-invalid" : ""}`}
                                        name="name"
                                        value={profileData.name}
                                        onChange={handleProfileInputChange}
                                        placeholder="Enter full name"
                                        readOnly={!isEditing}
                                    />
                                    <div className="invalid-feedback">{profileErrors.name}</div>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Specialization</label>
                                    <input
                                        type="text"
                                        className={`form-control ${profileErrors.specialty ? "is-invalid" : ""}`}
                                        name="specialty"
                                        value={profileData.specialty}
                                        onChange={handleProfileInputChange}
                                        placeholder="Enter specialization"
                                        readOnly={!isEditing}
                                    />
                                    <div className="invalid-feedback">{profileErrors.specialty}</div>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Phone Number</label>
                                    <input
                                        type="text"
                                        className={`form-control ${profileErrors.phone ? "is-invalid" : ""}`}
                                        name="phone"
                                        value={profileData.phone}
                                        onChange={handleProfileInputChange}
                                        placeholder="Enter phone number"
                                        readOnly={!isEditing}
                                    />
                                    <div className="invalid-feedback">{profileErrors.phone}</div>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Email</label>
                                    <input
                                        type="email"
                                        className={`form-control ${profileErrors.email ? "is-invalid" : ""}`}
                                        name="email"
                                        value={profileData.email}
                                        onChange={handleProfileInputChange}
                                        placeholder="Enter email address"
                                        readOnly={!isEditing}
                                    />
                                    <div className="invalid-feedback">{profileErrors.email}</div>
                                </div>

                                {/* Availability Status */}
                                <div className="mb-3">
                                    <label className="form-label">Availability Status</label>
                                    <select
                                        className="form-select"
                                        name="availabilityStatus"
                                        value={profileData.availabilityStatus}
                                        onChange={handleAvailabilityChange}
                                        disabled={!isEditing}
                                    >
                                        <option value="Available">Available</option>
                                        <option value="Unavailable">Unavailable</option>
                                    </select>
                                </div>

                                {/* Unavailable Until Date (conditionally rendered) */}
                                {profileData.availabilityStatus === "Unavailable" && (
                                    <div className="mb-3">
                                        <label className="form-label">Unavailable Until</label>
                                        <input
                                            type="date"
                                            className="form-control"
                                            value={availabilityTempDate}
                                            onChange={handleUnavailableUntilChange}
                                            disabled={!isEditing}
                                        />
                                    </div>
                                )}

                                {isEditing && (
                                    <button type="submit" className="btn btn-primary mt-3" style={{ width: '150px' }}>
                                        Save Changes
                                    </button>
                                )}
                            </form>
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </>
    );
};

export default DoctorProfileSettings;