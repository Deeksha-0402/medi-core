import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Footer from "./Footer";
// import { Button } from "..//components/ui/button";
import bcrypt from "bcryptjs"; // This import is not directly used in the provided code, but kept for context.

// Example hashPassword function (Note: Hashing should ideally happen on the backend)
export function hashPassword(password) {
  const salt = bcrypt.genSaltSync(10);
  return bcrypt.hashSync(password, salt);
}

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [activeSection, setActiveSection] = useState(null);
    const [patients, setPatients] = useState([]); // This state is declared but not used in the provided snippet
    const [contactDetails, setContactDetails] = useState([]); // State for contact details

    // Doctor form state - updated to match backend expectations
    const [doctorForm, setDoctorForm] = useState({
        doctorId: '',
        name: '',
        specialty: '',
        phone: '',
        email: '',
        password: ''
    });
    const [doctorId, setDoctorId] = useState('');

    // Patient form state - updated to match backend expectations
    const [patientForm, setPatientForm] = useState({
        fullName: '',
        phone: '',
        dob: '',
        address: '',
        password: ''
    });
    const [patientId, setPatientId] = useState('');
    const [viewedPatient, setViewedPatient] = useState(null);
    // New states for appointments
    const [upcomingAppointments, setUpcomingAppointments] = useState([]);
    const [pastAppointments, setPastAppointments] = useState([]);
    // New state for patient reports
    const [patientReports, setPatientReports] = useState([]);


    // Report form state
    const [reportForm, setReportForm] = useState({
        patientId: '',
        reportType: '',
        date: new Date().toISOString().split('T')[0],
        file: null
    });

    useEffect(() => {
        // Check if admin is logged in
        const role = localStorage.getItem('role');
        if (role !== 'admin') {
            navigate('/login');
        }

        // Fetch contact details
        const fetchContactDetails = async () => {
    try {
        const response = await fetch('http://localhost:5000/api/contact-messages'); // Corrected endpoint
        if (response.ok) {
            const data = await response.json();
            setContactDetails(data);
        } else {
            console.error('Failed to fetch contact details:', response.statusText);
        }
    } catch (error) {
        console.error('Error fetching contact details:', error);
    }
};

        fetchContactDetails();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    const resetForms = () => {
        setPatientForm({
            fullName: '',
            phone: '',
            dob: '',
            address: '',
            password: ''
        });
        setDoctorForm({
            doctorId: '',
            name: '',
            specialty: '',
            phone: '',
            email: '',
            password: ''
        });
        setReportForm({
            patientId: '',
            reportType: '',
            date: new Date().toISOString().split('T')[0],
            file: null
        });
        setPatientId('');
        setDoctorId('');
        setViewedPatient(null);
        setUpcomingAppointments([]); // Reset appointments
        setPastAppointments([]);     // Reset appointments
        setPatientReports([]);       // Reset reports
    };

    const handlePatientAppointment = () => {
        navigate('/admin-dashboard/patient-appointment');
    };

    const handleAddPatient = () => {
        setActiveSection('addPatient');
        resetForms();
    };

    const handleDeletePatient = () => {
        setActiveSection('deletePatient');
        resetForms();
    };

    const handleViewPatient = () => {
        setActiveSection('viewPatient');
        resetForms();
    };

    const handleAddDoctor = () => {
        setActiveSection('addDoctor');
        resetForms();
    };

    const handleDeleteDoctor = () => {
        setActiveSection('deleteDoctor');
        resetForms();
    };

    const handleUploadReport = () => {
        setActiveSection('uploadReport');
        resetForms();
    };

    // Function to add a patient
    const addPatient = async (e) => {
        e.preventDefault();
        
        try {
            // Generate patient ID on the frontend to display to the admin
            const patientID = `PAT${Math.floor(1000 + Math.random() * 9000)}`;
            
            const response = await fetch('http://localhost:5000/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...patientForm,
                    patientID
                }),
            });

            const data = await response.json();

            if (response.ok) {
                alert(`Patient added successfully! Patient ID: ${data.patientID}`);
                resetForms();
                setActiveSection(null);
            } else {
                alert('Failed to add patient: ' + data.message);
            }
        } catch (error) {
            console.error('Error adding patient:', error);
            alert('Error adding patient. Please try again.');
        }
    };

    // Function to delete a patient
    const deletePatient = async (e) => {
        e.preventDefault();
        if (!patientId) {
            alert('Please enter a patient ID');
            return;
        }

        try {
            // First delete from registrations collection
            const response = await fetch(`http://localhost:5000/api/patients/${patientId}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                alert('Patient deleted successfully!');
                resetForms();
                setActiveSection(null);
            } else {
                const data = await response.json();
                alert('Failed to delete patient: ' + data.message);
            }
        } catch (error) {
            console.error('Error deleting patient:', error);
            alert('Error deleting patient. Please try again.');
        }
    };

    // Function to view a patient and their appointments and reports
    const viewPatient = async (e) => {
        e.preventDefault();
        if (!patientId) {
            alert('Please enter a patient ID');
            return;
        }

        try {
            // Fetch patient details
            const patientResponse = await fetch(`http://localhost:5000/api/patients/${patientId}`);
            
            if (patientResponse.ok) {
                const patientData = await patientResponse.json();
                setViewedPatient(patientData);

                // Fetch all appointments for the patient
                const appointmentsResponse = await fetch(`http://localhost:5000/api/patient/all-appointments/${patientId}`);
                if (appointmentsResponse.ok) {
                    const allAppointments = await appointmentsResponse.json();
                    
                    const now = new Date();
                    const upcoming = [];
                    const past = [];

                    allAppointments.forEach(appt => {
                        const apptDate = new Date(appt.date);
                        if (apptDate >= now) {
                            upcoming.push(appt);
                        } else {
                            past.push(appt);
                        }
                    });

                    setUpcomingAppointments(upcoming);
                    setPastAppointments(past);

                } else {
                    console.error('Failed to fetch patient appointments:', appointmentsResponse.statusText);
                    setUpcomingAppointments([]);
                    setPastAppointments([]);
                }

                // Fetch patient reports
                const reportsResponse = await fetch(`http://localhost:5000/api/reports/${patientId}`);
                if (reportsResponse.ok) {
                    const reportsData = await reportsResponse.json();
                    setPatientReports(reportsData);
                } else {
                    console.error('Failed to fetch patient reports:', reportsResponse.statusText);
                    setPatientReports([]);
                }

            } else {
                const errorData = await patientResponse.json();
                alert('Failed to fetch patient data: ' + errorData.message);
                setViewedPatient(null);
                setUpcomingAppointments([]);
                setPastAppointments([]);
                setPatientReports([]);
            }
        } catch (error) {
            console.error('Error fetching patient data, appointments, or reports:', error);
            alert('Error fetching patient data, appointments, or reports. Please try again.');
            setViewedPatient(null);
            setUpcomingAppointments([]);
            setPastAppointments([]);
            setPatientReports([]);
        }
    };

    // Function to add a doctor
    const addDoctor = async (e) => {
        e.preventDefault();
        
        try {
            // Generate doctor ID
            const doctorId = `DOC${Math.floor(1000 + Math.random() * 9000)}`;
            
            // Create doctor in the doctors collection
            const response = await fetch('http://localhost:5000/api/add-doctor', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    doctorId,
                    name: doctorForm.name,
                    specialty: doctorForm.specialty,
                    phone: doctorForm.phone,
                    email: doctorForm.email
                }),
            });

            if (response.ok) {
                // Create login entry for the doctor
                // Note: Hashing password on the frontend is generally not recommended for security.
                // The backend should handle password hashing. Assuming for now that the backend
                // '/api/create-doctor-login' endpoint handles its own hashing.
                const loginResponse = await fetch('http://localhost:5000/api/create-doctor-login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        id: doctorId,
                        password: doctorForm.password, // Send plain password, backend should hash
                        name: doctorForm.name,
                        role: 'doctor'
                    }),
                });

                if (loginResponse.ok) {
                    alert(`Doctor added successfully! Doctor ID: ${doctorId}`);
                    resetForms();
                    setActiveSection(null);
                } else {
                    alert('Doctor added but login creation failed. Please contact system administrator.');
                }
            } else {
                const data = await response.json();
                alert('Failed to add doctor: ' + data.message);
            }
        } catch (error) {
            console.error('Error adding doctor:', error);
            alert('Error adding doctor. Please try again.');
        }
    };

    // Function to delete a doctor
    const deleteDoctor = async (e) => {
        e.preventDefault();
        if (!doctorId) {
            alert('Please enter a doctor ID');
            return;
        }

        try {
            const response = await fetch(`http://localhost:5000/api/delete-doctor/${doctorId}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                // Also delete the doctor's login entry
                const loginResponse = await fetch(`http://localhost:5000/api/delete-doctor-login/${doctorId}`, {
                    method: 'DELETE',
                });

                if (loginResponse.ok) {
                    alert('Doctor deleted successfully!');
                } else {
                    alert('Doctor deleted but login entry removal failed. Please contact system administrator.');
                }
                resetForms();
                setActiveSection(null);
            } else {
                const data = await response.json();
                alert('Failed to delete doctor: ' + data.message);
            }
        } catch (error) {
            console.error('Error deleting doctor:', error);
            alert('Error deleting doctor. Please try again.');
        }
    };

    // Function to upload a report for a patient
    const uploadReport = async (e) => {
        e.preventDefault();
        if (!reportForm.file || !reportForm.patientId || !reportForm.reportType || !reportForm.date) {
            alert('Please fill all fields and select a file to upload.');
            return;
        }

        const formData = new FormData();
        formData.append('file', reportForm.file);
        formData.append('patientId', reportForm.patientId);
        formData.append('reportType', reportForm.reportType);
        formData.append('date', reportForm.date);

        try {
            const response = await fetch('http://localhost:5000/api/upload-report', {
                method: 'POST',
                body: formData,
            });

            if (response.ok) {
                alert('Report uploaded successfully!');
                resetForms();
                setActiveSection(null);
            } else {
                const data = await response.json();
                alert('Failed to upload report: ' + data.message);
            }
        } catch (error) {
            console.error('Error uploading report:', error);
            alert('Error uploading report. Please try again.');
        }
    };

    return (
        <div>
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

            {/* Welcome Message */}
            <div className="container my-4">
                <h2 className="text-center">Welcome to Admin Dashboard</h2>
                <div className="text-center my-3">
                    <button className="btn btn-info" onClick={handlePatientAppointment}>
                        Patient Appointment
                    </button>
                </div>
                
            
                <div className="row text-center mt-4">
                    <div className="col-md-4 mb-3">
                        <div className="card shadow p-3 h-100">
                            <h5 className="card-title">Patient Management</h5>
                            <div className="d-grid gap-2 mt-3">
                                <button className="btn btn-primary" onClick={handleAddPatient}>Add Patient</button>
                                <button className="btn btn-danger" onClick={handleDeletePatient}>Delete Patient</button>
                                <button className="btn btn-info" onClick={handleViewPatient}>View Patient</button>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-4 mb-3">
                        <div className="card shadow p-3 h-100">
                            <h5 className="card-title">Doctor Management</h5>
                            <div className="d-grid gap-2 mt-3">
                                <button className="btn btn-primary" onClick={handleAddDoctor}>Add Doctor</button>
                                <button className="btn btn-danger" onClick={handleDeleteDoctor}>Delete Doctor</button>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-4 mb-3">
                        <div className="card shadow p-3 h-100">
                            <h5 className="card-title">Report Management</h5>
                            <button className="btn btn-success mt-3" onClick={handleUploadReport}>
                                Upload Patient Report
                            </button>
                        </div>
                    </div>
                </div>

                {/* Dynamic Sections Based on Selection */}
                <div className="mt-4">
                    {activeSection === 'addPatient' && (
                        <div className="card shadow p-4">
                            <h4 className="mb-4">Add New Patient</h4>
                            <form onSubmit={addPatient}>
                                <div className="mb-3">
                                    <label className="form-label">Full Name</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={patientForm.fullName}
                                        onChange={(e) => setPatientForm({ ...patientForm, fullName: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Phone Number</label>
                                    <input
                                        type="tel"
                                        className="form-control"
                                        value={patientForm.phone}
                                        onChange={(e) => setPatientForm({ ...patientForm, phone: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Date of Birth</label>
                                    <input
                                        type="date"
                                        className="form-control"
                                        value={patientForm.dob}
                                        onChange={(e) => setPatientForm({ ...patientForm, dob: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Address</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={patientForm.address}
                                        onChange={(e) => setPatientForm({ ...patientForm, address: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Password</label>
                                    <input
                                        type="password"
                                        className="form-control"
                                        value={patientForm.password}
                                        onChange={(e) => setPatientForm({ ...patientForm, password: e.target.value })}
                                        required
                                    />
                                </div>
                                <button type="submit" className="btn btn-primary">Register Patient</button>
                            </form>
                        </div>
                    )}

                    {activeSection === 'deletePatient' && (
                        <div className="card shadow p-4">
                            <h4 className="mb-4">Delete Patient</h4>
                            <form onSubmit={deletePatient}>
                                <div className="mb-3">
                                    <label className="form-label">Patient ID</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Enter Patient ID (e.g., PAT1234)"
                                        value={patientId}
                                        onChange={(e) => setPatientId(e.target.value)}
                                        required
                                    />
                                </div>
                                <button type="submit" className="btn btn-danger">Delete Patient</button>
                            </form>
                        </div>
                    )}

                    {activeSection === 'viewPatient' && (
                        <div className="card shadow p-4">
                            <h4 className="mb-4">View Patient Details</h4>
                            <form onSubmit={viewPatient}>
                                <div className="mb-3">
                                    <label className="form-label">Patient ID</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Enter Patient ID (e.g., PAT1234)"
                                        value={patientId}
                                        onChange={(e) => setPatientId(e.target.value)}
                                        required
                                    />
                                </div>
                                <button type="submit" className="btn btn-info">View Details</button>
                            </form>

                            {viewedPatient && (
                                <div className="mt-4 p-3 border rounded bg-light">
                                    <h5>Patient Information</h5>
                                    <div className="row">
                                        <div className="col-md-6">
                                            <p><strong>Full Name:</strong> {viewedPatient.fullName}</p>
                                            <p><strong>Phone Number:</strong> {viewedPatient.phone}</p>
                                        </div>
                                        <div className="col-md-6">
                                            <p><strong>Date of Birth:</strong> {new Date(viewedPatient.dob).toLocaleDateString()}</p>
                                            <p><strong>Address:</strong> {viewedPatient.address}</p>
                                        </div>
                                    </div>

                                    {/* Upcoming Appointments */}
                                    <h5 className="mt-4">Upcoming Appointments</h5>
                                    {upcomingAppointments.length === 0 ? (
                                        <p className="text-muted">No upcoming appointments found.</p>
                                    ) : (
                                        <div className="table-responsive">
                                            <table className="table table-bordered table-hover table-sm">
                                                <thead className="table-primary">
                                                    <tr>
                                                        <th>Doctor</th>
                                                        <th>Service</th>
                                                        <th>Date</th>
                                                        <th>Time</th>
                                                        <th>Status</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {upcomingAppointments.map((appt) => (
                                                        <tr key={appt.id}>
                                                            <td>{appt.doctorName || 'N/A'}</td>
                                                            <td>{appt.service || 'N/A'}</td>
                                                            <td>{new Date(appt.date).toLocaleDateString()}</td>
                                                            <td>{appt.time || 'N/A'}</td>
                                                            <td>{appt.status || 'N/A'}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}

                                    {/* Past Appointments */}
                                    <h5 className="mt-4">Past Appointments</h5>
                                    {pastAppointments.length === 0 ? (
                                        <p className="text-muted">No past appointments found.</p>
                                    ) : (
                                        <div className="table-responsive">
                                            <table className="table table-bordered table-hover table-sm">
                                                <thead className="table-secondary">
                                                    <tr>
                                                        <th>Doctor</th>
                                                        <th>Service</th>
                                                        <th>Date</th>
                                                        <th>Time</th>
                                                        <th>Status</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {pastAppointments.map((appt) => (
                                                        <tr key={appt.id}>
                                                            <td>{appt.doctorName || 'N/A'}</td>
                                                            <td>{appt.service || 'N/A'}</td>
                                                            <td>{new Date(appt.date).toLocaleDateString()}</td>
                                                            <td>{appt.time || 'N/A'}</td>
                                                            <td>{appt.status || 'N/A'}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}

                                    {/* Patient Reports */}
                                    <h5 className="mt-4">Patient Reports</h5>
                                    {patientReports.length === 0 ? (
                                        <p className="text-muted">No reports found for this patient.</p>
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
                            )}
                        </div>
                    )}

                    {activeSection === 'addDoctor' && (
                        <div className="card shadow p-4">
                            <h4 className="mb-4">Add New Doctor</h4>
                            <form onSubmit={addDoctor}>
                                <div className="mb-3">
                                    <label className="form-label">Full Name</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={doctorForm.name}
                                        onChange={(e) => setDoctorForm({ ...doctorForm, name: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Specialization</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={doctorForm.specialty}
                                        onChange={(e) => setDoctorForm({ ...doctorForm, specialty: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Phone Number</label>
                                    <input
                                        type="tel"
                                        className="form-control"
                                        value={doctorForm.phone}
                                        onChange={(e) => setDoctorForm({ ...doctorForm, phone: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Email</label>
                                    <input
                                        type="email"
                                        className="form-control"
                                        value={doctorForm.email}
                                        onChange={(e) => setDoctorForm({ ...doctorForm, email: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Password</label>
                                    <input
                                        type="password"
                                        className="form-control"
                                        value={doctorForm.password}
                                        onChange={(e) => setDoctorForm({ ...doctorForm, password: e.target.value })}
                                        required
                                    />
                                </div>
                                <button type="submit" className="btn btn-primary">Register Doctor</button>
                            </form>
                        </div>
                    )}

                    {activeSection === 'deleteDoctor' && (
                        <div className="card shadow p-4">
                            <h4 className="mb-4">Delete Doctor</h4>
                            <form onSubmit={deleteDoctor}>
                                <div className="mb-3">
                                    <label className="form-label">Doctor ID</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Enter Doctor ID (e.g., DOC1234)"
                                        value={doctorId}
                                        onChange={(e) => setDoctorId(e.target.value)}
                                        required
                                    />
                                </div>
                                <button type="submit" className="btn btn-danger">Delete Doctor</button>
                            </form>
                        </div>
                    )}

                    {activeSection === 'uploadReport' && (
                        <div className="card shadow p-4">
                            <h4 className="mb-4">Upload Patient Report</h4>
                            <form onSubmit={uploadReport}>
                                <div className="mb-3">
                                    <label className="form-label">Patient ID</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Enter Patient ID (e.g., PAT1234)"
                                        value={reportForm.patientId}
                                        onChange={(e) => setReportForm({ ...reportForm, patientId: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Report Type</label>
                                    <select 
                                        className="form-select"
                                        value={reportForm.reportType}
                                        onChange={(e) => setReportForm({ ...reportForm, reportType: e.target.value })}
                                        required
                                    >
                                        <option value="">Select Report Type</option>
                                        <option value="Blood Test">Blood Test</option>
                                        <option value="X-Ray">X-Ray</option>
                                        <option value="MRI">MRI</option>
                                        <option value="CT Scan">CT Scan</option>
                                        <option value="Ultrasound">Ultrasound</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Report Date</label>
                                    <input
                                        type="date"
                                        className="form-control"
                                        value={reportForm.date}
                                        onChange={(e) => setReportForm({ ...reportForm, date: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Report File</label>
                                    <input
                                        type="file"
                                        className="form-control"
                                        onChange={(e) => setReportForm({ ...reportForm, file: e.target.files[0] })}
                                        required
                                    />
                                </div>
                                <button type="submit" className="btn btn-success">Upload Report</button>
                            </form>
                        </div>
                    )}
                </div>
            </div>

            {/* Display Contact Details above the Footer */}
            <div className="container my-4">
                <div className="card shadow p-4">
                    <h4 className="mb-4">Contact Messages</h4>
                    {contactDetails.length === 0 ? (
                        <p className="text-muted">No contact messages found.</p>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-bordered table-hover">
                                <thead className="table-info">
                                    <tr>
                                        <th>Full Name</th>
                                        <th>Email</th>
                                        <th>Phone Number</th>
                                        <th>Message</th>
                                        <th>Received At</th>
                                    </tr>
                                </thead>
                                <tbody>
    {contactDetails.map((contact) => (
        <tr key={contact._id}>
            <td>{contact.fullName || 'N/A'}</td> {/* Ensure this matches the updated schema */}
            <td>{contact.email || 'N/A'}</td>
            <td>{contact.phone || 'N/A'}</td> {/* Ensure this matches the updated schema */}
            <td>{contact.message || 'N/A'}</td>
            <td>{contact.createdAt ? new Date(contact.createdAt).toLocaleString() : 'N/A'}</td>
        </tr>
    ))}
</tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default AdminDashboard;
