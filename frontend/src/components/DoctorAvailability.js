import React, { useState, useEffect } from 'react';
import { Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const DoctorAvailability = () => {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchDoctors = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/doctors');
                if (!response.ok) throw new Error(`Error ${response.status}`);
                const data = await response.json();
                setDoctors(data);
            } catch (err) {
                setError(err);
            } finally {
                setLoading(false);
            }
        };

        fetchDoctors();
    }, []);

    const handleBookAppointment = (doctorName) => {
        navigate('/book-appointment', { state: { selectedDoctorName: doctorName } });
    };

    if (loading) return <p className="text-center my-5">Loading doctors...</p>;
    if (error) return <p className="text-center my-5">Error: {error.message}</p>;

    return (
        <div className="container my-5">
            <h2 className="text-center text-primary mb-4">Doctor Availability</h2>
            <div className="row g-4">
                {doctors.map((doctor) => (
                    <div key={doctor.id} className="col-lg-4 col-md-6">
                        <div className="card shadow-sm border-primary">
                            <div className="card-body">
                                <h5 className="card-title text-primary">{doctor.name}</h5>
                                <p className="card-text text-secondary">
                                    <strong>Specialization:</strong> {doctor.specialty}
                                </p>
                                <p className="card-text text-secondary">
                                    <strong>Phone Number:</strong> {doctor.phone}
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
                                    onClick={() => handleBookAppointment(doctor.name)}
                                    disabled={doctor.availabilityStatus === "Unavailable"} // Disable if unavailable
                                >
                                    Book Appointment
                                </Button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default DoctorAvailability;