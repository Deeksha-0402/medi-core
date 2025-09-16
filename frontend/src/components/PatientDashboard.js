import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import moment from 'moment';
import 'moment/locale/en-gb'; // Ensure locale is loaded for consistent formatting

// Assuming Nav and Footer components exist in the same directory or are correctly imported
import Nav from './Nav';
import Footer from './Footer';

/**
 * Renders a single appointment item.
 * Displays doctor, date, time, service, and status.
 * Provides Reschedule and Cancel buttons for interaction.
 * @param {object} props - The component props.
 * @param {object} props.appointment - The appointment data object.
 * @param {function} props.onRescheduleClick - Callback for reschedule button click.
 * @param {function} props.onCancelClick - Callback for cancel button click.
 */
const AppointmentItem = ({ appointment, onRescheduleClick, onCancelClick }) => {
    // Format the date for display (e.g., "May 23, 2025")
    const displayDate = appointment.date ? moment(appointment.date).format('MMMM DD, YYYY') : 'N/A';

    // Format the time for display. Prioritize timeSlot if available, otherwise use date.
    // timeSlot is expected in 'HH:mm' format (e.g., "14:30")
    const displayTime = appointment.timeSlot
        ? moment(appointment.timeSlot, 'HH:mm').format('h:mm A')
        : appointment.date
        ? moment(appointment.date).format('h:mm A')
        : 'N/A';

    // Determine the badge color based on appointment status
    const status = appointment.status || 'Unknown';
    let badgeColor;
    switch (status) {
        case 'Confirmed':
            badgeColor = 'success'; // Green
            break;
        case 'Pending':
            badgeColor = 'warning'; // Yellow
            break;
        case 'Cancelled':
            badgeColor = 'danger'; // Red
            break;
        case 'Completed':
            badgeColor = 'primary'; // Blue (or secondary, depending on preference)
            break;
        default:
            badgeColor = 'info'; // Light blue for unknown/other
    }

    return (
        <li className="list-group-item d-flex justify-content-between align-items-center">
            <div>
                <strong>Doctor:</strong> {appointment.doctorName || 'N/A'}<br />
                <strong>Date:</strong> {displayDate}<br />
                <strong>Time:</strong> {displayTime}<br />
                <strong>Service:</strong> {appointment.service || 'N/A'}<br />
                <strong>Status:</strong>{" "}
                <span className={`badge bg-${badgeColor}`}>{status}</span>
            </div>
            <div>
                {/* Reschedule button is only shown for upcoming appointments */}
                {moment(appointment.date).isSameOrAfter(moment(), 'day') && (
                    <button
                        className="btn btn-sm btn-warning me-2"
                        onClick={() => onRescheduleClick(appointment)}
                    >
                        Reschedule
                    </button>
                )}
                {/* Cancel button is only shown for upcoming appointments */}
                {moment(appointment.date).isSameOrAfter(moment(), 'day') && (
                    <button
                        className="btn btn-sm btn-danger"
                        onClick={() => onCancelClick(appointment._id)}
                    >
                        Cancel
                    </button>
                )}
            </div>
        </li>
    );
};

/**
 * Renders a list of appointments with a given title and message for no data.
 * It uses children to render the individual AppointmentItem components.
 * @param {object} props - The component props.
 * @param {string} props.title - The title of the appointment list (e.g., "Upcoming Appointments").
 * @param {Array<object>} props.appointments - The array of appointment data.
 * @param {string} props.noDataMessage - Message to display if the appointments array is empty.
 * @param {React.Node} props.children - The child components (e.g., AppointmentItem instances).
 */
const AppointmentList = ({ title, appointments, noDataMessage, children }) => (
    <div className="mb-4">
        <h3>{title}</h3>
        {appointments.length > 0 ? (
            <ul className="list-group">
                {children}
            </ul>
        ) : (
            <p>{noDataMessage}</p>
        )}
    </div>
);

/**
 * Main PatientDashboard component.
 * Fetches and displays patient's upcoming and past appointments.
 * Provides functionality for booking new appointments, rescheduling, and cancelling existing ones.
 */
const PatientDashboard = () => {
    const [patientName, setPatientName] = useState("");
    const [upcomingAppointments, setUpcomingAppointments] = useState([]);
    const [pastAppointments, setPastAppointments] = useState([]);
    const [patientReports, setPatientReports] = useState([]); // New state for patient reports
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    // State for managing the reschedule modal visibility and data
    const [rescheduleState, setRescheduleState] = useState({
        appointmentId: null,
        newDate: "", // YYYY-MM-DD format for date input
        newTime: "", // HH:mm format for time input
        isVisible: false,
    });

    /**
     * Fetches dashboard data (patient info, upcoming & past appointments, and reports) on component mount.
     * Redirects to login if patientId is not found in localStorage.
     */
    useEffect(() => {
        const patientId = localStorage.getItem('patientId');
        if (!patientId) {
            navigate('/login');
            return; // Exit early if no patientId
        }

        const fetchDashboardData = async () => {
            setLoading(true);
            setError(""); // Clear previous errors
            try {
                // Use Promise.all to fetch data concurrently
                const [patientResponse, upcomingResponse, pastResponse, reportsResponse] = await Promise.all([
                    axios.get(`http://localhost:5000/api/patients/${patientId}`),
                    axios.get(`http://localhost:5000/api/appointments/upcoming/${patientId}`),
                    axios.get(`http://localhost:5000/api/appointments/past/${patientId}`),
                    axios.get(`http://localhost:5000/api/reports/${patientId}`) // Fetch patient reports
                ]);

                setPatientName(patientResponse.data.fullName);
                setUpcomingAppointments(upcomingResponse.data);
                setPastAppointments(pastResponse.data);
                setPatientReports(reportsResponse.data); // Set patient reports
            } catch (err) {
                console.error("Error loading dashboard data:", err);
                // Log the specific error response for better debugging
                if (err.response) {
                    console.error("Error response data:", err.response.data);
                    console.error("Error response status:", err.response.status);
                    console.error("Error response headers:", err.response.headers);
                } else if (err.request) {
                    console.error("Error request:", err.request);
                } else {
                    console.error("Error message:", err.message);
                }
                setError("Failed to load dashboard data. Please try again later.");
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [navigate]); // Dependency array ensures effect runs only when navigate changes

    /**
     * Handles user logout. Clears patientId from localStorage and redirects to login page.
     */
    const handleLogout = () => {
        localStorage.removeItem('patientId');
        navigate('/login');
    };

    /**
     * Prepares the reschedule modal with the selected appointment's current date and time.
     * @param {object} appointment - The appointment object to be rescheduled.
     */
    const handleRescheduleClick = (appointment) => {
        setError(""); // Clear any previous errors
        const currentMomentDate = moment(appointment.date);
        // Ensure time is extracted correctly, prioritizing timeSlot if available
        const currentTime = appointment.timeSlot || currentMomentDate.format('HH:mm');

        setRescheduleState({
            appointmentId: appointment._id,
            newDate: currentMomentDate.format('YYYY-MM-DD'), // Format for date input
            newTime: currentTime,                               // Format for time input (HH:mm)
            isVisible: true,
        });
    };

    /**
     * Confirms and sends the reschedule request to the backend.
     * Updates the upcoming appointments list upon success.
     */
    const confirmReschedule = async () => {
        const { appointmentId, newDate, newTime } = rescheduleState;

        // Basic validation
        if (!newDate || !newTime || !appointmentId) {
            setError("Please select a valid date and time.");
            return;
        }

        // Combine date and time to create the full ISO string for the backend's Date field
        const combinedDateTime = moment(`${newDate}T${newTime}`).toISOString();
        // newTime is already in HH:mm format, directly use it for the timeSlot
        const updatedTimeSlot = newTime; 

        try {
            const response = await axios.put(`http://localhost:5000/api/appointments/${appointmentId}/reschedule`, { 
                newDateTime: combinedDateTime,
                newTimeSlot: updatedTimeSlot // Send the new time slot string to the backend
            });

            if (response.status === 200) {
                // Re-fetch upcoming appointments to reflect the changes immediately
                const updatedAppointments = await axios.get(`http://localhost:5000/api/appointments/upcoming/${localStorage.getItem('patientId')}`);
                setUpcomingAppointments(updatedAppointments.data);
                // Close the modal and reset state
                setRescheduleState({ appointmentId: null, newDate: "", newTime: "", isVisible: false });
                setError(""); // Clear any previous errors
            }
        } catch (error) {
            console.error("Error rescheduling appointment:", error);
            setError("Failed to reschedule appointment. Please try again.");
        }
    };

    /**
     * Handles the cancellation of an appointment.
     * Prompts for confirmation and updates the upcoming appointments list upon success.
     * @param {string} appointmentId - The ID of the appointment to cancel.
     */
    const handleCancelAppointment = async (appointmentId) => {
        // Use a custom modal or a more robust confirmation UI in a real application
        // For this example, using window.confirm for simplicity
        if (!window.confirm("Are you sure you want to cancel this appointment?")) {
            return;
        }

        try {
            const response = await axios.delete(`http://localhost:5000/api/appointments/${appointmentId}`);
            if (response.status === 200) {
                // Re-fetch upcoming appointments to reflect the cancellation
                const updatedAppointments = await axios.get(`http://localhost:5000/api/appointments/upcoming/${localStorage.getItem('patientId')}`);
                setUpcomingAppointments(updatedAppointments.data);
                setError(""); // Clear any previous errors
            }
        } catch (error) {
            console.error("Error cancelling appointment:", error);
            setError("Failed to cancel appointment. Please try again.");
        }
    };

    // Display loading message while data is being fetched
    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p className="ms-2">Loading dashboard data...</p>
            </div>
        );
    }
    
    return (
        <>
            {/* Navigation bar */}
            <Nav onLogout={handleLogout} />

            <div className="container my-5">
                <h2 className="text-primary mb-3">Welcome, {patientName}!</h2>
                <p className="lead">Your personalized patient dashboard.</p>

                {/* Display error messages if any */}
                {error && <div className="alert alert-danger" role="alert">{error}</div>}

                {/* Button to navigate to the new appointment booking page */}
                <button
                    onClick={() => navigate('/patient-dashboard/new-appointment')}
                    className="btn btn-primary mt-3 mb-4 rounded-pill px-4 py-2 shadow-sm"
                >
                    Book New Appointment
                </button>

                {/* Section for Upcoming Appointments */}
                <AppointmentList 
                    title="Upcoming Appointments"
                    appointments={upcomingAppointments}
                    noDataMessage="You have no upcoming appointments."
                >
                    {upcomingAppointments.map((appointment) => (
                        <AppointmentItem
                            key={appointment._id}
                            appointment={appointment}
                            onRescheduleClick={handleRescheduleClick}
                            onCancelClick={handleCancelAppointment}
                        />
                    ))}
                </AppointmentList>

                {/* Section for Past Appointments */}
                <AppointmentList 
                    title="Past Appointments"
                    appointments={pastAppointments}
                    noDataMessage="You have no past appointments."
                >
                    {pastAppointments.map((appointment) => (
                        <li key={appointment._id} className="list-group-item d-flex justify-content-between align-items-center">
                            <div>
                                <strong>Doctor:</strong> {appointment.doctorName || 'N/A'}<br />
                                <strong>Date:</strong> {appointment.date ? moment(appointment.date).format('MMMM DD, YYYY') : 'N/A'}<br />
                                {/* For past appointments, also check timeSlot first, then date */}
                                <strong>Time:</strong> {appointment.timeSlot ? moment(appointment.timeSlot, 'HH:mm').format('h:mm A') : (appointment.date ? moment(appointment.date).format('h:mm A') : 'N/A')}<br />
                                <strong>Service:</strong> {appointment.service || 'N/A'}<br />
                                <strong>Status:</strong>{" "}
                                <span className={`badge bg-${appointment.status === 'Completed' ? 'success' : 'secondary'}`}>
                                    {appointment.status || 'Unknown'}
                                </span>
                                {/* Display report link if available */}
                                {/* Note: The `reportUrl` is not currently part of the appointment object directly from your backend.
                                    You'll need to link reports to appointments on the backend or filter `patientReports` here.
                                    For now, this part assumes `reportUrl` would be dynamically generated or present.
                                    A better approach might be to filter `patientReports` based on the appointment ID or date.
                                */}
                                {false && ( // This is set to false as reportUrl is not directly available in appointment object
                                    <p className="mt-2 mb-0">
                                        <a href={appointment.reportUrl} target="_blank" rel="noopener noreferrer" className="text-decoration-none">
                                            View Report
                                        </a>
                                    </p>
                                )}
                            </div>
                        </li>
                    ))}
                </AppointmentList>

                {/* New Section for Patient Reports */}
                <div className="container my-4">
                    <div className="card shadow p-4">
                        <h4 className="mb-4">My Reports</h4>
                        {patientReports.length === 0 ? (
                            <p className="text-muted">No reports found for you.</p>
                        ) : (
                            <div className="table-responsive">
                                <table className="table table-bordered table-hover table-sm">
                                    <thead className="table-success">
                                        <tr>
                                            <th>Report Type</th>
                                            <th>Date</th>
                                            <th>File Name</th>
                                            <th>Download</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {patientReports.map((report) => (
                                            <tr key={report._id}>
                                                <td>{report.reportType || 'N/A'}</td>
                                                <td>{new Date(report.date).toLocaleDateString()}</td>
                                                <td>{report.fileName || 'N/A'}</td>
                                                <td>
                                                    {report.filePath ? (
                                                        <a 
                                                            href={`http://localhost:5000/${report.filePath}`} 
                                                            target="_blank" 
                                                            rel="noopener noreferrer"
                                                            className="btn btn-sm btn-outline-primary"
                                                        >
                                                            Download
                                                        </a>
                                                    ) : (
                                                        'N/A'
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>


                {/* Reschedule Modal/Form - Conditionally rendered */}
                {rescheduleState.isVisible && (
                    <div className="modal d-block fade show" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content rounded-4 shadow-lg">
                                <div className="modal-header bg-primary text-white rounded-top-4">
                                    <h5 className="modal-title">Reschedule Appointment</h5>
                                    <button type="button" className="btn-close btn-close-white" aria-label="Close" onClick={() => setRescheduleState({ appointmentId: null, newDate: "", newTime: "", isVisible: false })}></button>
                                </div>
                                <div className="modal-body p-4">
                                    <div className="mb-3">
                                        <label htmlFor="rescheduleDate" className="form-label fw-bold">New Date</label>
                                        <input
                                            type="date"
                                            id="rescheduleDate"
                                            className="form-control rounded-pill"
                                            value={rescheduleState.newDate}
                                            onChange={(e) => setRescheduleState(prev => ({ ...prev, newDate: e.target.value }))}
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label htmlFor="rescheduleTime" className="form-label fw-bold">New Time</label>
                                        <input
                                            type="time"
                                            id="rescheduleTime"
                                            className="form-control rounded-pill"
                                            value={rescheduleState.newTime}
                                            onChange={(e) => setRescheduleState(prev => ({ ...prev, newTime: e.target.value }))}
                                        />
                                    </div>
                                </div>
                                <div className="modal-footer d-flex justify-content-end p-3">
                                    <button 
                                        className="btn btn-secondary me-2 rounded-pill px-4" 
                                        onClick={() => setRescheduleState({ appointmentId: null, newDate: "", newTime: "", isVisible: false })}
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        className="btn btn-primary rounded-pill px-4" 
                                        onClick={confirmReschedule}
                                    >
                                        Confirm Reschedule
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            {/* Footer component */}
            <Footer />
        </>
    );
};

export default PatientDashboard;