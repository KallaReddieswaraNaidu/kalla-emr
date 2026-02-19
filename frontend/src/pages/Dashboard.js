import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import {
  Users,
  CalendarDays,
  FlaskConical,
  Receipt,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalPatients: 0,
    todayAppointments: 0,
    pendingLabTests: 0,
    pendingBills: 0,
  });
  const [recentPatients, setRecentPatients] = useState([]);
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [appointmentsByDay, setAppointmentsByDay] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      const [patientsRes, appointmentsRes, labTestsRes, billsRes] = await Promise.allSettled([
        API.get('/patients'),
        API.get('/appointments'),
        API.get('/lab-tests'),
        API.get('/bills'),
      ]);

      const patients = patientsRes.status === 'fulfilled' ? patientsRes.value.data : [];
      const appointments = appointmentsRes.status === 'fulfilled' ? appointmentsRes.value.data : [];
      const labTests = labTestsRes.status === 'fulfilled' ? labTestsRes.value.data : [];
      const bills = billsRes.status === 'fulfilled' ? billsRes.value.data : [];

      const patientList = Array.isArray(patients) ? patients : patients.content || [];
      const appointmentList = Array.isArray(appointments) ? appointments : appointments.content || [];
      const labTestList = Array.isArray(labTests) ? labTests : labTests.content || [];
      const billList = Array.isArray(bills) ? bills : bills.content || [];

      // Calculate stats
      const today = new Date().toISOString().split('T')[0];
      const todayAppts = appointmentList.filter(
        (a) => a.appointmentDate === today || (a.appointmentDate && a.appointmentDate.startsWith(today))
      );
      const pendingLabs = labTestList.filter(
        (t) => t.status && t.status !== 'COMPLETED' && t.status !== 'CANCELLED'
      );
      const pendingBillsList = billList.filter(
        (b) => b.paymentStatus === 'PENDING' || b.paymentStatus === 'UNPAID' || b.status === 'PENDING'
      );

      setStats({
        totalPatients: patientList.length,
        todayAppointments: todayAppts.length,
        pendingLabTests: pendingLabs.length,
        pendingBills: pendingBillsList.length,
      });

      // Recent patients (last 5)
      const sorted = [...patientList]
        .sort((a, b) => (b.id || 0) - (a.id || 0))
        .slice(0, 5);
      setRecentPatients(sorted);

      // Today's appointments
      setTodayAppointments(todayAppts.slice(0, 5));

      // Appointments by day of week
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const dayCount = [0, 0, 0, 0, 0, 0, 0];
      appointmentList.forEach((appt) => {
        if (appt.appointmentDate) {
          const date = new Date(appt.appointmentDate);
          if (!isNaN(date.getTime())) {
            dayCount[date.getDay()]++;
          }
        }
      });
      setAppointmentsByDay(
        dayNames.map((name, i) => ({ day: name, count: dayCount[i] }))
      );
    } catch (err) {
      setError('Failed to load dashboard data. Please try again.');
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-primary-600 animate-spin mx-auto" />
          <p className="mt-2 text-sm text-gray-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertCircle className="w-8 h-8 text-red-500 mx-auto" />
          <p className="mt-2 text-sm text-red-600">{error}</p>
          <button
            onClick={fetchDashboardData}
            className="mt-3 px-4 py-2 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Welcome to Kalla EMR Hospital Management</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={Users} label="Total Patients" value={stats.totalPatients} color="teal" />
        <StatCard icon={CalendarDays} label="Today's Appointments" value={stats.todayAppointments} color="blue" />
        <StatCard icon={FlaskConical} label="Pending Lab Tests" value={stats.pendingLabTests} color="orange" />
        <StatCard icon={Receipt} label="Pending Bills" value={stats.pendingBills} color="red" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Appointments by Day Chart */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Appointments by Day</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={appointmentsByDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e5e7eb',
                    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                  }}
                />
                <Bar dataKey="count" fill="#0d9488" radius={[4, 4, 0, 0]} name="Appointments" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Today's Appointments */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Today's Appointments</h2>
          {todayAppointments.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <CalendarDays className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No appointments for today</p>
            </div>
          ) : (
            <div className="space-y-3">
              {todayAppointments.map((appt) => (
                <div
                  key={appt.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {appt.patientName || appt.patient?.firstName
                        ? `${appt.patient?.firstName || ''} ${appt.patient?.lastName || ''}`
                        : `Patient #${appt.patientId}`}
                    </p>
                    <p className="text-xs text-gray-500">
                      {appt.appointmentTime || appt.timeSlot || 'N/A'} - Dr.{' '}
                      {appt.doctorName || appt.doctor || 'N/A'}
                    </p>
                  </div>
                  <StatusBadge status={appt.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Patients Table */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Recent Patients</h2>
          <button
            onClick={() => navigate('/patients')}
            className="text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            View All
          </button>
        </div>
        {recentPatients.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <Users className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No patients registered yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3 pr-4">
                    Name
                  </th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3 pr-4">
                    Health ID
                  </th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3 pr-4">
                    Gender
                  </th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3 pr-4">
                    Phone
                  </th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3">
                    Blood Group
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentPatients.map((patient) => (
                  <tr
                    key={patient.id}
                    className="border-b border-gray-50 hover:bg-gray-50 cursor-pointer"
                    onClick={() => navigate(`/patients/${patient.id}`)}
                  >
                    <td className="py-3 pr-4 text-sm font-medium text-gray-900">
                      {patient.firstName} {patient.lastName}
                    </td>
                    <td className="py-3 pr-4 text-sm text-gray-500">
                      {patient.healthId || 'N/A'}
                    </td>
                    <td className="py-3 pr-4 text-sm text-gray-500">
                      {patient.gender || 'N/A'}
                    </td>
                    <td className="py-3 pr-4 text-sm text-gray-500">
                      {patient.phone || 'N/A'}
                    </td>
                    <td className="py-3 text-sm text-gray-500">
                      {patient.bloodGroup || 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
