require("dotenv").config();

const express = require("express");
const cors = require("cors");
const Database = require("better-sqlite3");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const db = new Database("database.db");

db.pragma("journal_mode = WAL");

/* =========================
   DATABASE
========================= */

db.exec(`
CREATE TABLE IF NOT EXISTS hospitals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    address TEXT NOT NULL,
    phone TEXT,
    type TEXT,
    latitude REAL,
    longitude REAL
);

CREATE TABLE IF NOT EXISTS doctors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    hospital_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    specialization TEXT NOT NULL,
    available INTEGER DEFAULT 1,
    FOREIGN KEY(hospital_id) REFERENCES hospitals(id)
);

CREATE TABLE IF NOT EXISTS tokens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    token_number INTEGER NOT NULL,
    patient_name TEXT NOT NULL,
    mobile TEXT NOT NULL,
    hospital_id INTEGER NOT NULL,
    doctor_id INTEGER NOT NULL,
    visit_date TEXT NOT NULL,
    status TEXT DEFAULT 'Waiting',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(hospital_id) REFERENCES hospitals(id),
    FOREIGN KEY(doctor_id) REFERENCES doctors(id)
);

CREATE TABLE IF NOT EXISTS medicines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_name TEXT NOT NULL,
    mobile TEXT NOT NULL,
    medicine_name TEXT NOT NULL,
    dosage TEXT,
    reminder_time TEXT NOT NULL,
    active INTEGER DEFAULT 1
);
`);

/* =========================
   HOSPITAL DATA
   Official Cuddalore
   Government directory data
========================= */

const hospitals = [
  {
    name: "Government Head Quarters Hospital Cuddalore",
    address: "Nellikuppam Main Road, Cuddalore - 607001",
    phone: "04142-230052",
    type: "Government",
    lat: 11.7480,
    lng: 79.7714
  },
  {
    name: "Government Hospital for Thoracic Medicine, Capper Hills",
    address: "Capper Hills, Cuddalore",
    phone: "04142-235182",
    type: "Government",
    lat: 11.7310,
    lng: 79.7710
  },
  {
    name: "Government Hospital, Bhuvanagiri",
    address: "Bhuvanagiri, Cuddalore District",
    phone: "04144-241001",
    type: "Government",
    lat: 11.4437,
    lng: 79.6340
  },
  {
    name: "Government Hospital, Kattumannarkoil",
    address: "Kattumannarkoil, Cuddalore District",
    phone: "04144-262279",
    type: "Government",
    lat: 11.2698,
    lng: 79.5488
  },
  {
    name: "Government Hospital, Kurinjipadi",
    address: "Kurinjipadi, Cuddalore District",
    phone: "04142-298493",
    type: "Government",
    lat: 11.5620,
    lng: 79.5920
  },
  {
    name: "Government Hospital, Panruti",
    address: "Panruti, Cuddalore District",
    phone: "04142-242144",
    type: "Government",
    lat: 11.7767,
    lng: 79.5520
  },
  {
    name: "Government Hospital, Parangipettai",
    address: "Parangipettai, Cuddalore District",
    phone: "04144-253990",
    type: "Government",
    lat: 11.4927,
    lng: 79.7612
  },
  {
    name: "Government Hospital, Thittagudi",
    address: "Thittagudi, Cuddalore District",
    phone: "04143-255206",
    type: "Government",
    lat: 11.4056,
    lng: 79.1040
  },
  {
    name: "Government Hospital, Veppur",
    address: "Veppur, Cuddalore District",
    phone: "04143-241666",
    type: "Government",
    lat: 11.4690,
    lng: 79.0550
  },
  {
    name: "Government Hospital, Virudhachalam",
    address: "Virudhachalam, Cuddalore District",
    phone: "04143-230325",
    type: "Government",
    lat: 11.5210,
    lng: 79.3240
  },

  /* Cuddalore City Corporation listings */

  {
    name: "Lakshmi Hospital",
    address: "40, Bashyam Street, Manjakuppam, Cuddalore - 607001",
    phone: "9152626829",
    type: "Private",
    lat: 11.7485,
    lng: 79.7668
  },
  {
    name: "Kannan Hospital",
    address: "17, Bashyam Street, Manjakuppam, Cuddalore - 607001",
    phone: "9152364803",
    type: "Private",
    lat: 11.7484,
    lng: 79.7670
  },
  {
    name: "Krishna Health Care and Pharmaceutical Private Ltd",
    address: "6, Hospital Road, Manjakuppam, Cuddalore - 607001",
    phone: "04142-231711",
    type: "Private",
    lat: 11.7490,
    lng: 79.7680
  },
  {
    name: "Kalyaan Speciality Hospital",
    address: "32, Kundusalai Road, Bharathi Road, Cuddalore - 607001",
    phone: "04142-220055",
    type: "Private",
    lat: 11.7540,
    lng: 79.7660
  },
  {
    name: "Saravana Hospital",
    address: "Gundusalai Road, Cuddalore - 607001",
    phone: "04142-231662",
    type: "Private",
    lat: 11.7500,
    lng: 79.7640
  }
];

const insertHospital = db.prepare(`
INSERT INTO hospitals
(name, address, phone, type, latitude, longitude)
VALUES (?, ?, ?, ?, ?, ?)
`);

const hospitalCount = db
  .prepare("SELECT COUNT(*) AS count FROM hospitals")
  .get().count;

if (hospitalCount === 0) {
  const insertMany = db.transaction((items) => {
    for (const h of items) {
      insertHospital.run(
        h.name,
        h.address,
        h.phone,
        h.type,
        h.lat,
        h.lng
      );
    }
  });

  insertMany(hospitals);
}

/* =========================
   DEMO DOCTORS
=========================

IMPORTANT:
These are demonstration doctor records.
Real doctor availability should be
entered/updated by hospital administration.
*/

const doctorCount = db
  .prepare("SELECT COUNT(*) AS count FROM doctors")
  .get().count;

if (doctorCount === 0) {

  const governmentHospitals = db
    .prepare("SELECT id, name FROM hospitals WHERE type='Government'")
    .all();

  const insertDoctor = db.prepare(`
    INSERT INTO doctors
    (hospital_id, name, specialization, available)
    VALUES (?, ?, ?, ?)
  `);

  const addDoctors = db.transaction(() => {
    for (const hospital of governmentHospitals) {
      insertDoctor.run(
        hospital.id,
        "Duty Medical Officer",
        "General Medicine",
        1
      );

      insertDoctor.run(
        hospital.id,
        "Duty Medical Officer",
        "General Practice",
        1
      );
    }
  });

  addDoctors();
}

/* =========================
   HOSPITALS API
========================= */

app.get("/api/hospitals", (req, res) => {

  const data = db.prepare(`
    SELECT *,
    'https://www.google.com/maps/search/?api=1&query=' ||
    latitude || ',' || longitude AS map_url
    FROM hospitals
    ORDER BY name
  `).all();

  res.json(data);
});

/* =========================
   DOCTORS API
========================= */

app.get("/api/doctors/:hospitalId", (req, res) => {

  const doctors = db.prepare(`
    SELECT *
    FROM doctors
    WHERE hospital_id = ?
    AND available = 1
    ORDER BY name
  `).all(req.params.hospitalId);

  res.json(doctors);
});

/* =========================
   BOOK TOKEN
========================= */

app.post("/api/tokens", (req, res) => {

  const {
    patientName,
    mobile,
    hospitalId,
    doctorId,
    visitDate
  } = req.body;

  if (
    !patientName ||
    !mobile ||
    !hospitalId ||
    !doctorId ||
    !visitDate
  ) {
    return res.status(400).json({
      error: "Please fill all required fields."
    });
  }

  if (!/^[6-9]\d{9}$/.test(mobile)) {
    return res.status(400).json({
      error: "Enter a valid 10-digit Indian mobile number."
    });
  }

  const doctor = db.prepare(`
    SELECT *
    FROM doctors
    WHERE id = ?
    AND hospital_id = ?
    AND available = 1
  `).get(doctorId, hospitalId);

  if (!doctor) {
    return res.status(400).json({
      error: "Selected doctor is currently unavailable."
    });
  }

  const lastToken = db.prepare(`
    SELECT MAX(token_number) AS maxToken
    FROM tokens
    WHERE hospital_id = ?
    AND visit_date = ?
  `).get(hospitalId, visitDate);

  const tokenNumber = (lastToken.maxToken || 0) + 1;

  const result = db.prepare(`
    INSERT INTO tokens
    (token_number, patient_name, mobile, hospital_id, doctor_id, visit_date)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    tokenNumber,
    patientName,
    mobile,
    hospitalId,
    doctorId,
    visitDate
  );

  const hospital = db
    .prepare("SELECT * FROM hospitals WHERE id = ?")
    .get(hospitalId);

  res.json({
    success: true,
    tokenId: result.lastInsertRowid,
    tokenNumber,
    patientName,
    mobile,
    doctor: doctor.name,
    specialization: doctor.specialization,
    hospital: hospital.name,
    date: visitDate
  });
});

/* =========================
   PATIENT TOKEN SEARCH
========================= */

app.get("/api/tokens/:mobile", (req, res) => {

  const tokens = db.prepare(`
    SELECT
      tokens.*,
      hospitals.name AS hospital_name,
      doctors.name AS doctor_name,
      doctors.specialization
    FROM tokens
    JOIN hospitals ON tokens.hospital_id = hospitals.id
    JOIN doctors ON tokens.doctor_id = doctors.id
    WHERE tokens.mobile = ?
    ORDER BY tokens.created_at DESC
  `).all(req.params.mobile);

  res.json(tokens);
});

/* =========================
   MEDICINE REMINDER
========================= */

app.post("/api/medicines", (req, res) => {

  const {
    patientName,
    mobile,
    medicineName,
    dosage,
    reminderTime
  } = req.body;

  if (
    !patientName ||
    !mobile ||
    !medicineName ||
    !reminderTime
  ) {
    return res.status(400).json({
      error: "Please fill all medicine reminder fields."
    });
  }

  const result = db.prepare(`
    INSERT INTO medicines
    (patient_name, mobile, medicine_name, dosage, reminder_time)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    patientName,
    mobile,
    medicineName,
    dosage || "",
    reminderTime
  );

  res.json({
    success: true,
    id: result.lastInsertRowid,
    message: "Medicine reminder saved."
  });
});

app.get("/api/medicines/:mobile", (req, res) => {

  const medicines = db.prepare(`
    SELECT *
    FROM medicines
    WHERE mobile = ?
    AND active = 1
    ORDER BY reminder_time
  `).all(req.params.mobile);

  res.json(medicines);
});

/* =========================
   WHATSAPP LINK
========================= */

app.get("/api/whatsapp", (req, res) => {

  const phone = process.env.WHATSAPP_NUMBER || "919486869758";

  const message =
    req.query.message ||
    "Hello, I need help with the Smart Patient Queue system.";

  const url =
    `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

  res.json({ url });
});

/* =========================
   OPTIONAL WHATSAPP CLOUD API
=========================

For real automatic WhatsApp notifications,
configure these in .env:

WHATSAPP_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=
*/

app.post("/api/whatsapp/notify", async (req, res) => {

  const { message } = req.body;

  if (!process.env.WHATSAPP_TOKEN ||
      !process.env.WHATSAPP_PHONE_NUMBER_ID) {

    return res.json({
      success: false,
      message:
        "WhatsApp Cloud API is not configured. Use the WhatsApp chat button."
    });
  }

  try {

    const response = await fetch(
      `https://graph.facebook.com/v23.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.WHATSAPP_TOKEN}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: process.env.WHATSAPP_NUMBER,
          type: "text",
          text: {
            body: message
          }
        })
      }
    );

    const data = await response.json();

    res.json({
      success: response.ok,
      data
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/* =========================
   START SERVER
========================= */

app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════╗
║   SMART PATIENT QUEUE SYSTEM         ║
╠══════════════════════════════════════╣
║ Server: http://localhost:${PORT}        ║
║ WhatsApp: 9486869758                  ║
╚══════════════════════════════════════╝
`);
});
