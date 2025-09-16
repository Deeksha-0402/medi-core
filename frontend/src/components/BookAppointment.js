import React, { useState, useEffect } from 'react';
import { Button } from 'react-bootstrap';
import { useLocation, useNavigate } from 'react-router-dom';

const BookAppointment = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const services = [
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
  ];

  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    dob: '',
    service: '',
    doctor: '', // will hold doctor name as string
    date: '',
    timeSlot: '',
  });

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/doctors');
        if (!response.ok) throw new Error(`Error ${response.status}`);
        const data = await response.json();
        setDoctors(data);

        if (location.state?.selectedDoctorName) {
          setFormData(prev => ({
            ...prev,
            doctor: location.state.selectedDoctorName, // Set doctor name directly
          }));
        }
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, [location.state?.selectedDoctorName]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.service) {
      alert("Please select a service.");
      return;
    }
    if (!formData.doctor) {
      alert("Please select a doctor.");
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/bookappointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData), // doctor name sent here
      });

      if (response.ok) {
        alert('Appointment booked successfully!');
        navigate('/');
      } else {
        const errorData = await response.json();
        alert(`Failed to book appointment: ${errorData.message || 'Unknown error'}`);
      }
    } catch (err) {
      alert('Failed to connect to the server.');
      setError(err);
    }
  };

  if (loading) return <p className="text-center my-5">Loading doctors...</p>;
  if (error) return <p className="text-center my-5">Error: {error.message}</p>;

  return (
    <div className="container my-5">
      <h2 className="text-center text-primary mb-4">Book Appointment</h2>
      <div className="card mx-auto p-4 shadow-sm border-primary" style={{ maxWidth: '600px', backgroundColor: '#e0f7fa' }}>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label text-secondary">Full Name</label>
            <input
              type="text"
              name="fullName"
              className="form-control border-info"
              value={formData.fullName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label text-secondary">Phone Number</label>
            <input
              type="text"
              name="phoneNumber"
              className="form-control border-info"
              value={formData.phoneNumber}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label text-secondary">Date of Birth</label>
            <input
              type="date"
              name="dob"
              className="form-control border-info"
              value={formData.dob}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label text-secondary">Service</label>
            <select
              name="service"
              className="form-select border-info"
              value={formData.service}
              onChange={handleChange}
              required
            >
              <option value="">Select a Service</option>
              {services.map(service => (
                <option key={service} value={service}>
                  {service}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label text-secondary">Doctor</label>
            <select
              name="doctor"
              className="form-select border-info"
              value={formData.doctor}
              onChange={handleChange}
              required
            >
              <option value="">Select a Doctor</option>
              {doctors.map(doc => (
                <option key={doc.id} value={doc.name}>
                  {doc.name}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label text-secondary">Date</label>
            <input
              type="date"
              name="date"
              className="form-control border-info"
              value={formData.date}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label text-secondary">Time Slot</label>
            <input
              type="time"
              name="timeSlot"
              className="form-control border-info"
              value={formData.timeSlot}
              onChange={handleChange}
              required
            />
            <small className="form-text text-muted">Please select a valid time.</small>
          </div>

          <Button type="submit" className="btn btn-primary w-100">
            Book Appointment
          </Button>
        </form>
      </div>
    </div>
  );
};

export default BookAppointment;
