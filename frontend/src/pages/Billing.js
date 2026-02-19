import React, { useState, useEffect } from 'react';
import { CreditCard, Plus, X, Trash2, CheckCircle } from 'lucide-react';
import api from '../api/axios';

const Billing = () => {
  const [bills, setBills] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ patientId: '', items: [{ description: '', amount: '' }], discount: 0 });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [billRes, patRes] = await Promise.all([api.get('/billing'), api.get('/patients')]);
      setBills(billRes.data);
      setPatients(patRes.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const addItem = () => setForm({ ...form, items: [...form.items, { description: '', amount: '' }] });
  const removeItem = (i) => setForm({ ...form, items: form.items.filter((_, idx) => idx !== i) });
  const updateItem = (i, field, value) => {
    const updated = [...form.items];
    updated[i][field] = value;
    setForm({ ...form, items: updated });
  };

  const totalAmount = form.items.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
  const finalAmount = totalAmount - (parseFloat(form.discount) || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/billing', { patientId: form.patientId, items: JSON.stringify(form.items), totalAmount, discount: parseFloat(form.discount) || 0, finalAmount });
      setShowForm(false);
      setForm({ patientId: '', items: [{ description: '', amount: '' }], discount: 0 });
      fetchData();
    } catch (err) { console.error(err); }
  };

  const markPaid = async (id) => {
    try {
      await api.put(`/billing/${id}/pay`);
      fetchData();
    } catch (err) { console.error(err); }
  };

  const statusColors = { PENDING: 'bg-yellow-100 text-yellow-700', PAID: 'bg-green-100 text-green-700', CANCELLED: 'bg-red-100 text-red-700' };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><CreditCard className="text-teal-600" size={28} /> Billing</h1>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg"><Plus size={18} /> Create Bill</button>
      </div>

      {loading ? <div className="text-center py-12 text-gray-400">Loading...</div> : (
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <table className="w-full">
            <thead><tr className="bg-gray-50 border-b">
              {['Bill #', 'Patient', 'Total', 'Discount', 'Final Amount', 'Status', 'Date', 'Actions'].map(h => (
                <th key={h} className="text-left text-xs uppercase text-gray-500 px-4 py-3">{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {bills.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-8 text-gray-400">No bills found</td></tr>
              ) : bills.map(bill => (
                <tr key={bill.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-gray-700">{bill.billNumber || `BILL-${bill.id}`}</td>
                  <td className="px-4 py-3 font-medium text-gray-800">{bill.patientName || `Patient #${bill.patientId}`}</td>
                  <td className="px-4 py-3 text-gray-700">₹{bill.totalAmount?.toFixed(2)}</td>
                  <td className="px-4 py-3 text-gray-500">₹{bill.discount?.toFixed(2) || '0.00'}</td>
                  <td className="px-4 py-3 font-semibold text-gray-800">₹{bill.finalAmount?.toFixed(2)}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[bill.status] || ''}`}>{bill.status}</span></td>
                  <td className="px-4 py-3 text-gray-500 text-sm">{bill.createdAt ? new Date(bill.createdAt).toLocaleDateString() : '-'}</td>
                  <td className="px-4 py-3">
                    {bill.status === 'PENDING' && (
                      <button onClick={() => markPaid(bill.id)} className="flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2 py-1 rounded hover:bg-green-200"><CheckCircle size={14} /> Mark Paid</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 overflow-y-auto py-8">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-gray-800">Create Bill</h2>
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
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-medium text-gray-700">Line Items</label>
                  <button type="button" onClick={addItem} className="text-teal-600 hover:text-teal-700 text-sm flex items-center gap-1"><Plus size={14} /> Add Item</button>
                </div>
                {form.items.map((item, i) => (
                  <div key={i} className="flex gap-2 mb-2">
                    <input value={item.description} onChange={e => updateItem(i, 'description', e.target.value)} placeholder="Description" className="flex-1 border border-gray-300 rounded-lg px-2 py-1.5 text-sm" />
                    <input type="number" value={item.amount} onChange={e => updateItem(i, 'amount', e.target.value)} placeholder="Amount (₹)" className="w-28 border border-gray-300 rounded-lg px-2 py-1.5 text-sm" />
                    {form.items.length > 1 && <button type="button" onClick={() => removeItem(i)} className="text-red-400 hover:text-red-600"><Trash2 size={16} /></button>}
                  </div>
                ))}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Discount (₹)</label>
                <input type="number" value={form.discount} onChange={e => setForm({...form, discount: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
              </div>
              <div className="bg-gray-50 rounded-lg p-3 flex justify-between">
                <span className="text-gray-600">Total: ₹{totalAmount.toFixed(2)}</span>
                <span className="font-bold text-gray-800">Final: ₹{finalAmount.toFixed(2)}</span>
              </div>
              <button type="submit" className="w-full bg-teal-600 hover:bg-teal-700 text-white py-2 rounded-lg font-medium">Create Bill</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Billing;
