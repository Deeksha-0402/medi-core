import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "./Navbar"; // Assuming Navbar is a separate component
import Footer from "./Footer";
import { Button } from 'react-bootstrap'; // Import Button from react-bootstrap

const DoctorDashboard = () => {
    const [availability, setAvailability] = useState(true); // true for "Available"
    const [unavailableUntil, setUnavailableUntil] = useState("");
    const [appointments, setAppointments] = useState([]);
    const navigate = useNavigate();
    const doctorId = localStorage.getItem('doctorId'); // Assuming doctorId is stored on login

    useEffect(() => {
        const role = localStorage.getItem("role");
        if (role !== "doctor" || !doctorId) {
            navigate("/login");
        } else {
            fetchDoctorAppointments();
            fetchDoctorAvailability(); // Fetch current availability when component mounts
        }
    }, [navigate, doctorId]);

    const fetchDoctorAppointments = async () => {
        try {
            // Modify this to fetch appointments for the logged-in doctor
            // This assumes your backend has an endpoint like /api/doctor/:doctorId/appointments
            const response = await fetch(`http://localhost:5000/api/doctor/${doctorId}/appointments`, {
                headers: {
                    "Content-Type": "application/json",
                },
            });
            if (response.ok) {
                const data = await response.json();
                setAppointments(data);
            } else {
                console.error("Failed to fetch doctor appointments");
                // Handle specific error messages from backend if available
            }
        } catch (error) {
            console.error("Error fetching doctor appointments:", error);
            // Provide user feedback for network or server issues
        }
    };

    const fetchDoctorAvailability = async () => {
        try {
            // Assuming you have an endpoint to get a single doctor by ID
            // e.g., GET /api/doctors/:id
            const response = await fetch(`http://localhost:5000/api/doctors/${doctorId}`);
            if (response.ok) {
                const data = await response.json();
                setAvailability(data.availabilityStatus === "Available");
                if (data.unavailableUntil) {
                    // Format date to 'YYYY-MM-DD' for input type="date"
                    setUnavailableUntil(new Date(data.unavailableUntil).toISOString().split('T')[0]);
                } else {
                    setUnavailableUntil("");
                }
            } else {
                console.error("Failed to fetch doctor availability");
                // Handle specific error messages from backend
            }
        } catch (error) {
            console.error("Error fetching doctor availability:", error);
            // User feedback for network or server issues
        }
    };

    const handleUpdateAvailability = async () => {
        const status = availability ? "Available" : "Unavailable";
        // Only send unavailableUntil if status is "Unavailable"
        const untilDate = availability ? null : (unavailableUntil || null); // Ensure it's null if not set

        try {
            // Assuming your backend has a PUT endpoint like /api/doctors/:id/availability
            const response = await fetch(`http://localhost:5000/api/doctors/${doctorId}/availability`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    availabilityStatus: status,
                    unavailableUntil: untilDate,
                }),
            });

            if (response.ok) {
                alert("Availability updated successfully!");
                // Re-fetch availability to ensure UI is in sync with backend,
                // or update state directly if response contains updated data
                fetchDoctorAvailability();
            } else {
                const errorData = await response.json();
                alert(`Failed to update availability: ${errorData.message || 'Unknown error'}`);
                console.error("Failed to update availability:", errorData);
            }
        } catch (error) {
            console.error("Error updating availability:", error);
            alert("An error occurred while updating availability. Please check your connection.");
        }
    };


    const handleStatusChange = async (appointmentId, newStatus) => {
        try {
            // Assuming your backend has a PUT endpoint like /api/doctor/appointments/:id/status
            const response = await fetch(`http://localhost:5000/api/doctor/appointments/${appointmentId}/status`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ status: newStatus }),
            });
            if (response.ok) {
                setAppointments((prevAppointments) =>
                    prevAppointments.map((appointment) =>
                        appointment.id === appointmentId ? { ...appointment, status: newStatus } : appointment
                    )
                );
            } else {
                const errorData = await response.json();
                console.error("Failed to update appointment status:", errorData.message || 'Unknown error');
                alert(`Failed to update status: ${errorData.message || 'Unknown error'}`);
            }
        } catch (error) {
            console.error("Error updating appointment status:", error);
            alert("An error occurred while updating appointment status.");
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("role");
        localStorage.removeItem("doctorId"); // Clear doctorId on logout
        alert("Logged out successfully!");
        navigate("/");
    };

    const handleAvailabilityChange = (e) => {
        setAvailability(e.target.checked);
        if (e.target.checked) {
            setUnavailableUntil(""); // Clear date if becoming available
        }
    };

    const handleUnavailableUntilChange = (e) => {
        setUnavailableUntil(e.target.value);
    };

    return (
        <>
            {/* Navbar component (assuming it's defined elsewhere and handles logout) */}
            <nav className="navbar navbar-expand-lg navbar-light bg-info shadow">
                <div className="container-fluid">
                    <a className="navbar-brand text-white fw-bold" href="/doctor-dashboard">
                        Medicare
                    </a>
                    <button className="btn btn-outline-light" onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            </nav>

            <div className="container my-4">
                <h2 className="text-center text-info mb-4">Your Appointments</h2>
                <table className="table table-bordered table-hover">
                    <thead className="table-info">
                        <tr>
                            <th>Patient Name</th>
                            <th>Service</th>
                            <th>Date</th>
                            <th>Time</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {appointments.map((appointment) => (
                            <tr key={appointment.id}>
                                <td>{appointment.patientName}</td>
                                <td>{appointment.service}</td>
                                {/* Ensure the date is formatted correctly for display */}
                                <td>{new Date(appointment.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</td>
                                {/* Ensure this matches your backend field, e.g., 'timeSlot' or 'time' */}
                                <td>{appointment.timeSlot || appointment.time}</td>
                                <td>
                                    <select
                                        className="form-select"
                                        value={appointment.status}
                                        onChange={(e) => handleStatusChange(appointment.id, e.target.value)}
                                    >
                                        <option value="Pending">Pending</option>
                                        <option value="Confirmed">Confirmed</option>
                                        <option value="Completed">Completed</option>
                                    </select>
                                </td>
                            </tr>
                        ))}
                        {appointments.length === 0 && (
                            <tr>
                                <td colSpan="5" className="text-center text-muted">
                                    No appointments scheduled yet.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>

                <div className="mt-4 border p-3 rounded shadow-sm">
                    <h4 className="text-info">Set Your Availability</h4>
                    <div className="form-check">
                        <input
                            className="form-check-input"
                            type="checkbox"
                            checked={availability}
                            onChange={handleAvailabilityChange}
                            id="availabilityCheckbox"
                        />
                        <label className="form-check-label" htmlFor="availabilityCheckbox">
                            Available
                        </label>
                    </div>

                    {!availability && (
                        <div className="mt-3">
                            <label htmlFor="unavailableUntil" className="form-label">
                                Unavailable Until:
                            </label>
                            <input
                                type="date"
                                className="form-control"
                                id="unavailableUntil"
                                value={unavailableUntil}
                                onChange={handleUnavailableUntilChange}
                            />
                        </div>
                    )}
                    <Button
                        variant="primary"
                        className="mt-3"
                        onClick={handleUpdateAvailability}
                    >
                        Update Availability
                    </Button>
                </div>
            </div>

            {/* Footer component (assuming it's defined elsewhere) */}
            <Footer />
        </>
    );
};

export default DoctorDashboard;