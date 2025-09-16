// backend/server.js

const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');


const app = express();
const port = 5000;

app.use(cors());
app.use(bodyParser.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads'))); // Serve files from the uploads directory

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname),
});
const upload = multer({ storage });

const mongoURI = 'mongodb://localhost:27017/mediCoreDB';

mongoose.connect(mongoURI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.error('MongoDB connection error:', err));

// Helper function to hash passwords
async function hashPassword(password) {
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
}

// Schemas and Models

const appointmentSchema = new mongoose.Schema({
    patientId: { type: String, required: true },
    patientName: String, // Added for easier display on doctor's dashboard
    doctorName: String,
    service: String,
    date: Date,
    timeSlot: String,
    status: { type: String, enum: ['Confirmed', 'Pending', 'Cancelled', 'Completed'], default: 'Pending' },
    createdAt: { type: Date, default: Date.now }
});
const Appointment = mongoose.model('Appointment', appointmentSchema);

const registrationSchema = new mongoose.Schema({
    fullName: String,
    phone: String,
    dob: Date,
    address: String,
    patientID: String,
    password: String,
    createdAt: { type: Date, default: Date.now }
});
const Registration = mongoose.model('Registration', registrationSchema);

const bookAppointmentSchema = new mongoose.Schema({
    patientName: { type: String, required: true },
    phoneNumber: { type: String, required: true },
    dob: { type: Date, required: true },
    service: { type: String, required: true },
    doctorName: { type: String, required: true },
    date: { type: Date, required: true },
    timeSlot: { type: String, required: true },
    // Adding a status field to BookAppointment schema for consistency with Doctor Dashboard
    status: { type: String, enum: ['Confirmed', 'Pending', 'Cancelled', 'Completed'], default: 'Pending' },
    createdAt: { type: Date, default: Date.now },
});

const BookAppointment = mongoose.model('BookAppointment', bookAppointmentSchema, 'bookappointment');


const doctorSchema = new mongoose.Schema({
    doctorId: { type: String, unique: true },
    name: String,
    specialty: String,
    phone: String,
    email: String,
    // ADDED: Fields for doctor availability
    availabilityStatus: { type: String, enum: ['Available', 'Unavailable'], default: 'Available' },
    unavailableUntil: { type: Date, default: null }, // Date until which the doctor is unavailable
    createdAt: { type: Date, default: Date.now }
});
const Doctor = mongoose.model('Doctor', doctorSchema);

const adminSchema = new mongoose.Schema({
    adminId: String,
    password: String,
    createdAt: { type: Date, default: Date.now }
});
const Admin = mongoose.model('Admin', adminSchema);

const loginSchema = new mongoose.Schema({
    id: String,
    password: String,
    name: String,
    role: String,
    createdAt: { type: Date, default: Date.now }
});
const Login = mongoose.model('Login', loginSchema);

const feedbackSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String }, // Assuming email might be optional based on your Feedback.js state
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true }, // 'comment' matches what Feedback.js will send
    createdAt: { type: Date, default: Date.now }
});

const FeedbackModel = mongoose.model('Feedback', feedbackSchema);

const contactSchema = new mongoose.Schema({
    fullName: String, // Changed from 'name' to 'fullName'
    email: String,
    phone: String, // Changed from 'phone' to 'phoneNumber'
    message: String,
    createdAt: { type: Date, default: Date.now }
});
const Contact = mongoose.model('Contact', contactSchema);

const reportSchema = new mongoose.Schema({
    patientId: String,
    doctorId: String,
    reportType: String,
    date: Date,
    fileName: String,
    filePath: String,
    uploadDate: { type: Date, default: Date.now },
});
const Report = mongoose.model('Report', reportSchema);

// Helper function for consistent error responses
const sendErrorResponse = (res, statusCode, message, error = null) => {
    console.error(message, error);
    res.status(statusCode).json({ message });
};


// Fetch all appointments for a doctor
// IMPORTANT: In a real application, you'd secure this with authentication
// and retrieve the doctor's ID from a token to fetch *only their* appointments.
// For now, it fetches all appointments and assumes the frontend filters by doctorName.
// UPDATED: This now explicitly takes doctorId as a parameter.
app.get('/api/doctor/:doctorId/appointments', async (req, res) => {
    try {
        const { doctorId } = req.params;
        console.log(`Workspaceing appointments for doctor ID: ${doctorId}`);

        // Find the doctor's name using their ID
        const doctor = await Doctor.findOne({ doctorId: doctorId });
        if (!doctor) {
            return res.status(404).json({ message: 'Doctor not found.' });
        }
        const doctorName = doctor.name; // Get the doctor's name from their ID

        let appointments = [];
        let bookAppointments = [];

        // Fetch from the 'Appointment' collection based on doctorName
        appointments = await Appointment.find({ doctorName: doctorName });

        // Fetch from the 'bookappointment' collection based on doctorName
        bookAppointments = await BookAppointment.find({ doctorName: doctorName });

        // Combine and format appointments from 'Appointment' collection
        const formattedAppointments = await Promise.all(appointments.map(async (appointment) => {
            const patient = await Registration.findOne({ patientID: appointment.patientId });
            return {
                id: appointment._id, // MongoDB's _id
                patientName: patient ? patient.fullName : 'Unknown Patient',
                service: appointment.service,
                doctorName: appointment.doctorName, // Ensure doctorName is included
                date: appointment.date,
                timeSlot: appointment.timeSlot, // Changed 'time' to 'timeSlot' for consistency
                status: appointment.status,
                source: 'Scheduled Appointment' // To differentiate the source
            };
        }));

        // Format appointments from 'BookAppointment' collection
        const formattedBookAppointments = bookAppointments.map(bookAppt => ({
            id: bookAppt._id,
            patientName: bookAppt.patientName,
            service: bookAppt.service,
            doctorName: bookAppt.doctorName,
            date: bookAppt.date,
            timeSlot: bookAppt.timeSlot, // Changed 'time' to 'timeSlot' for consistency
            status: bookAppt.status, // Use the status from the bookAppointment schema
            source: 'Website Booking Form' // To differentiate the source
        }));

        // Combine both sets of appointments
        const allDoctorAppointments = [...formattedAppointments, ...formattedBookAppointments];

        // Sort appointments by date (e.g., newest first)
        allDoctorAppointments.sort((a, b) => {
            // Sort by date, then by timeSlot
            const dateA = new Date(a.date);
            const dateB = new Date(b.date);
            if (dateA.getTime() !== dateB.getTime()) {
                return dateA - dateB; // Sort by date ascending
            }
            // If dates are the same, sort by timeSlot string comparison
            return a.timeSlot.localeCompare(b.timeSlot);
        });

        res.status(200).json(allDoctorAppointments);
    } catch (error) {
        sendErrorResponse(res, 500, 'Failed to fetch doctor appointments.', error);
    }
});


// Update appointment status by ID
app.put('/api/doctor/appointments/:appointmentId/status', async (req, res) => {
    const { appointmentId } = req.params;
    const { status } = req.body; // new status (e.g., 'Confirmed', 'Completed')

    try {
        // First, try to find and update in the 'Appointment' collection
        let updatedAppointment = await Appointment.findByIdAndUpdate(
            appointmentId,
            { status: status },
            { new: true } // Return the updated document
        );

        // If not found in 'Appointment', try in 'BookAppointment'
        if (!updatedAppointment) {
            updatedAppointment = await BookAppointment.findByIdAndUpdate(
                appointmentId,
                { status: status },
                { new: true }
            );
        }

        if (!updatedAppointment) {
            return res.status(404).json({ message: 'Appointment not found.' });
        }

        res.status(200).json({
            message: 'Appointment status updated successfully!',
            appointment: {
                id: updatedAppointment._id,
                patientName: updatedAppointment.patientName, // Include for frontend consistency
                service: updatedAppointment.service,
                date: updatedAppointment.date,
                time: updatedAppointment.timeSlot, // Ensure consistency with timeSlot
                status: updatedAppointment.status,
            }
        });
    } catch (error) {
        sendErrorResponse(res, 500, 'Failed to update appointment status.', error);
    }
});


// Patient Management API Endpoints


// Register/Add new patient
app.post('/api/register', async (req, res) => {
    try {
        const { fullName, phone, dob, address, password, patientID } = req.body;

        // Generate patient ID if not provided
        const generatedPatientID = patientID || `PAT${Math.floor(1000 + Math.random() * 9000)}`;

        // Hash the password
        const hashedPassword = await hashPassword(password);

        console.log('Registering user:', { fullName, phone, dob, address, patientID: generatedPatientID });

        const newRegistration = new Registration({
            fullName,
            phone,
            dob,
            address,
            patientID: generatedPatientID,
            password: hashedPassword
        });
        await newRegistration.save();

        // Create a login entry in the Login model
        const newLogin = new Login({
            id: generatedPatientID,
            password: hashedPassword,
            role: 'patient'
        });
        await newLogin.save();

        console.log('User registered successfully with Patient ID:', generatedPatientID);
        res.status(201).json({
            message: `Successfully Registered! Your Patient ID is: ${generatedPatientID}`,
            patientID: generatedPatientID
        });
    } catch (error) {
        sendErrorResponse(res, 500, 'Failed to register user.', error);
    }
});

// Delete patient
app.delete('/api/patients/:patientId', async (req, res) => {
    const patientId = req.params.patientId;
    console.log('Deleting account for patient ID:', patientId);
    try {
        // Delete from Registration model
        const deletedPatient = await Registration.findOneAndDelete({ patientID: patientId });
        if (!deletedPatient) {
            console.log('Patient not found for deletion.');
            return res.status(404).json({ message: 'Patient not found.' });
        }

        // Delete the corresponding login entry
        await Login.findOneAndDelete({ id: patientId, role: 'patient' });

        // Optionally delete patient's appointments
        await Appointment.deleteMany({ patientId });

        // Optionally delete patient's reports
        await Report.deleteMany({ patientId });

        res.json({ message: 'Patient deleted successfully!' });
    } catch (error) {
        sendErrorResponse(res, 500, 'Failed to delete patient.', error);
    }
});

// Get patient details
app.get('/api/patients/:patientId', async (req, res) => {
    const patientId = req.params.patientId;
    console.log('Fetching patient data for ID:', patientId);
    try {
        const patient = await Registration.findOne({ patientID: patientId });
        if (!patient) {
            console.log('Patient not found.');
            return res.status(404).json({ message: 'Patient not found.' });
        }
        console.log('Patient data found:', patient);
        res.json({
            fullName: patient.fullName,
            phone: patient.phone,
            dob: patient.dob,
            address: patient.address
        });
    } catch (error) {
        sendErrorResponse(res, 500, 'Failed to fetch patient data.', error);
    }
});

// Update patient profile
app.put('/api/patients/:patientId', async (req, res) => {
    const patientId = req.params.patientId;
    const { fullName, phone, dob, address } = req.body;
    console.log('Updating profile for patient ID:', patientId, req.body);
    try {
        const updatedPatient = await Registration.findOneAndUpdate(
            { patientID: patientId },
            { fullName, phone, dob, address },
            { new: true }
        );
        if (!updatedPatient) {
            console.log('Patient not found for update.');
            return res.status(404).json({ message: 'Patient not found.' });
        }
        console.log('Updated patient:', updatedPatient);
        res.json({ message: 'Profile updated successfully!', patient: updatedPatient });
    } catch (error) {
        sendErrorResponse(res, 500, 'Failed to update profile.', error);
    }
});

// Change patient password
app.put('/api/patients/:patientId/change-password', async (req, res) => {
    const patientId = req.params.patientId;
    const { currentPassword, newPassword } = req.body;
    console.log('Changing password for patient ID:', patientId);
    try {
        const patient = await Registration.findOne({ patientID: patientId });
        if (!patient) {
            console.log('Patient not found.');
            return res.status(404).json({ message: 'Patient not found.' });
        }

        const passwordMatch = await bcrypt.compare(currentPassword, patient.password);
        if (!passwordMatch) {
            console.log('Invalid current password.');
            return res.status(401).json({ message: 'Invalid current password.' });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        patient.password = hashedPassword;
        await patient.save();

        // Update password in the Login model as well
        await Login.findOneAndUpdate({ id: patient.patientID, role: 'patient' }, { password: hashedPassword });

        res.json({ message: 'Password updated successfully!' });
    } catch (error) {
        sendErrorResponse(res, 500, 'Failed to update password.', error);
    }
});


// Doctor Management API Endpoints


// Add Doctor
app.post('/api/add-doctor', async (req, res) => {
    try {
        const { doctorId, name, specialty, phone, email } = req.body;

        if (!name || !specialty) {
            return res.status(400).json({ message: 'Name and specialty are required' });
        }

        // Check if doctor already exists
        const existingDoctor = await Doctor.findOne({ doctorId });
        if (existingDoctor) {
            return res.status(409).json({ message: 'Doctor with this ID already exists' });
        }

        const newDoctor = new Doctor({
            doctorId,
            name,
            specialty,
            phone,
            email
        });

        await newDoctor.save();
        res.status(201).json({
            message: 'Doctor added successfully',
            doctorId
        });
    } catch (error) {
        console.error('Error adding doctor:', error);
        res.status(500).json({ message: 'Failed to add doctor' });
    }
});

// Create doctor login
app.post('/api/create-doctor-login', async (req, res) => {
    try {
        const { id, password, name, role } = req.body;

        if (!id || !password || !role) {
            return res.status(400).json({ message: 'ID, password and role are required' });
        }

        // Check if login already exists
        const existingLogin = await Login.findOne({ id, role });
        if (existingLogin) {
            return res.status(409).json({ message: 'Login for this doctor already exists' });
        }

        const hashedPassword = await hashPassword(password);

        const newLogin = new Login({
            id,
            password: hashedPassword,
            name,
            role
        });

        await newLogin.save();
        res.status(201).json({ message: 'Doctor login created successfully' });
    } catch (error) {
        console.error('Error creating doctor login:', error);
        res.status(500).json({ message: 'Failed to create doctor login' });
    }
});

// Delete Doctor
app.delete('/api/delete-doctor/:doctorId', async (req, res) => {
    try {
        const { doctorId } = req.params;
        const deleted = await Doctor.findOneAndDelete({ doctorId });

        if (deleted) {
            res.json({ message: `Doctor with ID ${doctorId} deleted successfully` });
        } else {
            res.status(404).json({ message: `Doctor with ID ${doctorId} not found` });
        }
    } catch (error) {
        console.error('Error deleting doctor:', error);
        res.status(500).json({ message: 'Failed to delete doctor' });
    }
});

// Delete doctor login
app.delete('/api/delete-doctor-login/:doctorId', async (req, res) => {
    try {
        const { doctorId } = req.params;
        const deleted = await Login.findOneAndDelete({ id: doctorId, role: 'doctor' });

        if (deleted) {
            res.json({ message: `Doctor login with ID ${doctorId} deleted successfully` });
        } else {
            res.status(404).json({ message: `Doctor login with ID ${doctorId} not found` });
        }
    } catch (error) {
        console.error('Error deleting doctor login:', error);
        res.status(500).json({ message: 'Failed to delete doctor login' });
    }
});


// Report Management API Endpoints


// Upload Report
app.post('/api/upload-report', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'Report file is required' });
        }

        const { patientId, reportType, date } = req.body;

        if (!patientId || !reportType || !date) {
            return res.status(400).json({ message: 'Patient ID, report type, and date are required' });
        }

        // Verify patient exists
        const patient = await Registration.findOne({ patientID: patientId });
        if (!patient) {
            return res.status(404).json({ message: 'Patient not found' });
        }

        const newReport = new Report({
            patientId,
            reportType,
            date: new Date(date),
            fileName: req.file.originalname,
            filePath: req.file.path,
        });

        await newReport.save();
        res.status(201).json({ message: 'Report uploaded successfully' });
    } catch (error) {
        console.error('Error uploading report:', error);
        res.status(500).json({ message: 'Failed to upload report' });
    }
});

// NEW: Get reports by patient ID
app.get('/api/reports/:patientId', async (req, res) => {
    try {
        const { patientId } = req.params;
        console.log(`Fetching reports for patient ID: ${patientId}`);
        const reports = await Report.find({ patientId });
        res.status(200).json(reports);
    } catch (error) {
        sendErrorResponse(res, 500, 'Failed to fetch patient reports.', error);
    }
});


// Authentication API Endpoints


// Login endpoint that works for patients, doctors, and admins
app.post('/api/login', async (req, res) => {
    try {
        const { id, password, role } = req.body;
        console.log('Logging in user:', { id, role });

        const userLogin = await Login.findOne({ id, role });
        console.log('Login data found:', userLogin);

        if (!userLogin) {
            console.log('Invalid credentials - user not found.');
            return res.status(401).json({ message: 'Invalid credentials.' });
        }

        const passwordMatch = await bcrypt.compare(password, userLogin.password);
        if (!passwordMatch) {
            console.log('Invalid credentials - password mismatch.');
            return res.status(401).json({ message: 'Invalid credentials.' });
        }

        // Specific validation for different roles could be added here
        if (role === 'doctor') {
            const doctor = await Doctor.findOne({ doctorId: id });
            if (!doctor) {
                return res.status(401).json({ message: 'Invalid credentials.' });
            }
        } else if (role === 'patient') {
            const patient = await Registration.findOne({ patientID: id });
            if (!patient) {
                return res.status(401).json({ message: 'Invalid credentials.' });
            }
        }

        res.status(200).json({
            message: 'Login successful!',
            role,
            id,
            name: userLogin.name
        });
    } catch (error) {
        sendErrorResponse(res, 500, 'Failed to login.', error);
    }
});


// Appointment Management API Endpoints

// NEW API ENDPOINT FOR ALL PATIENT APPOINTMENTS (for admin view)
app.get('/api/all-patient-appointments', async (req, res) => {
    console.log('Fetching all appointments for all patients (admin view)');
    try {
        let appointments = [];
        let bookAppointments = [];

        // Fetch all appointments from the 'Appointment' collection
        appointments = await Appointment.find({});

        // Fetch all appointments from the 'bookappointment' collection
        bookAppointments = await BookAppointment.find({});

        // Format appointments from 'Appointment' collection
        const formattedAppointments = await Promise.all(appointments.map(async (appointment) => {
            const patient = await Registration.findOne({ patientID: appointment.patientId });
            return {
                id: appointment._id,
                patientName: patient ? patient.fullName : 'Unknown Patient',
                doctorName: appointment.doctorName,
                service: appointment.service,
                date: appointment.date,
                time: appointment.timeSlot,
                status: appointment.status,
                source: 'Scheduled Appointment'
            };
        }));

        // Format appointments from 'BookAppointment' collection
        const formattedBookAppointments = bookAppointments.map(bookAppt => ({
            id: bookAppt._id,
            patientName: bookAppt.patientName,
            doctorName: bookAppt.doctorName,
            service: bookAppt.service,
            date: bookAppt.date,
            time: bookAppt.timeSlot,
            status: bookAppt.status,
            source: 'Website Booking Form'
        }));

        // Combine both sets of appointments
        const allCombinedAppointments = [...formattedAppointments, ...formattedBookAppointments];

        // Sort appointments by date (e.g., newest first)
        allCombinedAppointments.sort((a, b) => new Date(b.date) - new Date(a.date));

        res.status(200).json(allCombinedAppointments);
    } catch (error) {
        sendErrorResponse(res, 500, 'Failed to fetch all patient appointments.', error);
    }
});


// NEW API ENDPOINT FOR PATIENT APPOINTMENTS (to combine upcoming and past, with doctor name)
app.get('/api/patient/all-appointments/:patientId', async (req, res) => {
    const patientId = req.params.patientId;
    console.log('Fetching all appointments for patient ID:', patientId);
    try {
        let appointments = [];
        let bookAppointments = [];

        // Fetch from the 'Appointment' collection for the specific patient
        appointments = await Appointment.find({ patientId: patientId });

        // Fetch from the 'bookappointment' collection, matching patientName if possible
        // Note: BookAppointment does not have patientId, so we'll match by patientName
        // In a real system, you might want to link BookAppointment to Registration more explicitly.
        const patientDetails = await Registration.findOne({ patientID: patientId });
        if (patientDetails) {
            bookAppointments = await BookAppointment.find({ patientName: patientDetails.fullName });
        }

        // Format appointments from 'Appointment' collection
        const formattedAppointments = appointments.map(appointment => ({
            id: appointment._id,
            patientName: appointment.patientName,
            doctorName: appointment.doctorName, // Include doctorName
            service: appointment.service,
            date: appointment.date,
            time: appointment.timeSlot,
            status: appointment.status,
            source: 'Scheduled Appointment'
        }));

        // Format appointments from 'BookAppointment' collection
        const formattedBookAppointments = bookAppointments.map(bookAppt => ({
            id: bookAppt._id,
            patientName: bookAppt.patientName,
            doctorName: bookAppt.doctorName, // Include doctorName
            service: bookAppt.service,
            date: bookAppt.date,
            time: bookAppt.timeSlot,
            status: bookAppt.status,
            source: 'Website Booking Form'
        }));

        // Combine both sets of appointments
        const allPatientAppointments = [...formattedAppointments, ...formattedBookAppointments];

        // Sort appointments by date (e.g., newest first)
        allPatientAppointments.sort((a, b) => new Date(b.date) - new Date(a.date));

        res.status(200).json(allPatientAppointments);
    } catch (error) {
        sendErrorResponse(res, 500, 'Failed to fetch patient appointments.', error);
    }
});


// Fetch upcoming appointments for a patient
app.get('/api/appointments/upcoming/:patientId', async (req, res) => {
    const patientId = req.params.patientId;
    console.log('Fetching upcoming appointments for patient ID:', patientId);
    try {
        const appointments = await Appointment.find({
            patientId: patientId,
            date: { $gte: new Date() }
        }).sort({ date: 1 });
        console.log('Upcoming appointments:', appointments);
        res.json(appointments);
    } catch (error) {
        sendErrorResponse(res, 500, 'Failed to fetch upcoming appointments.', error);
    }
});

// Fetch past appointments for a patient
app.get('/api/appointments/past/:patientId', async (req, res) => {
    const patientId = req.params.patientId;
    console.log('Fetching past appointments for patient ID:', patientId);
    try {
        const appointments = await Appointment.find({
            patientId: patientId, // Use String
            date: { $lt: new Date() },
            status: 'Completed'
        }).sort({ date: -1 });
        console.log('Past appointments:', appointments);
        res.json(appointments);
    } catch (error) {
        sendErrorResponse(res, 500, 'Failed to fetch past appointments.', error);
    }
});

// Reschedule an appointment
// IMPORTANT: Updated to accept newTimeSlot for consistency
app.put('/api/appointments/:appointmentId/reschedule', async (req, res) => {
    const appointmentId = req.params.appointmentId;
    const { newDateTime, newTimeSlot } = req.body; // Expect newTimeSlot as well
    console.log('Rescheduling appointment ID:', appointmentId, 'to:', newDateTime, 'with timeSlot:', newTimeSlot);
    try {
        const updatedAppointment = await Appointment.findByIdAndUpdate(
            appointmentId,
            { date: new Date(newDateTime), timeSlot: newTimeSlot }, // Update both date and timeSlot
            { new: true }
        );

        // If not found in 'Appointment', try in 'BookAppointment'
        if (!updatedAppointment) {
            updatedAppointment = await BookAppointment.findByIdAndUpdate(
                appointmentId,
                { date: new Date(newDateTime), timeSlot: newTimeSlot }, // Update both date and timeSlot
                { new: true }
            );
        }

        if (!updatedAppointment) {
            console.log('Appointment not found for rescheduling.');
            return res.status(404).json({ message: 'Appointment not found.' });
        }
        console.log('Rescheduled appointment:', updatedAppointment);
        res.json({ message: 'Appointment rescheduled successfully!', appointment: updatedAppointment });
    } catch (error) {
        sendErrorResponse(res, 500, 'Failed to reschedule appointment.', error);
    }
});

// Cancel an appointment
app.delete('/api/appointments/:appointmentId', async (req, res) => {
    const appointmentId = req.params.appointmentId;
    console.log('Cancelling appointment ID:', appointmentId);
    try {
        // Try to delete from Appointment collection
        let deletedAppointment = await Appointment.findByIdAndDelete(appointmentId);

        // If not found, try to delete from BookAppointment collection
        if (!deletedAppointment) {
            deletedAppointment = await BookAppointment.findByIdAndDelete(appointmentId);
        }

        if (!deletedAppointment) {
            console.log('Appointment not found for cancellation.');
            return res.status(404).json({ message: 'Appointment not found.' });
        }
        console.log('Deleted appointment:', deletedAppointment);
        res.json({ message: 'Appointment cancelled successfully!' });
    } catch (error) {
        sendErrorResponse(res, 500, 'Failed to cancel appointment.', error);
    }
});

app.post('/api/appointments', async (req, res) => {
    try {
        const { patientId, patientName, doctorName, service, date, timeSlot } = req.body; // Added patientName
        // Combine date and timeSlot into a single Date object
        const appointmentDateTime = new Date(`${date}T${timeSlot}:00`);

        console.log('Booking new appointment:', req.body, 'DateTime:', appointmentDateTime);

        const newAppointment = new Appointment({
            patientId,
            patientName, // Save patientName to the Appointment model
            doctorName,
            service,
            date: appointmentDateTime,
            timeSlot, // Ensure timeSlot is also saved if you want it
        });

        const savedAppointment = await newAppointment.save();

        console.log('Saved appointment:', savedAppointment);

        res.status(201).json({ message: 'Appointment booked successfully!', appointment: savedAppointment });
    } catch (error) {
        console.error('Error booking appointment:', error);
        res.status(500).json({ message: 'Failed to book appointment.', error: error.message });
    }
});

app.post('/api/bookappointments', async (req, res) => {
    try {
        const { fullName, phoneNumber, dob, service, doctor, date, timeSlot } = req.body;

        // Validate required fields if you want here

        const newAppointment = new BookAppointment({
            patientName: fullName,
            phoneNumber,
            dob,
            service,
            doctorName: doctor,
            date,
            timeSlot,
            status: 'Pending', // Default status for new bookings

        });

        await newAppointment.save();

        res.status(201).json({ message: 'Appointment booked successfully' });
    } catch (error) {
        console.error('Error booking appointment:', error);
        res.status(500).json({ message: 'Failed to book appointment' });
    }
});


// Other Endpoints
app.post('/api/feedback', async (req, res) => {
    try {
        // Ensure the fields match your frontend payload: name, rating, comment
        const { name, email, rating, comment } = req.body;
        const newFeedback = new FeedbackModel({ name, email, rating, comment });
        await newFeedback.save();
        res.status(201).json({ message: 'Feedback submitted successfully!' });
    } catch (error) {
        console.error('Error submitting feedback:', error);
        res.status(500).json({ message: 'Failed to submit feedback.' });
    }
});

// GET endpoint to retrieve all feedback
app.get('/api/feedback', async (req, res) => {
    try {
        const allFeedback = await FeedbackModel.find();
        res.status(200).json(allFeedback);
    } catch (error) {
        console.error('Error fetching all feedback:', error);
        res.status(500).json({ message: 'Failed to fetch feedback.' });
    }
});
app.post('/api/contact', async (req, res) => {
    try {
        console.log('Submitting contact form:', req.body);
        const newMessage = new Contact(req.body);
        const savedMessage = await newMessage.save();
        console.log('Saved contact message:', savedMessage);
        res.status(201).json({ message: 'Message sent successfully!', message: savedMessage });
    } catch (error) {
        sendErrorResponse(res, 500, 'Failed to send message.', error);
    }
});

// NEW API ENDPOINT: Get all contact messages for admin dashboard
app.get('/api/contact-messages', async (req, res) => {
    try {
        console.log('Fetching all contact messages for admin dashboard.');
        const contactMessages = await Contact.find({});
        res.status(200).json(contactMessages);
    } catch (error) {
        sendErrorResponse(res, 500, 'Failed to fetch contact messages.', error);
    }
});



app.get('/api/doctors', async (req, res) => {
    try {
        const doctors = await Doctor.find(); // assuming Mongoose model 'Doctor'
        res.json(doctors);
    } catch (error) {
        sendErrorResponse(res, 500, 'Failed to fetch doctors.', error);
    }
});

// ADDED: Get a single doctor's availability status
app.get('/api/doctors/:doctorId', async (req, res) => {
    try {
        const { doctorId } = req.params;
        const doctor = await Doctor.findOne({ doctorId });
        if (!doctor) {
            return res.status(404).json({ message: 'Doctor not found.' });
        }
        res.status(200).json({
            availabilityStatus: doctor.availabilityStatus,
            unavailableUntil: doctor.unavailableUntil
        });
    } catch (error) {
        sendErrorResponse(res, 500, 'Failed to fetch doctor availability.', error);
    }
});

// ADDED: Update a doctor's availability status
app.put('/api/doctors/:doctorId/availability', async (req, res) => {
    try {
        const { doctorId } = req.params;
        const { availabilityStatus, unavailableUntil } = req.body;

        // Validate availabilityStatus
        if (!['Available', 'Unavailable'].includes(availabilityStatus)) {
            return res.status(400).json({ message: 'Invalid availability status.' });
        }

        let updateData = { availabilityStatus };
        if (availabilityStatus === 'Unavailable' && unavailableUntil) {
            updateData.unavailableUntil = new Date(unavailableUntil);
        } else {
            // If becoming available, clear unavailableUntil
            updateData.unavailableUntil = null;
        }

        const updatedDoctor = await Doctor.findOneAndUpdate(
            { doctorId },
            updateData,
            { new: true } // Return the updated document
        );

        if (!updatedDoctor) {
            return res.status(404).json({ message: 'Doctor not found.' });
        }

        res.status(200).json({
            message: 'Doctor availability updated successfully!',
            doctor: {
                availabilityStatus: updatedDoctor.availabilityStatus,
                unavailableUntil: updatedDoctor.unavailableUntil
            }
        });
    } catch (error) {
        sendErrorResponse(res, 500, 'Failed to update doctor availability.', error);
    }
});


app.get('/api/services', (req, res) => {
    const services = [
        "General Checkup",
        "Cardiology",
        "Pediatrics",
        "Dermatology",
        "Neurology",
        "Orthopedics",
        "Gynecology",
        "ENT",
        "Ophthalmology",
        "Dentistry"
    ];
    console.log('Fetching services:', services);
    res.json(services);
});

app.get('/api/feedback-stats', async (req, res) => {
    try {
        console.log('Fetching feedback stats');
        const allFeedback = await FeedbackModel.find();
        const totalReviews = allFeedback.length;
        const sumRatings = allFeedback.reduce((sum, feedback) => sum + feedback.rating, 0);
        const averageRating = totalReviews > 0 ? sumRatings / totalReviews : 0;
        const positiveReviews = allFeedback.filter(feedback => feedback.rating >= 4).length;
        const satisfactionRate = totalReviews > 0 ? (positiveReviews / totalReviews) * 100 : 0; // Completed line

        res.status(200).json({
            totalReviews,
            averageRating: parseFloat(averageRating.toFixed(2)),
            positiveReviews,
            satisfactionRate: parseFloat(satisfactionRate.toFixed(2))
        });
    } catch (error) {
        console.error('Error fetching feedback stats:', error);
        res.status(500).json({ message: 'Failed to fetch feedback stats.' });
    }
});
// ADDED: Server start
app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
