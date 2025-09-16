import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Button, Form, Modal } from 'react-bootstrap'; // Import Modal from react-bootstrap

// Import Nav and Footer components (assuming these are correctly implemented)
import Nav from './Nav.js';
import Footer from './Footer.js';

/**
 * Custom Modal Component for displaying messages instead of alert().
 * @param {object} props - The component props.
 * @param {boolean} props.show - Controls the visibility of the modal.
 * @param {string} props.title - The title of the modal.
 * @param {string} props.message - The message content of the modal.
 * @param {function} props.onHide - Callback function to hide the modal.
 * @param {string} [props.variant='primary'] - Bootstrap variant for the header (e.g., 'success', 'danger', 'warning').
 */
const CustomMessageModal = ({ show, title, message, onHide, variant = 'primary' }) => {
    return (
        <Modal show={show} onHide={onHide} centered>
            <Modal.Header closeButton className={`bg-${variant} text-white`}>
                <Modal.Title>{title}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <p>{message}</p>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={onHide}>
                    Close
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

const NewAppointment = () => {
    const [doctors, setDoctors] = useState([]);
    const [appointmentDate, setAppointmentDate] = useState("");
    const [appointmentTime, setAppointmentTime] = useState("");
    const [selectedService, setSelectedService] = useState("");
    const [services] = useState([
        "General Health Services",
        "Cardiac Services",
        "ECG Monitoring Services",
        "Special Services for Children, Pregnant Women, and Seniors",
        "Diabetes (Sugar) & Hypertension (BP) Consultation",
        "Specialized Women’s Health Services",
        "Pediatric Services (Child Specialist)",
        "Skin, Hair & Nail Disease Treatment",
        "Allergy Diagnosis and Treatment",
        "Asthma and Respiratory Disorders Treatment",
        "Fever, Infections, and General Health Issues",
        "Thyroid & Hormonal Disease Treatment",
        "Specialized Blood and Urine Tests",
        "Regular Health Check-ups & Family Health Counseling",
        "Preventive Health Guidance and Seasonal Disease Awareness",
    ]);
    const [bookingError, setBookingError] = useState("");
    const navigate = useNavigate();
    const [selectedDoctorName, setSelectedDoctorName] = useState("");
    const [showBookingForm, setShowBookingForm] = useState(false);
    const [patientName, setPatientName] = useState("");
    const [selectedDoctorAvailability, setSelectedDoctorAvailability] = useState(null); // New state for selected doctor's availability

    // State for custom message modal
    const [modalShow, setModalShow] = useState(false);
    const [modalTitle, setModalTitle] = useState("");
    const [modalMessage, setModalMessage] = useState("");
    const [modalVariant, setModalVariant] = useState("primary");

    /**
     * Helper function to show the custom message modal.
     * @param {string} title - Title for the modal.
     * @param {string} message - Message content for the modal.
     * @param {string} [variant='primary'] - Bootstrap variant for the modal header.
     */
    const showModal = (title, message, variant = 'primary') => {
        setModalTitle(title);
        setModalMessage(message);
        setModalVariant(variant);
        setModalShow(true);
    };

    /**
     * Fetches doctors list and patient's full name on component mount.
     * Redirects to login if patientId is not found in localStorage.
     */
    useEffect(() => {
        const fetchDoctorsAndPatientName = async () => {
            const storedPatientId = localStorage.getItem('patientId');
            if (!storedPatientId) {
                showModal("Authentication Required", "You must be logged in to book an appointment.", "warning");
                navigate('/login');
                return;
            }

            setBookingError(""); // Clear previous errors

            // Fetch doctors
            try {
                const doctorsResponse = await axios.get("http://localhost:5000/api/doctors");
                if (doctorsResponse.status === 200) {
                    setDoctors(doctorsResponse.data);
                } else {
                    console.error("Failed to fetch doctors:", doctorsResponse.status);
                    setBookingError("Failed to load available doctors.");
                }
            } catch (error) {
                console.error("Error fetching doctors:", error);
                setBookingError("Failed to load available doctors.");
            }

            // Fetch patient's full name using patientId
            try {
                const patientResponse = await axios.get(`http://localhost:5000/api/patients/${storedPatientId}`);
                if (patientResponse.status === 200) {
                    setPatientName(patientResponse.data.fullName);
                } else {
                    console.error("Failed to fetch patient details:", patientResponse.status);
                    setBookingError("Failed to load patient details.");
                }
            } catch (error) {
                console.error("Error fetching patient details:", error);
                setBookingError("Failed to load patient details.");
            }
        };

        fetchDoctorsAndPatientName();
    }, [navigate]);

    // Effect to update selected doctor's availability when selectedDoctorName changes
    useEffect(() => {
        const doctor = doctors.find(doc => doc.name === selectedDoctorName);
        setSelectedDoctorAvailability(doctor ? { status: doctor.availabilityStatus, until: doctor.unavailableUntil } : null);
    }, [selectedDoctorName, doctors]);

    /**
     * Handles showing the booking form for a selected doctor.
     * @param {string} doctorId - The ID of the selected doctor.
     * @param {string} doctorName - The name of the selected doctor.
     */
    const handleShowBooking = (doctorId, doctorName) => {
        setSelectedDoctorName(doctorName);
        setShowBookingForm(true);
        setBookingError(""); // Clear any previous errors when showing the form
    };

    /**
     * Handles the appointment booking submission.
     * Validates inputs and sends the booking request to the backend.
     * @param {Event} e - The form submission event.
     */
    const handleBookAppointment = async (e) => {
        e.preventDefault();
        const patientId = localStorage.getItem('patientId');

        if (!patientId) {
            showModal("Authentication Required", "You must be logged in to book an appointment.", "warning");
            navigate('/login');
            return;
        }

        if (!selectedDoctorName || !appointmentDate || !appointmentTime || !selectedService || !patientName) {
            setBookingError("Please ensure all fields are filled.");
            return;
        }

        // Prevent booking if selected doctor is unavailable
        if (selectedDoctorAvailability && selectedDoctorAvailability.status === "Unavailable") {
            setBookingError(`Dr. ${selectedDoctorName} is currently unavailable. Please choose another doctor.`);
            return;
        }

        try {
            const response = await axios.post("http://localhost:5000/api/appointments", {
                patientId: patientId,
                patientName: patientName,
                doctorName: selectedDoctorName,
                service: selectedService,
                date: appointmentDate,
                timeSlot: appointmentTime,
            });

            if (response.status === 201) {
                showModal("Success", response.data.message, "success");
                // Optionally navigate after a short delay or user closes modal
                setTimeout(() => navigate('/patient-dashboard'), 1500); 
            } else {
                console.error("Failed to book appointment:", response.status);
                setBookingError(response.data.message || "Failed to book appointment. Please try again.");
            }
        } catch (error) {
            console.error("Error booking appointment:", error);
            setBookingError("Failed to book appointment. Please check your details and try again.");
        }
    };

    /**
     * Handles user logout. Clears patientId from localStorage and redirects to login page.
     */
    const handleLogout = () => {
        localStorage.removeItem('patientId');
        navigate('/login');
    };

    return (
        <>
            <Nav onLogout={handleLogout} />
            <div className="container my-5">
                <h2 className="text-center text-primary mb-4">Book New Appointment</h2>
                <p className="text-center">Select a doctor to view booking options.</p>

                {bookingError && <div className="alert alert-danger">{bookingError}</div>}

                <div className="row g-4">
                    {doctors.map((doctor) => (
                        <div key={doctor.doctorId} className="col-lg-4 col-md-6"> {/* Using doctor.doctorId as key */}
                            <div className="card shadow-sm border-primary">
                                <div className="card-body">
                                    <h5 className="card-title text-primary">{doctor.name}</h5>
                                    <p className="card-text text-secondary">
                                        <strong>Specialization:</strong> {doctor.specialty}
                                    </p>
                                    <p className="card-text text-secondary">
                                        <strong>Contact Number:</strong> {doctor.phone}
                                    </p>
                                    <p className="card-text text-secondary">
                                        <strong>Email:</strong> {doctor.email}
                                    </p>
                                    <p className="card-text text-secondary">
                                        <strong>Availability: </strong>
                                        {doctor.availabilityStatus === "Available" ? (
                                            <span className="text-success">Available</span>
                                        ) : (
                                            <span className="text-danger">
                                                Unavailable {doctor.unavailableUntil ? `until ${new Date(doctor.unavailableUntil).toLocaleDateString()}` : ''}
                                            </span>
                                        )}
                                    </p>
                                    <Button
                                        variant="primary"
                                        className="w-100"
                                        onClick={() => handleShowBooking(doctor.doctorId, doctor.name)} // Using doctor.doctorId
                                        disabled={doctor.availabilityStatus === "Unavailable"} // Disable if unavailable
                                    >
                                        Book Appointment
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {showBookingForm && (
                    <div className="mt-4 border p-3 rounded shadow-sm" style={{ maxWidth: '400px', margin: '0 auto' }}>
                        <h4 className="text-primary mb-3">Book Appointment for Dr. {selectedDoctorName}</h4>
                        {selectedDoctorAvailability && selectedDoctorAvailability.status === "Unavailable" && (
                            <div className="alert alert-warning">
                                Dr. {selectedDoctorName} is unavailable {selectedDoctorAvailability.until ? `until ${new Date(selectedDoctorAvailability.until).toLocaleDateString()}` : ''}. You cannot book an appointment with this doctor at this time.
                            </div>
                        )}
                        <Form onSubmit={handleBookAppointment}>
                            <Form.Group className="mb-3" controlId="patientName">
                                <Form.Label>Patient Name</Form.Label>
                                <Form.Control
                                    type="text"
                                    value={patientName}
                                    readOnly
                                    disabled
                                />
                            </Form.Group>

                            <Form.Group className="mb-3" controlId="doctor">
                                <Form.Label>Select Doctor</Form.Label>
                                <Form.Control
                                    as="select"
                                    value={selectedDoctorName}
                                    onChange={(e) => setSelectedDoctorName(e.target.value)}
                                    required
                                    // The dropdown itself is not disabled, but individual options are
                                >
                                    <option value="">Select a doctor</option>
                                    {doctors.map((doctor) => (
                                        <option key={doctor.doctorId} value={doctor.name} disabled={doctor.availabilityStatus === "Unavailable"}>
                                            {doctor.name} ({doctor.availabilityStatus === "Available" ? "Available" : `Unavailable ${doctor.unavailableUntil ? `until ${new Date(doctor.unavailableUntil).toLocaleDateString()}` : ''}`})
                                        </option>
                                    ))}
                                </Form.Control>
                            </Form.Group>

                            <Form.Group className="mb-3" controlId="service">
                                <Form.Label>Select Service</Form.Label>
                                <Form.Control
                                    as="select"
                                    value={selectedService}
                                    onChange={(e) => setSelectedService(e.target.value)}
                                    required
                                    disabled={selectedDoctorAvailability && selectedDoctorAvailability.status === "Unavailable"}
                                >
                                    <option value="">Select a service</option>
                                    {services.map((service) => (
                                        <option key={service} value={service}>
                                            {service}
                                        </option>
                                    ))}
                                </Form.Control>
                            </Form.Group>

                            <Form.Group className="mb-3" controlId="date">
                                <Form.Label>Appointment Date</Form.Label>
                                <Form.Control
                                    type="date"
                                    value={appointmentDate}
                                    onChange={(e) => setAppointmentDate(e.target.value)}
                                    required
                                    disabled={selectedDoctorAvailability && selectedDoctorAvailability.status === "Unavailable"}
                                />
                            </Form.Group>

                            <Form.Group className="mb-3" controlId="time">
                                <Form.Label>Appointment Time</Form.Label>
                                <Form.Control
                                    type="time"
                                    value={appointmentTime}
                                    onChange={(e) => setAppointmentTime(e.target.value)}
                                    required
                                    disabled={selectedDoctorAvailability && selectedDoctorAvailability.status === "Unavailable"}
                                />
                            </Form.Group>

                            <Button
                                variant="primary"
                                type="submit"
                                className="w-100"
                                disabled={selectedDoctorAvailability && selectedDoctorAvailability.status === "Unavailable"}
                            >
                                Confirm
                            </Button>
                        </Form>
                    </div>
                )}
            </div>
            <Footer />

            {/* Custom Message Modal */}
            <CustomMessageModal
                show={modalShow}
                onHide={() => setModalShow(false)}
                title={modalTitle}
                message={modalMessage}
                variant={modalVariant}
            />
        </>
    );
};

export default NewAppointment;
