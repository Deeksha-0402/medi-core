import React from "react";
import { Link, useNavigate } from "react-router-dom";

const Nav = ({ onLogout }) => {
    const navigate = useNavigate();

    const handleLogoutInner = () => {
        localStorage.removeItem('patientId');
        navigate("/login");
        if (onLogout) {
            onLogout();
        }
    };

    return (
        <nav className="navbar navbar-expand-lg navbar-dark bg-info"> {/* Updated background color to bg-info */}
            <div className="container-fluid">
                <Link className="navbar-brand" to="/patient-dashboard" style={{ color: '#ffffff' }}>
                    MediCore
                </Link>
                <button
                    className="navbar-toggler"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#navbarNav"
                    aria-controls="navbarNav"
                    aria-expanded="false"
                    aria-label="Toggle navigation"
                >
                    <span className="navbar-toggler-icon"></span>
                </button>
                <div className="collapse navbar-collapse" id="navbarNav">
                    <ul className="navbar-nav ms-auto">
                        <li className="nav-item">
                            <Link className="nav-link" to="/patient-dashboard" style={{ color: '#ffffff' }}>
                                Appointments
                            </Link>
                        </li>
                        <li className="nav-item">
                            <Link className="nav-link" to="/patient-dashboard/profile-settings" style={{ color: '#ffffff' }}>
                                 Profile
                            </Link>
                        </li>
                        <li className="nav-item">
                            <button className="btn btn-link nav-link" onClick={handleLogoutInner} style={{ color: '#ffffff' }}>
                                Logout
                            </button>
                        </li>
                    </ul>
                </div>
            </div>
        </nav>
    );
};

export default Nav;
