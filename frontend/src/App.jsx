import React, { useState } from 'react';
import Admin from './Admin';
import './styles.css';

function App() {
  const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000';
  const [view, setView] = useState('form');
  const [patientName, setPatientName] = useState('');
  const [patientID, setPatientID] = useState('');
  const [referringPhysician, setReferringPhysician] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [medicalHistory, setMedicalHistory] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const payload = { patientName, patientID, referringPhysician, symptoms, medicalHistory };
    try {
      const res = await fetch(`${API_BASE}/api/intake`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        setMessage('✅ Data submitted successfully');
        setPatientName(''); setPatientID(''); setReferringPhysician('');
        setSymptoms(''); setMedicalHistory('');
      } else {
        setMessage('❌ Submission failed');
      }
    } catch {
      setMessage('❌ Submission error');
    }
    setLoading(false);
  };

  return (
    <div>
      <nav>
        <button onClick={() => setView('form')}>Patient Intake</button>
        <button onClick={() => setView('admin')}>Admin Dashboard</button>
      </nav>
      {view === 'form' ? (
        <form onSubmit={handleSubmit}>
          <fieldset>
            <legend>Demographics</legend>
            <label>Patient Name</label>
            <input value={patientName} onChange={e => setPatientName(e.target.value)} required />
            <label>Patient ID</label>
            <input value={patientID} onChange={e => setPatientID(e.target.value)} required />
            <label>Referring Physician</label>
            <input value={referringPhysician} onChange={e => setReferringPhysician(e.target.value)} />
          </fieldset>
          <fieldset>
            <legend>Clinical Information</legend>
            <label>Symptoms</label>
            <textarea value={symptoms} onChange={e => setSymptoms(e.target.value)} />
            <label>Medical History</label>
            <textarea value={medicalHistory} onChange={e => setMedicalHistory(e.target.value)} />
          </fieldset>
          <button type="submit" disabled={loading}>{loading ? 'Submitting...' : 'Submit'}</button>
          {message && <p>{message}</p>}
        </form>
      ) : (
        <Admin API_BASE={API_BASE} />
      )}
    </div>
  );
}

export default App;
