import React, { useState, useEffect } from 'react';
import { Calendar, Plus, X, Clock, CheckCircle, XCircle } from 'lucide-react';
import api from '../api/axios';

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [form, setForm] = useState({ patientId: '', doctorId: '', appointmentDate: '', timeSlot: '', notes: '' });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [apptRes, patRes] = await Promise.all([api.get('/appointments'), api.get('/patients')]);
      setAppointments(apptRes.data);
      setPatients(patRes.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/appointments', form);
      setShowForm(false);
      setForm({ patientId: '', doctorId: '', appointmentDate: '', timeSlot: '', notes: '' });
      fetchData();
    } catch (err) { console.error(err); }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/appointments/${id}/status`, { status });
      fetchData();
    } catch (err) { console.error(err); }
  };

  const filtered = statusFilter === 'ALL' ? appointments : appointments.filter(a => a.status === statusFilter);
  const statusColors = { SCHEDULED: 'bg-blue-100 text-blue-700', COMPLETED: 'bg-green-100 text-green-700', CANCELLED: 'bg-red-100 text-red-700' };
  const timeSlots = ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM', '05:00 PM'];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><Calendar className="text-teal-600" size={28} /> Appointments</h1>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg"><Plus size={18} /> Schedule Appointment</button>
      </div>

      <div className="flex gap-2 mb-4">
        {['ALL', 'SCHEDULED', 'COMPLETED', 'CANCELLED'].map(s => (
          <button key={s} onClick={() => setStatusFilter(s)} className={`px-3 py-1 rounded-full text-sm font-medium ${statusFilter === s ? 'bg-teal-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{s}</button>
        ))}
      </div>

      {loading ? <div className="text-center py-12 text-gray-400">Loading...</div> : (
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <table className="w-full">
            <thead><tr className="bg-gray-50 border-b">
              {['Patient', 'Doctor', 'Date', 'Time', 'Status', 'Notes', 'Actions'].map(h => (
                <th key={h} className="text-left text-xs uppercase text-gray-500 px-4 py-3">{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-8 text-gray-400">No appointments found</td></tr>
              ) : filtered.map(appt => (
                <tr key={appt.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{appt.patientName || `Patient #${appt.patientId}`}</td>
                  <td className="px-4 py-3 text-gray-600">{appt.doctorName || `Doctor #${appt.doctorId}`}</td>
                  <td className="px-4 py-3 text-gray-600">{appt.appointmentDate ? new Date(appt.appointmentDate).toLocaleDateString() : '-'}</td>
                  <td className="px-4 py-3 text-gray-600">{appt.timeSlot || '-'}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[appt.status] || ''}`}>{appt.status}</span></td>
                  <td className="px-4 py-3 text-gray-500 text-sm max-w-xs truncate">{appt.notes || '-'}</td>
                  <td className="px-4 py-3">
                    {appt.status === 'SCHEDULED' && (
                      <div className="flex gap-2">
                        <button onClick={() => updateStatus(appt.id, 'COMPLETED')} className="text-green-600 hover:text-green-800" title="Complete"><CheckCircle size={18} /></button>
                        <button onClick={() => updateStatus(appt.id, 'CANCELLED')} className="text-red-600 hover:text-red-800" title="Cancel"><XCircle size={18} /></button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-gray-800">Schedule Appointment</h2>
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input type="date" value={form.appointmentDate} onChange={e => setForm({...form, appointmentDate: e.target.value})} required className="w-full border border-gray-300 rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Time Slot</label>
                <select value={form.timeSlot} onChange={e => setForm({...form, timeSlot: e.target.value})} required className="w-full border border-gray-300 rounded-lg px-3 py-2">
                  <option value="">Select time...</option>
                  {timeSlots.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} rows={2} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
              </div>
              <button type="submit" className="w-full bg-teal-600 hover:bg-teal-700 text-white py-2 rounded-lg font-medium">Schedule Appointment</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Appointments;
