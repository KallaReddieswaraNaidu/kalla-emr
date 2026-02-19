import React, { useState, useEffect } from 'react';
import { Heart, Plus, X } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import api from '../api/axios';

const Vitals = () => {
  const [vitals, setVitals] = useState([]);
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ patientId: '', bloodPressure: '', heartRate: '', temperature: '', weight: '', height: '', oxygenSaturation: '' });

  useEffect(() => {
    api.get('/patients').then(res => setPatients(res.data)).catch(console.error);
  }, []);

  useEffect(() => {
    if (selectedPatient) fetchVitals();
  }, [selectedPatient]);

  const fetchVitals = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/vitals?patientId=${selectedPatient}`);
      setVitals(res.data);
    } catch (err) { console.error(err); setVitals([]); }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/vitals', form);
      setShowForm(false);
      if (selectedPatient === form.patientId) fetchVitals();
      setForm({ patientId: '', bloodPressure: '', heartRate: '', temperature: '', weight: '', height: '', oxygenSaturation: '' });
    } catch (err) { console.error(err); }
  };

  const chartData = vitals.map(v => ({
    date: v.recordedAt ? new Date(v.recordedAt).toLocaleDateString() : '',
    heartRate: v.heartRate,
    temperature: v.temperature,
    oxygenSaturation: v.oxygenSaturation,
    weight: v.weight
  })).reverse();

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><Heart className="text-teal-600" size={28} /> Vital Signs</h1>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg"><Plus size={18} /> Record Vitals</button>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-1">Select Patient to View Vitals</label>
        <select value={selectedPatient} onChange={e => setSelectedPatient(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 w-full max-w-sm">
          <option value="">Choose a patient...</option>
          {patients.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}
        </select>
      </div>

      {!selectedPatient ? (
        <div className="bg-white rounded-xl border p-12 text-center">
          <Heart size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-400">Select a patient to view their vital signs history</p>
        </div>
      ) : loading ? (
        <div className="text-center py-12 text-gray-400">Loading...</div>
      ) : (
        <>
          {/* Charts */}
          {chartData.length > 1 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <div className="bg-white rounded-xl shadow-sm border p-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Heart Rate (bpm)</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="heartRate" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="bg-white rounded-xl shadow-sm border p-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Temperature (°F) & SpO2 (%)</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="temperature" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} name="Temp (°F)" />
                    <Line type="monotone" dataKey="oxygenSaturation" stroke="#0d9488" strokeWidth={2} dot={{ r: 3 }} name="SpO2 (%)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Vitals Table */}
          <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
            <table className="w-full">
              <thead><tr className="bg-gray-50 border-b">
                {['Date', 'Blood Pressure', 'Heart Rate', 'Temperature', 'Weight (kg)', 'Height (cm)', 'SpO2 (%)', 'Recorded By'].map(h => (
                  <th key={h} className="text-left text-xs uppercase text-gray-500 px-4 py-3">{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {vitals.length === 0 ? (
                  <tr><td colSpan={8} className="text-center py-8 text-gray-400">No vital signs recorded for this patient</td></tr>
                ) : vitals.map(v => (
                  <tr key={v.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-600 text-sm">{v.recordedAt ? new Date(v.recordedAt).toLocaleString() : '-'}</td>
                    <td className="px-4 py-3 font-medium text-gray-800">{v.bloodPressure || '-'}</td>
                    <td className="px-4 py-3 text-red-600 font-medium">{v.heartRate || '-'} bpm</td>
                    <td className="px-4 py-3 text-amber-600">{v.temperature || '-'} °F</td>
                    <td className="px-4 py-3 text-gray-700">{v.weight || '-'}</td>
                    <td className="px-4 py-3 text-gray-700">{v.height || '-'}</td>
                    <td className="px-4 py-3 text-teal-600 font-medium">{v.oxygenSaturation || '-'}%</td>
                    <td className="px-4 py-3 text-gray-500 text-sm">{v.recordedByName || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-gray-800">Record Vital Signs</h2>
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
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Blood Pressure</label>
                  <input value={form.bloodPressure} onChange={e => setForm({...form, bloodPressure: e.target.value})} placeholder="e.g., 120/80" className="w-full border border-gray-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Heart Rate (bpm)</label>
                  <input type="number" value={form.heartRate} onChange={e => setForm({...form, heartRate: e.target.value})} placeholder="72" className="w-full border border-gray-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Temperature (°F)</label>
                  <input type="number" step="0.1" value={form.temperature} onChange={e => setForm({...form, temperature: e.target.value})} placeholder="98.6" className="w-full border border-gray-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">SpO2 (%)</label>
                  <input type="number" value={form.oxygenSaturation} onChange={e => setForm({...form, oxygenSaturation: e.target.value})} placeholder="98" className="w-full border border-gray-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Weight (kg)</label>
                  <input type="number" step="0.1" value={form.weight} onChange={e => setForm({...form, weight: e.target.value})} placeholder="70" className="w-full border border-gray-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Height (cm)</label>
                  <input type="number" value={form.height} onChange={e => setForm({...form, height: e.target.value})} placeholder="170" className="w-full border border-gray-300 rounded-lg px-3 py-2" />
                </div>
              </div>
              <button type="submit" className="w-full bg-teal-600 hover:bg-teal-700 text-white py-2 rounded-lg font-medium">Record Vitals</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Vitals;
