// App.js
import React from "react";
import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";
import Home from "./components/Home";
import BookAppointment from "./components/BookAppointment";
import Feedback from "./components/Feedback";
import ContactUs from "./components/ContactUs";
import AboutUs from "./components/AboutUs";
import Login from "./components/Login";
import Register from "./components/Register";
import DoctorAvailability from "./components/DoctorAvailability";
import PatientDashboard from "./components/PatientDashboard";
import DoctorDashboard from "./components/DoctorDashboard";
import AdminDashboard from "./components/AdminDashboard";
import PatientAppointment from "./components/PatientAppointment"; // Import PatientAppointment
import NewAppointment from "./components/NewAppointment";
import ProfileSettings from "./components/ProfileSettings";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import "bootstrap/dist/css/bootstrap.min.css";
import "@fortawesome/fontawesome-free/css/all.min.css";

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/login" element={<><Navbar /><Login /><Footer /></>} />
                <Route path="/register" element={<><Navbar /><Register /><Footer /></>} />
                <Route path="/patient-dashboard/*" element={<ProtectedRoute role="patient" component={<PatientDashboardRoutes />} />} />
                <Route path="/doctor-dashboard" element={<ProtectedRoute role="doctor" component={<DoctorDashboard />} />} />
                <Route path="/admin-dashboard/*" element={<ProtectedRoute role="admin" component={<AdminDashboardRoutes />} />} />

                <Route path="/" element={<><Navbar /><Home /><Footer /></>} />
                <Route path="/book-appointment" element={<><Navbar /><BookAppointment /><Footer /></>} />
                <Route path="/feedback" element={<><Navbar /><Feedback /><Footer /></>} />
                <Route path="/contact-us" element={<><Navbar /><ContactUs /><Footer /></>} />
                <Route path="/about-us" element={<><Navbar /><AboutUs /><Footer /></>} />
                <Route path="/doctors" element={<><Navbar /><DoctorAvailability /><Footer /></>} />
            </Routes>
        </Router>
    );
}

function PatientDashboardRoutes() {
    return (
        <Routes>
            <Route index element={<PatientDashboard />} />
            <Route path="new-appointment" element={<NewAppointment />} />
            <Route path="profile-settings" element={<ProfileSettings />} />
        </Routes>
    );
}

function AdminDashboardRoutes() {
    return (
        <Routes>
            <Route index element={<AdminDashboard />} />
            <Route path="patient-appointment" element={<PatientAppointment />} /> {/* Add PatientAppointment route */}
        </Routes>
    );
}

// Protected Route component to handle authentication and role-based access
const ProtectedRoute = ({ role, component }) => {
    const userRole = localStorage.getItem('role');
    if (userRole === role) {
        return component;
    } else {
        return <Navigate to="/login" replace />;
    }
};

export default App;
