import express from 'express';
import cors from 'cors';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import bodyParser from 'body-parser';
import fs from 'fs';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(bodyParser.json());

let db;
(async () => {
  const dbPath = './patients.db';
  const dbExists = fs.existsSync(dbPath);
  db = await open({ filename: dbPath, driver: sqlite3.Database });
  await db.exec(`CREATE TABLE IF NOT EXISTS bundles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp TEXT,
    patientName TEXT,
    patientID TEXT,
    referringPhysician TEXT,
    symptoms TEXT,
    medicalHistory TEXT
  )`);
  if (!dbExists) {
    const now = new Date().toISOString();
    await db.run(
      `INSERT INTO bundles (timestamp, patientName, patientID, referringPhysician, symptoms, medicalHistory)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [now, 'John Doe', 'P001', 'Dr. Smith', 'Chest pain', 'Hypertension']
    );
    await db.run(
      `INSERT INTO bundles (timestamp, patientName, patientID, referringPhysician, symptoms, medicalHistory)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [now, 'Maria Rossi', 'P002', 'Dr. Müller', 'Dyspnea', 'Diabetes']
    );
  }
})();

app.get('/', (req, res) => {
  res.send('✅ Cardio Backend is running');
});

app.post('/api/intake', async (req, res) => {
  try {
    const { patientName, patientID, referringPhysician, symptoms, medicalHistory } = req.body;
    const timestamp = new Date().toISOString();
    await db.run(
      `INSERT INTO bundles (timestamp, patientName, patientID, referringPhysician, symptoms, medicalHistory)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [timestamp, patientName, patientID, referringPhysician, symptoms, medicalHistory]
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});

app.get('/api/intake', async (req, res) => {
  try {
    const rows = await db.all(`SELECT * FROM bundles ORDER BY id DESC`);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});

app.put('/api/intake/:id', async (req, res) => {
  try {
    const { patientName, patientID, referringPhysician, symptoms, medicalHistory } = req.body;
    const result = await db.run(
      `UPDATE bundles SET patientName=?, patientID=?, referringPhysician=?, symptoms=?, medicalHistory=? WHERE id=?`,
      [patientName, patientID, referringPhysician, symptoms, medicalHistory, req.params.id]
    );
    if (result.changes === 0) return res.status(404).json({ success: false });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});

app.delete('/api/intake/:id', async (req, res) => {
  try {
    const result = await db.run(`DELETE FROM bundles WHERE id = ?`, [req.params.id]);
    if (result.changes === 0) return res.status(404).json({ success: false });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});

app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
