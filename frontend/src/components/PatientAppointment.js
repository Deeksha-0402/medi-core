import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Footer from "./Footer"; // Assuming you have a Footer component

const PatientAppointment = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAllAppointments = async () => {
      // In a real application, you'd implement robust admin role verification here.
      // For demonstration, we're assuming this component is accessible by an admin.
      const userRole = localStorage.getItem("role");
      if (userRole !== "admin") {
        console.error("Access Denied: User is not authorized to view all appointments.");
        navigate("/login"); // Redirect unauthorized users
        return;
      }

      try {
        setLoading(true);
        // Call the new backend endpoint to get ALL appointments, which combines data
        // from both 'Appointment' and 'BookAppointment' collections.
        const response = await axios.get("http://localhost:5000/api/all-patient-appointments");
        setAppointments(response.data);
      } catch (err) {
        setError("Failed to load all appointments. Please ensure the backend is running and the API endpoint is available.");
        console.error("Error fetching all appointments:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllAppointments();
  }, [navigate]); // navigate is included in the dependency array to satisfy ESLint

  const handleLogout = () => {
    // Clear all relevant authentication tokens/info from localStorage upon logout
    localStorage.removeItem("role");
    localStorage.removeItem("id");
    localStorage.removeItem("name");
    // Consider replacing with a more modern notification (e.g., toast)
    // alert("Logged out successfully");
    navigate("/login"); // Redirect to the login page
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-lg text-info">Loading all appointments...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-lg text-danger">{error}</p>
      </div>
    );
  }

  return (
    <>
      {/* Navbar: Styled for an Admin Dashboard */}
      <nav className="navbar navbar-expand-lg navbar-light bg-info shadow">
        <div className="container-fluid">
          {/* Link to Admin Dashboard */}
          <a className="navbar-brand text-white fw-bold" href="/admin-dashboard">
            Admin Dashboard
          </a>
          <button className="btn btn-outline-light" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      <div className="container my-4">
        {/* Page Title for the Admin View */}
        <h2 className="text-center text-info mb-4">All Patient Appointments</h2>

        {/* Appointments Table */}
        <table className="table table-bordered table-hover">
          <thead className="table-info">
            <tr>
              {/* Columns for the admin view, including Patient Name, Doctor Name, and Source */}
              <th>Patient Name</th>
              <th>Doctor Name</th>
              <th>Service</th>
              <th>Date</th>
              <th>Time</th>
              <th>Status</th>
              <th>Source</th> {/* Added to show where the appointment originated */}
            </tr>
          </thead>
          <tbody>
            {appointments.length === 0 ? (
              <tr>
                {/* colSpan adjusted to 7 columns */}
                <td colSpan="7" className="text-center text-muted">
                  No appointments found.
                </td>
              </tr>
            ) : (
              appointments.map((appt) => (
                <tr key={appt.id}> {/* Using 'id' from the formatted backend response */}
                  <td>{appt.patientName || 'N/A'}</td>
                  <td>{appt.doctorName || 'N/A'}</td>
                  <td>{appt.service || 'N/A'}</td>
                  {/* Format date for better readability */}
                  <td>{appt.date ? new Date(appt.date).toLocaleDateString() : 'N/A'}</td>
                  <td>{appt.time || 'N/A'}</td> {/* Assuming 'time' is the formatted timeSlot */}
                  <td>{appt.status || 'N/A'}</td>
                  <td>{appt.source || 'N/A'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Footer /> {/* Include your Footer component */}
    </>
  );
};

export default PatientAppointment;
