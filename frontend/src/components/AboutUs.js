import React, { useEffect, useState } from 'react';
import Navbar from "./Navbar";
import Footer from "./Footer";

const AboutUs = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Use full backend URL here, adjust if needed
    fetch('http://localhost:5000/api/doctors')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch doctors');
        return res.json();
      })
      .then(data => {
        setDoctors(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  return (
    <>
     
      <div className="container my-5">
        <h2 className="text-center text-primary mb-4">About MediCore</h2>
        <div className="row">
          <div className="col-md-6">
            <img
              src="/image4.jpg"
              alt="Our Clinic"
              className="img-fluid rounded shadow-sm mb-4"
              style={{ height: "600px", objectFit: "cover", border: '2px solid #e0f2f7' }}
            />
          </div>
          <div className="col-md-6">
            <h3 className="text-info">Our Mission</h3>
            <p className="text-secondary">
              At MediCore, our mission is to provide high-quality, patient-centered healthcare services with compassion, integrity, and respect. We are committed to promoting the health and well-being of our community through comprehensive medical care and education.
            </p>
            <h3 className="text-info">Our Vision</h3>
            <p className="text-secondary">
              Our vision is to be a leading healthcare provider recognized for excellence in clinical care, patient experience, and community engagement. We strive to innovate and adapt to the evolving healthcare landscape to meet the diverse needs of our patients.
            </p>
            <h3 className="text-info">Our Values</h3>
            <ul className="list-unstyled text-secondary">
              <li><strong className="text-primary">Patient-Centered Care:</strong> We prioritize the needs and preferences of our patients in every aspect of their care.</li>
              <li><strong className="text-primary">Quality and Safety:</strong> We are dedicated to delivering safe, effective, and evidence-based medical services.</li>
              <li><strong className="text-primary">Compassion and Empathy:</strong> We treat our patients and their families with kindness, understanding, and empathy.</li>
              <li><strong className="text-primary">Integrity and Ethics:</strong> We adhere to the highest ethical standards in all our interactions and decisions.</li>
              <li><strong className="text-primary">Teamwork and Collaboration:</strong> We foster a collaborative environment among our healthcare professionals to ensure seamless and coordinated care.</li>
              <li><strong className="text-primary">Continuous Improvement:</strong> We are committed to ongoing learning and improvement to enhance the quality of our services.</li>
            </ul>
          </div>
        </div>

        <h2 className="text-center text-primary my-5">Our Team</h2>

        {loading && <p className="text-center">Loading doctors...</p>}
        {error && <p className="text-center text-danger">Error: {error}</p>}

        <div className="row">
          {doctors.map((doctor) => (
            <div key={doctor._id} className="col-md-4 mb-4">
              <div className="card shadow-sm h-100">
                <div className="card-body">
                  <h5 className="card-title">{doctor.name}</h5>
                  <p className="card-text"><strong>Specialty:</strong> {doctor.specialty}</p>
                  <p className="card-text"><strong>Email:</strong> {doctor.email}</p>
                  <p className="card-text"><strong>Contact Number:</strong> {doctor.phone}</p>
                  <p className="card-text">{doctor.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    
    </>
  );
};

export default AboutUs;
