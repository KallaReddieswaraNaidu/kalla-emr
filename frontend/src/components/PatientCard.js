import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Phone, Droplets, Hash } from 'lucide-react';

const PatientCard = ({ patient }) => {
  const navigate = useNavigate();

  const calculateAge = (dob) => {
    if (!dob) return 'N/A';
    const today = new Date();
    const birth = new Date(dob);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  const handleClick = () => {
    navigate(`/patients/${patient.id}`);
  };

  return (
    <div
      onClick={handleClick}
      className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md hover:border-primary-200 cursor-pointer transition-all"
    >
      <div className="flex items-start gap-3">
        <div className="w-11 h-11 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
          <User className="w-6 h-6 text-primary-700" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-gray-900 truncate">
            {patient.firstName} {patient.lastName}
          </h3>
          <div className="mt-1 space-y-1">
            {patient.healthId && (
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <Hash className="w-3.5 h-3.5" />
                <span>{patient.healthId}</span>
              </div>
            )}
            <div className="flex items-center gap-3 text-xs text-gray-500">
              <span>
                {patient.gender || 'N/A'} | Age: {calculateAge(patient.dateOfBirth)}
              </span>
            </div>
            {patient.bloodGroup && (
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <Droplets className="w-3.5 h-3.5 text-red-400" />
                <span>{patient.bloodGroup}</span>
              </div>
            )}
            {patient.phone && (
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <Phone className="w-3.5 h-3.5" />
                <span>{patient.phone}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientCard;
