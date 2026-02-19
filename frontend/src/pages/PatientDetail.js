import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import StatusBadge from '../components/StatusBadge';
import {
  ArrowLeft,
  User,
  Phone,
  Mail,
  MapPin,
  Heart,
  AlertTriangle,
  CalendarDays,
  ClipboardList,
  FlaskConical,
  HeartPulse,
  Receipt,
  Loader2,
  AlertCircle,
} from 'lucide-react';

const TABS = [
  { key: 'overview', label: 'Overview', icon: User },
  { key: 'appointments', label: 'Appointments', icon: CalendarDays },
  { key: 'prescriptions', label: 'Prescriptions', icon: ClipboardList },
  { key: 'labtests', label: 'Lab Tests', icon: FlaskConical },
  { key: 'vitals', label: 'Vitals', icon: HeartPulse },
  { key: 'bills', label: 'Bills', icon: Receipt },
];

const PatientDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  // Tab data
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [labTests, setLabTests] = useState([]);
  const [vitals, setVitals] = useState([]);
  const [bills, setBills] = useState([]);
  const [tabLoading, setTabLoading] = useState(false);

  useEffect(() => {
    fetchPatient();
  }, [id]);

  useEffect(() => {
    if (patient && activeTab !== 'overview') {
      fetchTabData(activeTab);
    }
  }, [activeTab, patient]);

  const fetchPatient = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await API.get(`/patients/${id}`);
      setPatient(response.data);
    } catch (err) {
      console.error('Failed to fetch patient:', err);
      setError('Failed to load patient details.');
    } finally {
      setLoading(false);
    }
  };

  const fetchTabData = async (tab) => {
    try {
      setTabLoading(true);
      switch (tab) {
        case 'appointments': {
          const res = await API.get(`/appointments?patientId=${id}`);
          const data = Array.isArray(res.data) ? res.data : res.data?.content || [];
          setAppointments(data);
          break;
        }
        case 'prescriptions': {
          const res = await API.get(`/prescriptions?patientId=${id}`);
          const data = Array.isArray(res.data) ? res.data : res.data?.content || [];
          setPrescriptions(data);
          break;
        }
        case 'labtests': {
          const res = await API.get(`/lab-tests?patientId=${id}`);
          const data = Array.isArray(res.data) ? res.data : res.data?.content || [];
          setLabTests(data);
          break;
        }
        case 'vitals': {
          const res = await API.get(`/vitals?patientId=${id}`);
          const data = Array.isArray(res.data) ? res.data : res.data?.content || [];
          setVitals(data);
          break;
        }
        case 'bills': {
          const res = await API.get(`/bills?patientId=${id}`);
          const data = Array.isArray(res.data) ? res.data : res.data?.content || [];
          setBills(data);
          break;
        }
        default:
          break;
      }
    } catch (err) {
      console.error(`Failed to fetch ${tab}:`, err);
    } finally {
      setTabLoading(false);
    }
  };

  const parseMedications = (medsStr) => {
    try {
      return JSON.parse(medsStr);
    } catch {
      return [];
    }
  };

  const parseItems = (itemsStr) => {
    try {
      return JSON.parse(itemsStr);
    } catch {
      return [];
    }
  };

  const calculateAge = (dob) => {
    if (!dob) return 'N/A';
    const birth = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return age;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-primary-600 animate-spin mx-auto" />
          <p className="mt-2 text-sm text-gray-500">Loading patient details...</p>
        </div>
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertCircle className="w-8 h-8 text-red-500 mx-auto" />
          <p className="mt-2 text-sm text-red-600">{error || 'Patient not found'}</p>
          <button
            onClick={() => navigate('/patients')}
            className="mt-3 px-4 py-2 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700"
          >
            Back to Patients
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Back Button */}
      <button
        onClick={() => navigate('/patients')}
        className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-4 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Patients
      </button>

      {/* Patient Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-2xl font-bold text-primary-700">
              {(patient.firstName?.[0] || '').toUpperCase()}
              {(patient.lastName?.[0] || '').toUpperCase()}
            </span>
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900">
              {patient.firstName} {patient.lastName}
            </h1>
            <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-gray-500">
              <span className="font-mono text-primary-600">{patient.healthId}</span>
              <span>{patient.gender}, {calculateAge(patient.dateOfBirth)} yrs</span>
              {patient.bloodGroup && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 text-red-700 text-xs font-medium">
                  <Heart className="w-3 h-3" />
                  {patient.bloodGroup}
                </span>
              )}
              {patient.allergies && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-yellow-50 text-yellow-700 text-xs font-medium">
                  <AlertTriangle className="w-3 h-3" />
                  {patient.allergies}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-gray-500">
              {patient.phone && (
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5" /> {patient.phone}
                </span>
              )}
              {patient.email && (
                <span className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5" /> {patient.email}
                </span>
              )}
              {patient.address && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {patient.address}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="border-b border-gray-200">
          <nav className="flex overflow-x-auto">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2 px-5 py-3.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                    activeTab === tab.key
                      ? 'border-primary-600 text-primary-700 bg-primary-50/50'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">
          {tabLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 text-primary-600 animate-spin" />
            </div>
          ) : (
            <>
              {/* OVERVIEW TAB */}
              {activeTab === 'overview' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wide">Personal Information</h3>
                    <div className="space-y-3">
                      <InfoRow label="Full Name" value={`${patient.firstName} ${patient.lastName}`} />
                      <InfoRow label="Health ID" value={patient.healthId} />
                      <InfoRow label="Date of Birth" value={patient.dateOfBirth} />
                      <InfoRow label="Age" value={`${calculateAge(patient.dateOfBirth)} years`} />
                      <InfoRow label="Gender" value={patient.gender} />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wide">Contact & Medical</h3>
                    <div className="space-y-3">
                      <InfoRow label="Phone" value={patient.phone} />
                      <InfoRow label="Email" value={patient.email} />
                      <InfoRow label="Address" value={patient.address} />
                      <InfoRow label="Blood Group" value={patient.bloodGroup} />
                      <InfoRow label="Allergies" value={patient.allergies || 'None reported'} />
                    </div>
                  </div>
                </div>
              )}

              {/* APPOINTMENTS TAB */}
              {activeTab === 'appointments' && (
                <div>
                  {appointments.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-gray-100">
                            <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3 pr-4">Date</th>
                            <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3 pr-4">Time</th>
                            <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3 pr-4">Doctor</th>
                            <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3 pr-4">Status</th>
                            <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3">Notes</th>
                          </tr>
                        </thead>
                        <tbody>
                          {appointments.map((appt) => (
                            <tr key={appt.id} className="border-b border-gray-50">
                              <td className="py-3 pr-4 text-sm text-gray-900">{appt.appointmentDate}</td>
                              <td className="py-3 pr-4 text-sm text-gray-600">{appt.timeSlot}</td>
                              <td className="py-3 pr-4 text-sm text-gray-600">
                                {appt.doctorName || appt.doctor?.fullName || `Doctor #${appt.doctorId}`}
                              </td>
                              <td className="py-3 pr-4"><StatusBadge status={appt.status} /></td>
                              <td className="py-3 text-sm text-gray-500 max-w-xs truncate">{appt.notes || '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <EmptyTab icon={CalendarDays} text="No appointments found for this patient." />
                  )}
                </div>
              )}

              {/* PRESCRIPTIONS TAB */}
              {activeTab === 'prescriptions' && (
                <div>
                  {prescriptions.length > 0 ? (
                    <div className="space-y-4">
                      {prescriptions.map((rx) => {
                        const meds = parseMedications(rx.medications);
                        return (
                          <div key={rx.id} className="border border-gray-200 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-3">
                              <div>
                                <h4 className="text-sm font-semibold text-gray-900">{rx.diagnosis}</h4>
                                <p className="text-xs text-gray-500">
                                  {rx.doctorName || rx.doctor?.fullName || 'Doctor'} |{' '}
                                  {rx.prescribedAt
                                    ? new Date(rx.prescribedAt).toLocaleDateString('en-IN')
                                    : 'N/A'}
                                </p>
                              </div>
                            </div>
                            {meds.length > 0 && (
                              <div className="bg-gray-50 rounded-lg p-3">
                                <p className="text-xs font-medium text-gray-500 uppercase mb-2">Medications</p>
                                <div className="space-y-2">
                                  {meds.map((med, i) => (
                                    <div key={i} className="text-sm">
                                      <span className="font-medium text-gray-900">{med.name}</span>
                                      <span className="text-gray-500">
                                        {' '}- {med.dosage}, {med.frequency}, {med.duration}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                            {rx.notes && (
                              <p className="mt-3 text-sm text-gray-500">
                                <span className="font-medium">Notes:</span> {rx.notes}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <EmptyTab icon={ClipboardList} text="No prescriptions found for this patient." />
                  )}
                </div>
              )}

              {/* LAB TESTS TAB */}
              {activeTab === 'labtests' && (
                <div>
                  {labTests.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-gray-100">
                            <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3 pr-4">Test</th>
                            <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3 pr-4">Type</th>
                            <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3 pr-4">Status</th>
                            <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3 pr-4">Result</th>
                            <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3">Ordered</th>
                          </tr>
                        </thead>
                        <tbody>
                          {labTests.map((test) => (
                            <tr key={test.id} className="border-b border-gray-50">
                              <td className="py-3 pr-4 text-sm font-medium text-gray-900">{test.testName}</td>
                              <td className="py-3 pr-4 text-sm text-gray-600">{test.testType}</td>
                              <td className="py-3 pr-4"><StatusBadge status={test.status} /></td>
                              <td className="py-3 pr-4 text-sm text-gray-600 max-w-xs truncate">{test.result || '-'}</td>
                              <td className="py-3 text-sm text-gray-500">
                                {test.orderedAt ? new Date(test.orderedAt).toLocaleDateString('en-IN') : 'N/A'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <EmptyTab icon={FlaskConical} text="No lab tests found for this patient." />
                  )}
                </div>
              )}

              {/* VITALS TAB */}
              {activeTab === 'vitals' && (
                <div>
                  {vitals.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-gray-100">
                            <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3 pr-4">Date</th>
                            <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3 pr-4">BP</th>
                            <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3 pr-4">HR</th>
                            <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3 pr-4">Temp</th>
                            <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3 pr-4">SpO2</th>
                            <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3 pr-4">Weight</th>
                            <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3">Height</th>
                          </tr>
                        </thead>
                        <tbody>
                          {vitals.map((v) => (
                            <tr key={v.id} className="border-b border-gray-50">
                              <td className="py-3 pr-4 text-sm text-gray-900">
                                {v.recordedAt ? new Date(v.recordedAt).toLocaleDateString('en-IN') : 'N/A'}
                              </td>
                              <td className="py-3 pr-4 text-sm text-gray-600">{v.bloodPressure || '-'}</td>
                              <td className="py-3 pr-4 text-sm text-gray-600">{v.heartRate ? `${v.heartRate} bpm` : '-'}</td>
                              <td className="py-3 pr-4 text-sm text-gray-600">{v.temperature ? `${v.temperature} F` : '-'}</td>
                              <td className="py-3 pr-4 text-sm text-gray-600">{v.oxygenSaturation ? `${v.oxygenSaturation}%` : '-'}</td>
                              <td className="py-3 pr-4 text-sm text-gray-600">{v.weight ? `${v.weight} kg` : '-'}</td>
                              <td className="py-3 text-sm text-gray-600">{v.height ? `${v.height} cm` : '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <EmptyTab icon={HeartPulse} text="No vital sign records found for this patient." />
                  )}
                </div>
              )}

              {/* BILLS TAB */}
              {activeTab === 'bills' && (
                <div>
                  {bills.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-gray-100">
                            <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3 pr-4">Bill #</th>
                            <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3 pr-4">Date</th>
                            <th className="text-right text-xs font-medium text-gray-500 uppercase pb-3 pr-4">Total</th>
                            <th className="text-right text-xs font-medium text-gray-500 uppercase pb-3 pr-4">Discount</th>
                            <th className="text-right text-xs font-medium text-gray-500 uppercase pb-3 pr-4">Final</th>
                            <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {bills.map((bill) => (
                            <tr key={bill.id} className="border-b border-gray-50">
                              <td className="py-3 pr-4 text-sm font-mono text-gray-900">{bill.billNumber}</td>
                              <td className="py-3 pr-4 text-sm text-gray-600">
                                {bill.createdAt ? new Date(bill.createdAt).toLocaleDateString('en-IN') : 'N/A'}
                              </td>
                              <td className="py-3 pr-4 text-sm text-right text-gray-600">
                                {Number(bill.totalAmount || 0).toFixed(2)}
                              </td>
                              <td className="py-3 pr-4 text-sm text-right text-gray-600">
                                {Number(bill.discount || 0).toFixed(2)}
                              </td>
                              <td className="py-3 pr-4 text-sm text-right font-semibold text-gray-900">
                                {Number(bill.finalAmount || 0).toFixed(2)}
                              </td>
                              <td className="py-3"><StatusBadge status={bill.status || bill.paymentStatus} /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <EmptyTab icon={Receipt} text="No billing records found for this patient." />
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

const InfoRow = ({ label, value }) => (
  <div className="flex items-start">
    <span className="text-sm text-gray-500 w-32 flex-shrink-0">{label}</span>
    <span className="text-sm font-medium text-gray-900">{value || 'N/A'}</span>
  </div>
);

const EmptyTab = ({ icon: Icon, text }) => (
  <div className="text-center py-12">
    <Icon className="w-10 h-10 text-gray-300 mx-auto mb-3" />
    <p className="text-sm text-gray-500">{text}</p>
  </div>
);

export default PatientDetail;
