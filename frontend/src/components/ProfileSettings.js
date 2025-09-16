import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

// Import Nav and Footer components
import Nav from './Nav.js'; // Explicit file extension
import Footer from './Footer.js'; // Explicit file extension

const ProfileSettings = () => {
    const [profileData, setProfileData] = useState({
        fullName: "",
        phoneNumber: "",
        dateOfBirth: "",
        address: "",
    });
    const [passwordData, setPasswordData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmNewPassword: "",
    });
    const [profileErrors, setProfileErrors] = useState({});
    const [passwordErrors, setPasswordErrors] = useState({}); // Define passwordErrors state
    const [isEditing, setIsEditing] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const patientId = localStorage.getItem('patientId');
        if (!patientId) {
            navigate('/login');
            return;
        }

        const fetchProfileData = async () => {
            try {
                const response = await axios.get(`http://localhost:5000/api/patients/${patientId}`);
                if (response.status !== 200) {
                    throw new Error(`Failed to fetch profile: ${response.status}`);
                }
                const { fullName, phone, dob, address } = response.data;
                setProfileData({
                    fullName,
                    phoneNumber: phone || "",
                    dateOfBirth: dob ? dob.substring(0, 10) : "",
                    address: address || "",
                });
            } catch (error) {
                console.error("Error fetching profile data:", error);
                alert("Failed to load profile data. Please try again later.");
                navigate('/login');
            }
        };

        fetchProfileData();
    }, [navigate]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setProfileData({ ...profileData, [name]: value });
    };

    const validateProfile = () => {
        const errors = {};
        let isValid = true;

        if (!profileData.fullName.trim()) {
            errors.fullName = "Full name is required.";
            isValid = false;
        }
        if (!profileData.phoneNumber.match(/^\d{10}$/)) {
            errors.phoneNumber = "Enter a valid 10-digit phone number.";
            isValid = false;
        }
        if (!profileData.dateOfBirth) {
            errors.dateOfBirth = "Date of birth is required.";
            isValid = false;
        }
        if (!profileData.address.trim()) {
            errors.address = "Address is required.";
            isValid = false;
        }

        setProfileErrors(errors);
        return isValid;
    };

    const validatePassword = () => { // Define validatePassword function
        const errors = {};
        let isValid = true;

        if (!passwordData.currentPassword) {
            errors.currentPassword = "Current password is required.";
            isValid = false;
        }
        if (!passwordData.newPassword) {
            errors.newPassword = "New password is required.";
            isValid = false;
        }
        if (passwordData.newPassword !== passwordData.confirmNewPassword) {
            errors.confirmNewPassword = "Passwords do not match.";
            isValid = false;
        }

        setPasswordErrors(errors);
        return isValid;
    };

    const enableEdit = () => {
        setIsEditing(true);
    };

    const handleSaveClick = async (e) => {
        e.preventDefault();
        if (validateProfile()) {
            const patientId = localStorage.getItem('patientId');
            try {
                const response = await axios.put(`http://localhost:5000/api/patients/${patientId}`, {
                    fullName: profileData.fullName,
                    phone: profileData.phoneNumber,
                    dob: profileData.dateOfBirth,
                    address: profileData.address,
                });
                if (response.status !== 200) {
                    throw new Error(`Failed to update profile: ${response.status}`);
                }
                alert("Profile updated successfully.");
                setIsEditing(false); // Go back to view mode
            } catch (error) {
                console.error("Error updating profile:", error);
                alert("Failed to update profile. Please try again.");
            }
        }
    };

    const handlePasswordUpdate = async (e) => {
        e.preventDefault();
        if (validatePassword()) { // Use validatePassword
            const patientId = localStorage.getItem('patientId');
            try {
                const response = await axios.put(`http://localhost:5000/api/patients/${patientId}/change-password`, {
                    currentPassword: passwordData.currentPassword, // Use passwordData
                    newPassword: passwordData.newPassword,     // Use passwordData
                });
                if (response.status !== 200) {
                    throw new Error(`Failed to update password: ${response.status}`);
                }
                if (response.data.message === "Password updated successfully!") {
                    alert("Password updated successfully.");
                    setPasswordData({ currentPassword: "", newPassword: "", confirmNewPassword: "" }); // Use setPasswordData
                } else {
                    alert(response.data.message || "Failed to update password. Please check your current password.");
                }
            } catch (error) {
                console.error("Error updating password:", error);
                alert("Failed to update password.");
            }
        }
    };

    const handleAccountDeletion = async () => {
        if (window.confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
            const patientId = localStorage.getItem('patientId');
            try {
                const response = await axios.delete(`http://localhost:5000/api/patients/${patientId}`);
                if (response.status !== 200) {
                    throw new Error(`Failed to delete account: ${response.status}`);
                }
                localStorage.removeItem('patientId');
                navigate('/login');
                alert("Account deleted successfully.");
            } catch (error) {
                console.error("Error deleting account:", error);
                alert("Failed to delete account.");
            }
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('patientId');
        navigate('/login');
    };

    return (
        <>
            <Nav onLogout={handleLogout} />
            <div className="container my-5">
                <h2 className="text-primary">Profile Settings</h2>
                <p>Manage your account settings.</p>

                <div className="row">
                    {/* Profile Settings */}
                    <div className="col-md-6">
                        <div className="card p-4 position-relative">
                            <h4 className="mb-0">Profile Information</h4>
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
                            <div className="mb-3">
                                <label className="form-label">Full Name</label>
                                <input
                                    type="text"
                                    className={`form-control ${profileErrors.fullName ? "is-invalid" : ""}`}
                                    name="fullName"
                                    value={profileData.fullName}
                                    onChange={handleInputChange}
                                    placeholder="Enter your full name"
                                    readOnly={!isEditing}
                                />
                                <div className="invalid-feedback">{profileErrors.fullName}</div>
                            </div>
                            <div className="mb-3">
                                <label className="form-label">Phone Number</label>
                                <input
                                    type="text"
                                    className={`form-control ${profileErrors.phoneNumber ? "is-invalid" : ""}`}
                                    name="phoneNumber"
                                    value={profileData.phoneNumber}
                                    onChange={handleInputChange}
                                    placeholder="Enter your phone number"
                                    readOnly={!isEditing}
                                />
                                <div className="invalid-feedback">{profileErrors.phoneNumber}</div>
                            </div>
                            <div className="mb-3">
                                <label className="form-label">Date of Birth</label>
                                <input
                                    type="date"
                                    className={`form-control ${profileErrors.dateOfBirth ? "is-invalid" : ""}`}
                                    name="dateOfBirth"
                                    value={profileData.dateOfBirth}
                                    onChange={handleInputChange}
                                    readOnly={!isEditing}
                                />
                                <div className="invalid-feedback">{profileErrors.dateOfBirth}</div>
                            </div>
                            <div className="mb-3">
                                <label className="form-label">Address</label>
                                <textarea
                                    className={`form-control ${profileErrors.address ? "is-invalid" : ""}`}
                                    name="address"
                                    value={profileData.address}
                                    onChange={handleInputChange}
                                    placeholder="Enter your address"
                                    readOnly={!isEditing}
                                ></textarea>
                                <div className="invalid-feedback">{profileErrors.address}</div>
                            </div>
                            {isEditing && (
                                <button type="button" className="btn btn-primary btn-sm" onClick={handleSaveClick} style={{ width: '120px' }}>
                                    Save Changes
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Change Password */}
                    <div className="col-md-6">
                        <form onSubmit={handlePasswordUpdate} className="mb-4">
                            <div className="card p-4">
                                <h4>Change Password</h4>
                                <div className="mb-3">
                                    <label className="form-label">Current Password</label>
                                    <input
                                        type="password"
                                        className={`form-control ${passwordErrors.currentPassword ? "is-invalid" : ""}`}
                                        value={passwordData.currentPassword}
                                        onChange={(e) =>
                                            setPasswordData({ ...passwordData, currentPassword: e.target.value })
                                        }
                                        placeholder="Enter your current password"
                                    />
                                    <div className="invalid-feedback">{passwordErrors.currentPassword}</div>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">New Password</label>
                                    <input
                                        type="password"
                                        className={`form-control ${passwordErrors.newPassword ? "is-invalid" : ""}`}
                                        value={passwordData.newPassword}
                                        onChange={(e) =>
                                            setPasswordData({ ...passwordData, newPassword: e.target.value })
                                        }
                                        placeholder="Enter your new password"
                                    />
                                    <div className="invalid-feedback">{passwordErrors.newPassword}</div>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Confirm New Password</label>
                                    <input
                                        type="password"
                                        className={`form-control ${passwordErrors.confirmNewPassword ? "is-invalid" : ""}`}
                                        value={passwordData.confirmNewPassword}
                                        onChange={(e) =>
                                            setPasswordData({
                                                ...passwordData,
                                                confirmNewPassword: e.target.value,
                                            })
                                        }
                                        placeholder="Confirm your new password"
                                    />
                                    <div className="invalid-feedback">{passwordErrors.confirmNewPassword}</div>
                                </div>
                                <button type="submit" className="btn btn-primary btn-sm" style={{ width: '150px' }}>
                                    Update Password
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Delete Account */}
                <div className="card p-4">
                    <h4>Delete Account</h4>
                    <p className="text-danger">
                        Once you delete your account, there is no going back. Please be certain.
                    </p>
                    <button
                        className="btn btn-danger"
                        onClick={handleAccountDeletion}
                        style={{ width: '150px' }}
                    >
                        Delete Account
                    </button>
                </div>
            </div>
            <Footer />
        </>
    );
};

export default ProfileSettings;