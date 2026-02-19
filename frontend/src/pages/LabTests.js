import React, { useState, useEffect } from 'react';
import { TestTube2, Plus, X, ArrowRight } from 'lucide-react';
import api from '../api/axios';

const LabTests = () => {
  const [tests, setTests] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showResultForm, setShowResultForm] = useState(null);
  const [resultData, setResultData] = useState({ result: '', resultNotes: '' });
  const [form, setForm] = useState({ patientId: '', testName: '', testType: '' });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [testRes, patRes] = await Promise.all([api.get('/lab-tests'), api.get('/patients')]);
      setTests(testRes.data);
      setPatients(patRes.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/lab-tests', form);
      setShowForm(false);
      setForm({ patientId: '', testName: '', testType: '' });
      fetchData();
    } catch (err) { console.error(err); }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/lab-tests/${id}/status`, { status });
      fetchData();
    } catch (err) { console.error(err); }
  };

  const submitResult = async (id) => {
    try {
      await api.put(`/lab-tests/${id}/result`, resultData);
      setShowResultForm(null);
      setResultData({ result: '', resultNotes: '' });
      fetchData();
    } catch (err) { console.error(err); }
  };

  const statusColors = { ORDERED: 'bg-blue-100 text-blue-700', SAMPLE_COLLECTED: 'bg-purple-100 text-purple-700', IN_PROGRESS: 'bg-orange-100 text-orange-700', COMPLETED: 'bg-green-100 text-green-700' };
  const nextStatus = { ORDERED: 'SAMPLE_COLLECTED', SAMPLE_COLLECTED: 'IN_PROGRESS', IN_PROGRESS: 'COMPLETED' };
  const testTypes = ['Blood Test', 'Urine Test', 'X-Ray', 'MRI', 'CT Scan', 'ECG', 'Ultrasound', 'CBC', 'Lipid Panel', 'Thyroid Panel', 'Liver Function', 'Kidney Function'];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><TestTube2 className="text-teal-600" size={28} /> Lab Tests</h1>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg"><Plus size={18} /> Order Lab Test</button>
      </div>

      {/* Status workflow legend */}
      <div className="flex items-center gap-2 mb-4 text-sm text-gray-500">
        <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded">ORDERED</span>
        <ArrowRight size={14} />
        <span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded">SAMPLE COLLECTED</span>
        <ArrowRight size={14} />
        <span className="bg-orange-100 text-orange-700 px-2 py-0.5 rounded">IN PROGRESS</span>
        <ArrowRight size={14} />
        <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded">COMPLETED</span>
      </div>

      {loading ? <div className="text-center py-12 text-gray-400">Loading...</div> : (
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <table className="w-full">
            <thead><tr className="bg-gray-50 border-b">
              {['Patient', 'Test Name', 'Test Type', 'Status', 'Result', 'Ordered At', 'Actions'].map(h => (
                <th key={h} className="text-left text-xs uppercase text-gray-500 px-4 py-3">{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {tests.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-8 text-gray-400">No lab tests found</td></tr>
              ) : tests.map(test => (
                <tr key={test.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{test.patientName || `Patient #${test.patientId}`}</td>
                  <td className="px-4 py-3 text-gray-700">{test.testName}</td>
                  <td className="px-4 py-3 text-gray-600">{test.testType}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[test.status] || ''}`}>{test.status?.replace('_', ' ')}</span></td>
                  <td className="px-4 py-3 text-gray-600 text-sm">{test.result || '-'}</td>
                  <td className="px-4 py-3 text-gray-500 text-sm">{test.orderedAt ? new Date(test.orderedAt).toLocaleDateString() : '-'}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      {test.status !== 'COMPLETED' && nextStatus[test.status] && (
                        <button onClick={() => updateStatus(test.id, nextStatus[test.status])} className="text-xs bg-teal-100 text-teal-700 px-2 py-1 rounded hover:bg-teal-200">
                          → {nextStatus[test.status]?.replace('_', ' ')}
                        </button>
                      )}
                      {test.status === 'IN_PROGRESS' && (
                        <button onClick={() => { setShowResultForm(test.id); setResultData({ result: '', resultNotes: '' }); }} className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded hover:bg-green-200">Add Result</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-gray-800">Order Lab Test</h2>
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Test Name</label>
                <input value={form.testName} onChange={e => setForm({...form, testName: e.target.value})} required placeholder="e.g., Complete Blood Count" className="w-full border border-gray-300 rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Test Type</label>
                <select value={form.testType} onChange={e => setForm({...form, testType: e.target.value})} required className="w-full border border-gray-300 rounded-lg px-3 py-2">
                  <option value="">Select type...</option>
                  {testTypes.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <button type="submit" className="w-full bg-teal-600 hover:bg-teal-700 text-white py-2 rounded-lg font-medium">Order Test</button>
            </form>
          </div>
        </div>
      )}

      {showResultForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-gray-800">Enter Lab Results</h2>
              <button onClick={() => setShowResultForm(null)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Result</label>
                <input value={resultData.result} onChange={e => setResultData({...resultData, result: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2" placeholder="e.g., Normal, Abnormal, 120/80" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea value={resultData.resultNotes} onChange={e => setResultData({...resultData, resultNotes: e.target.value})} rows={3} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
              </div>
              <button onClick={() => submitResult(showResultForm)} className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-medium">Submit Result</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LabTests;
