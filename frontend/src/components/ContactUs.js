import React, { useState } from 'react';


const Footer = () => (
  <footer>
    <p>Footer</p>
  </footer>
);

const ContactUs = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    message: '',
  });
  const [isMessageSent, setIsMessageSent] = useState(false); // Track message sent status
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const backendUrl = 'http://localhost:5000'; //  Backend URL -  Make sure this is correct

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Basic client-side validation:  Check if *only* the form fields are filled.
    if (!formData.fullName.trim() || !formData.email.trim() || !formData.phone.trim() || !formData.message.trim()) {
      setError('Please fill in all fields.');
      setLoading(false);
      return;
    }

    try {
      // Send data to your backend API using fetch
      const response = await fetch(`${backendUrl}/api/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.status === 201) {
        setIsMessageSent(true); // Set success state
        setFormData({ fullName: '', email: '', phone: '', message: '' }); // Clear the form
      } else if (response.status >= 400) {
        //handle error.
        const errorData = await response.json();
        setError(errorData.message || 'Failed to send message. Please try again.');
      } else {
        setError('Failed to send message. Please try again.');
      }
    } catch (err) {
      setError(err.message || 'Failed to connect to the server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
     
      <div className="container my-5">
        <h2 className="text-center text-primary mb-4">Contact Us</h2>
        <div className="row text-center my-4">
          <div className="col-md-4">
            <h5 className="text-info">Address</h5>
            <p className="text-secondary">
              Arogya Health Clinic <br />
              60 Feet Road, Opposite to Shubhamangala Kalyana Mantapa, <br />
              Vinoba Nagara, Shivamogga.
            </p>
          </div>
          <div className="col-md-4">
            <h5 className="text-info">Phone Number</h5>
            <p className="text-primary">7259769145</p>
          </div>
          <div className="col-md-4">
            <h5 className="text-info">Email Address</h5>
            <p className="text-primary">arogyahealth@gmail.com</p>
          </div>
        </div>
        <div className="row my-4">
          <div className="col-md-6">
            <h5 className="text-info">Location</h5>
            <iframe
              title="clinic-location"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3872.209895801495!2d75.5604654!3d13.9461044!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bbbafc30eae28bf%3A0xbfe0f8bc96edbdc2!2sArogya%20health%20clinic!5e0!3m2!1sen!2sin!4v1751519152339!5m2!1sen!2sin"
              width="100%"
              height="300"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
            ></iframe>
          </div>
          <div className="col-md-6 bg-light p-3 rounded border border-info">
            <h5 className="text-info">Clinic Hours</h5>
            <ul className="list-unstyled text-secondary">
              <li>
                <strong className="text-primary">Monday-Friday:</strong> 8:00 AM - 6:00 PM
              </li>
              <li>
                <strong className="text-primary">Saturday:</strong> 9:00 AM - 2:00 PM
              </li>
              <li>
                <strong className="text-primary">Sunday:</strong> Closed
              </li>
            </ul>
          </div>
        </div>
        <div
          className="card mx-auto p-4 shadow-sm border-primary"
          style={{ maxWidth: '600px', backgroundColor: '#e0f7fa' }}
        >
          <h4 className="text-center text-primary">Send Us a Message</h4>
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label text-secondary">Full Name</label>
              <input
                type="text"
                className="form-control border-info"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label text-secondary">Email</label>
              <input
                type="email"
                className="form-control border-info"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label text-secondary">Phone Number</label>
              <input
                type="text"
                className="form-control border-info"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label text-secondary">Message</label>
              <textarea
                className="form-control border-info"
                rows="3"
                name="message"
                value={formData.message}
                onChange={handleChange}
                required
              ></textarea>
            </div>
            <button type="submit" className="btn btn-primary w-100" disabled={loading}>
              {loading ? 'Sending...' : 'Send Message'}
            </button>
          </form>
          {isMessageSent && (
            <div className="mt-3 text-center text-success">Message sent successfully!</div>
          )}
          {error && <div className="mt-3 text-center text-danger">{error}</div>}
        </div>
      </div>
     
    </>
  );
};

export default ContactUs;