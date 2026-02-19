import React, { useState, useEffect } from 'react';
import { FileText, Plus, X, Trash2 } from 'lucide-react';
import api from '../api/axios';

const Prescriptions = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ patientId: '', diagnosis: '', notes: '', medications: [{ name: '', dosage: '', frequency: '', duration: '' }] });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [prescRes, patRes] = await Promise.all([api.get('/prescriptions'), api.get('/patients')]);
      setPrescriptions(prescRes.data);
      setPatients(patRes.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const addMedication = () => setForm({ ...form, medications: [...form.medications, { name: '', dosage: '', frequency: '', duration: '' }] });
  const removeMedication = (index) => setForm({ ...form, medications: form.medications.filter((_, i) => i !== index) });
  const updateMedication = (index, field, value) => {
    const updated = [...form.medications];
    updated[index][field] = value;
    setForm({ ...form, medications: updated });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/prescriptions', { ...form, medications: JSON.stringify(form.medications) });
      setShowForm(false);
      setForm({ patientId: '', diagnosis: '', notes: '', medications: [{ name: '', dosage: '', frequency: '', duration: '' }] });
      fetchData();
    } catch (err) { console.error(err); }
  };

  const parseMeds = (medsStr) => {
    try { return JSON.parse(medsStr); } catch { return []; }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><FileText className="text-teal-600" size={28} /> Prescriptions</h1>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg"><Plus size={18} /> Create Prescription</button>
      </div>

      {loading ? <div className="text-center py-12 text-gray-400">Loading...</div> : (
        <div className="space-y-4">
          {prescriptions.length === 0 ? (
            <div className="text-center py-12 text-gray-400 bg-white rounded-xl border">No prescriptions found</div>
          ) : prescriptions.map(rx => (
            <div key={rx.id} className="bg-white rounded-xl shadow-sm border p-5">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-semibold text-gray-800">{rx.patientName || `Patient #${rx.patientId}`}</h3>
                  <p className="text-sm text-gray-500">Dr. {rx.doctorName || `Doctor #${rx.doctorId}`} | {rx.prescribedAt ? new Date(rx.prescribedAt).toLocaleDateString() : '-'}</p>
                </div>
                <span className="bg-teal-100 text-teal-700 px-3 py-1 rounded-full text-xs font-medium">Prescription</span>
              </div>
              <div className="mb-3">
                <span className="text-sm font-medium text-gray-600">Diagnosis: </span>
                <span className="text-sm text-gray-800">{rx.diagnosis}</span>
              </div>
              {rx.medications && (
                <div className="bg-gray-50 rounded-lg p-3">
                  <h4 className="text-xs uppercase text-gray-500 font-medium mb-2">Medications</h4>
                  <div className="space-y-1">
                    {parseMeds(rx.medications).map((med, i) => (
                      <div key={i} className="flex gap-4 text-sm">
                        <span className="font-medium text-gray-700">{med.name}</span>
                        <span className="text-gray-500">{med.dosage}</span>
                        <span className="text-gray-500">{med.frequency}</span>
                        <span className="text-gray-500">{med.duration}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {rx.notes && <p className="text-sm text-gray-500 mt-2">Notes: {rx.notes}</p>}
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 overflow-y-auto py-8">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-gray-800">Create Prescription</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Patient</label>
                <select value={form.patientId} onChange={e => setForm({...form, patientId: e.target.value})} required className="w-full border border-gray-300 rounded-lg px-3 py-2">
                  <option value="">Select patient...</option>
                  {patients.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis</label>
                <input value={form.diagnosis} onChange={e => setForm({...form, diagnosis: e.target.value})} required className="w-full border border-gray-300 rounded-lg px-3 py-2" placeholder="e.g., Upper Respiratory Infection" />
              </div>
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-medium text-gray-700">Medications</label>
                  <button type="button" onClick={addMedication} className="text-teal-600 hover:text-teal-700 text-sm flex items-center gap-1"><Plus size={14} /> Add</button>
                </div>
                {form.medications.map((med, i) => (
                  <div key={i} className="grid grid-cols-5 gap-2 mb-2">
                    <input value={med.name} onChange={e => updateMedication(i, 'name', e.target.value)} placeholder="Medicine" className="border border-gray-300 rounded-lg px-2 py-1.5 text-sm" />
                    <input value={med.dosage} onChange={e => updateMedication(i, 'dosage', e.target.value)} placeholder="Dosage" className="border border-gray-300 rounded-lg px-2 py-1.5 text-sm" />
                    <input value={med.frequency} onChange={e => updateMedication(i, 'frequency', e.target.value)} placeholder="Frequency" className="border border-gray-300 rounded-lg px-2 py-1.5 text-sm" />
                    <input value={med.duration} onChange={e => updateMedication(i, 'duration', e.target.value)} placeholder="Duration" className="border border-gray-300 rounded-lg px-2 py-1.5 text-sm" />
                    {form.medications.length > 1 && <button type="button" onClick={() => removeMedication(i)} className="text-red-400 hover:text-red-600 flex items-center justify-center"><Trash2 size={16} /></button>}
                  </div>
                ))}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} rows={2} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
              </div>
              <button type="submit" className="w-full bg-teal-600 hover:bg-teal-700 text-white py-2 rounded-lg font-medium">Create Prescription</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Prescriptions;
