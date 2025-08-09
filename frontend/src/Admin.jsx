import React, { useEffect, useState } from 'react';

function Admin({ API_BASE }) {
  const [patients, setPatients] = useState([]);
  const [editPatient, setEditPatient] = useState(null);

  const fetchPatients = async () => {
    const res = await fetch(`${API_BASE}/api/intake`);
    const data = await res.json();
    setPatients(data);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this record?')) return;
    await fetch(`${API_BASE}/api/intake/${id}`, { method: 'DELETE' });
    fetchPatients();
  };

  const handleEdit = (patient) => {
    setEditPatient({ ...patient });
  };

  const handleSave = async () => {
    await fetch(`${API_BASE}/api/intake/${editPatient.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editPatient)
    });
    setEditPatient(null);
    fetchPatients();
  };

  useEffect(() => { fetchPatients(); }, []);

  return (
    <div>
      <h2>Admin Dashboard</h2>
      <table border="1" cellPadding="5">
        <thead>
          <tr>
            <th>ID</th>
            <th>Timestamp</th>
            <th>Name</th>
            <th>Patient ID</th>
            <th>Physician</th>
            <th>Symptoms</th>
            <th>Medical History</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {patients.map(p => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>{p.timestamp}</td>
              <td>{p.patientName}</td>
              <td>{p.patientID}</td>
              <td>{p.referringPhysician}</td>
              <td>{p.symptoms}</td>
              <td>{p.medicalHistory}</td>
              <td>
                <button onClick={() => handleEdit(p)}>Modify</button>
                <button onClick={() => handleDelete(p.id)} style={{ color: 'red' }}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {editPatient && (
        <div className="modal">
          <div className="modal-content">
            <h3>Edit Patient</h3>
            <label>Name</label>
            <input value={editPatient.patientName} onChange={e => setEditPatient({ ...editPatient, patientName: e.target.value })} />
            <label>Patient ID</label>
            <input value={editPatient.patientID} onChange={e => setEditPatient({ ...editPatient, patientID: e.target.value })} />
            <label>Physician</label>
            <input value={editPatient.referringPhysician} onChange={e => setEditPatient({ ...editPatient, referringPhysician: e.target.value })} />
            <label>Symptoms</label>
            <textarea value={editPatient.symptoms} onChange={e => setEditPatient({ ...editPatient, symptoms: e.target.value })} />
            <label>Medical History</label>
            <textarea value={editPatient.medicalHistory} onChange={e => setEditPatient({ ...editPatient, medicalHistory: e.target.value })} />
            <button onClick={handleSave}>Save</button>
            <button onClick={() => setEditPatient(null)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Admin;
