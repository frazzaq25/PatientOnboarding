const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Patient = require('./models/Patient');
const Appointment = require('./models/Appointment');
const ClinicalNote = require('./models/ClinicalNote');
const CptCode = require('./models/CptCode');
const Provider = require('./models/Provider');
const InsurancePayer = require('./models/InsurancePayer');
const User = require('./models/User'); // Import User Model

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const MONGO_URI = 'mongodb://admin:password@localhost:27017/theraflow?authSource=admin';

mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('✅ MongoDB Connected via Docker');
    
    // --- SEED DEFAULT ADMIN USER ---
    try {
      const adminExists = await User.findOne({ email: 'admin@theraflow.com' });
      if (!adminExists) {
        await User.create({
          id: 'U-ADMIN',
          name: 'System Admin',
          email: 'admin@theraflow.com',
          password: 'password', // Default password
          role: 'Admin',
          status: 'Active'
        });
        console.log('🔐 Default Admin Account Created: admin@theraflow.com / password');
      } else {
        console.log('👤 Admin account already exists.');
      }
    } catch (err) {
      console.error("Failed to seed admin user:", err);
    }
    // -------------------------------
  })
  .catch(err => console.error('❌ MongoDB Connection Error:', err));

// --- ROUTES ---

app.get('/', (req, res) => res.send('✅ TheraFlow Backend API is Running!'));

// -- AUTHENTICATION --
app.post('/api/login', async (req, res) => {
  try {
    const { email, password, type } = req.body;
    
    if (type === 'patient') {
       // Simple patient auth: match email and use DOB (YYYY-MM-DD) as password for now
       const patient = await Patient.findOne({ email });
       if (patient && patient.dateOfBirth === password) {
         return res.json({ user: patient, type: 'patient' });
       }
       return res.status(401).json({ message: 'Invalid patient credentials (Use DOB YYYY-MM-DD as password)' });
    } else {
       // System User Auth
       const user = await User.findOne({ email, password });
       if (user) {
         return res.json({ user, type: 'provider' });
       }
       return res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// -- CALENDAR SYNC (MOCK ROUTES) --
app.post('/api/calendar/sync/google', (req, res) => {
    // In real app: Handle OAuth callback code, exchange for tokens
    res.json({ success: true, message: 'Google Calendar Connected' });
});

app.post('/api/calendar/sync/outlook', (req, res) => {
    // In real app: Handle OAuth callback code, exchange for tokens
    res.json({ success: true, message: 'Outlook Calendar Connected' });
});

// -- USERS --
app.get('/api/users', async (req, res) => {
  try { const users = await User.find(); res.json(users); } 
  catch (err) { res.status(500).json({ message: err.message }); }
});
app.post('/api/users', async (req, res) => {
  try { 
    const newUser = new User(req.body); 
    await newUser.save(); 
    res.status(201).json(newUser); 
  } 
  catch (err) { res.status(400).json({ message: err.message }); }
});

// -- PATIENTS --
app.get('/api/patients', async (req, res) => {
  try { const patients = await Patient.find().sort({ dateAdded: -1 }); res.json(patients); } 
  catch (err) { res.status(500).json({ message: err.message }); }
});
app.post('/api/patients', async (req, res) => {
  try { const newPatient = new Patient(req.body); const saved = await newPatient.save(); res.status(201).json(saved); } 
  catch (err) { res.status(400).json({ message: err.message }); }
});
app.put('/api/patients/:id', async (req, res) => {
  try { const updated = await Patient.findOneAndUpdate({ id: req.params.id }, req.body, { new: true }); res.json(updated); } 
  catch (err) { res.status(400).json({ message: err.message }); }
});

// -- PROVIDERS --
app.get('/api/providers', async (req, res) => {
  try { const providers = await Provider.find(); res.json(providers); } 
  catch (err) { res.status(500).json({ message: err.message }); }
});
app.post('/api/providers', async (req, res) => {
  try { const newProv = new Provider(req.body); await newProv.save(); res.status(201).json(newProv); } 
  catch (err) { res.status(400).json({ message: err.message }); }
});

// -- PAYERS --
app.get('/api/payers', async (req, res) => {
  try { const payers = await InsurancePayer.find(); res.json(payers); } 
  catch (err) { res.status(500).json({ message: err.message }); }
});
app.post('/api/payers', async (req, res) => {
  try { const newPayer = new InsurancePayer(req.body); await newPayer.save(); res.status(201).json(newPayer); } 
  catch (err) { res.status(400).json({ message: err.message }); }
});

// -- CPT CODES --
app.get('/api/cpt', async (req, res) => {
  try { const cpts = await CptCode.find(); res.json(cpts); } 
  catch (err) { res.status(500).json({ message: err.message }); }
});
app.post('/api/cpt', async (req, res) => {
  try { 
      const { code } = req.body;
      const existing = await CptCode.findOne({ code });
      if(existing) {
          const updated = await CptCode.findOneAndUpdate({ code }, req.body, { new: true });
          res.json(updated);
      } else {
          const newCpt = new CptCode(req.body); 
          await newCpt.save(); 
          res.status(201).json(newCpt); 
      }
  } 
  catch (err) { res.status(400).json({ message: err.message }); }
});

// -- APPOINTMENTS --
app.get('/api/appointments', async (req, res) => {
  try { const appts = await Appointment.find(); res.json(appts); } 
  catch (err) { res.status(500).json({ message: err.message }); }
});
app.post('/api/appointments', async (req, res) => {
  try {
    const newAppt = new Appointment(req.body);
    const saved = await newAppt.save();
    res.status(201).json(saved);
  } catch (err) { res.status(400).json({ message: err.message }); }
});
app.put('/api/appointments/:id', async (req, res) => {
  try { const updated = await Appointment.findOneAndUpdate({ id: req.params.id }, req.body, { new: true }); res.json(updated); } 
  catch (err) { res.status(400).json({ message: err.message }); }
});

// -- NOTES --
app.get('/api/notes', async (req, res) => {
  try { const notes = await ClinicalNote.find().sort({ dateCreated: -1 }); res.json(notes); } 
  catch (err) { res.status(500).json({ message: err.message }); }
});
app.post('/api/notes', async (req, res) => {
  try { const newNote = new ClinicalNote(req.body); const saved = await newNote.save(); res.status(201).json(saved); } 
  catch (err) { res.status(400).json({ message: err.message }); }
});

app.listen(PORT, () => { console.log(`🚀 Server running on http://localhost:${PORT}`); });