import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { 
  collection, 
  onSnapshot, 
  updateDoc, 
  doc, 
  serverTimestamp,
  query,
  orderBy
} from 'firebase/firestore';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';

const PharmacistView = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [substituteModal, setSubstituteModal] = useState(false);
  const [substituteMedicine, setSubstituteMedicine] = useState('');

  // Real-time listener for incoming prescriptions
  useEffect(() => {
    const q = query(
      collection(db, 'incoming_prescriptions'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const prescriptionsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        // Convert timestamp to readable format, support backend-created createdAt
        timestamp: doc.data().timestamp?.toDate?.() || doc.data().createdAt?.toDate?.() || new Date()
      }));
      setPrescriptions(prescriptionsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Handle Dispense action
  const handleDispense = async (prescriptionId) => {
    try {
      await updateDoc(doc(db, 'incoming_prescriptions', prescriptionId), {
        pharmacyStatus: 'dispensed',
        dispensedAt: serverTimestamp(),
        dispensedBy: 'Pharmacist'
      });
      alert('Prescription marked as dispensed!');
    } catch (error) {
      console.error('Error dispensing prescription:', error);
      alert('Failed to update prescription status');
    }
  };

  // Handle Substitute action - open modal
  const handleSubstituteClick = (prescription) => {
    setSelectedPrescription(prescription);
    setSubstituteModal(true);
  };

  // Confirm substitution
  const handleSubstituteConfirm = async () => {
    if (!substituteMedicine.trim()) {
      alert('Please enter a substitute medicine name');
      return;
    }

    try {
      await updateDoc(doc(db, 'incoming_prescriptions', selectedPrescription.id), {
        pharmacyStatus: 'substitution_suggested',
        substituteMedicine: substituteMedicine,
        substitutionNotes: `Original: ${selectedPrescription.medicationName}. Suggested: ${substituteMedicine}`,
        updatedAt: serverTimestamp()
      });
      setSubstituteModal(false);
      setSubstituteMedicine('');
      setSelectedPrescription(null);
      alert('Substitution suggestion sent!');
    } catch (error) {
      console.error('Error suggesting substitution:', error);
      alert('Failed to suggest substitution');
    }
  };

  // Get status badge color
  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Pending' },
      received: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Received' },
      dispensed: { bg: 'bg-green-100', text: 'text-green-800', label: 'Dispensed' },
      substitution_suggested: { bg: 'bg-orange-100', text: 'text-orange-800', label: 'Substitution Suggested' },
      rejected: { bg: 'bg-red-100', text: 'text-red-800', label: 'Rejected' }
    };
    return statusConfig[status] || statusConfig.pending;
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-6">
          <div className="container mx-auto">
            {/* Page Header */}
            <div className="flex justify-between items-center mb-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-800">Pharmacist View</h1>
                <p className="text-gray-600 mt-1">Real-time incoming prescriptions from clinics</p>
              </div>
              <div className="bg-white px-4 py-2 rounded-lg shadow">
                <span className="text-sm text-gray-500">Total Orders: </span>
                <span className="text-xl font-bold text-blue-600">{prescriptions.length}</span>
              </div>
            </div>

            {/* Orders List */}
            {loading ? (
              <div className="text-center py-10">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading prescriptions...</p>
              </div>
            ) : prescriptions.length === 0 ? (
              <div className="bg-white rounded-lg shadow p-10 text-center">
                <div className="text-gray-400 text-6xl mb-4">📋</div>
                <h2 className="text-xl font-semibold text-gray-700">No Prescriptions Yet</h2>
                <p className="text-gray-500 mt-2">Incoming prescriptions from clinics will appear here in real-time.</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {prescriptions.map((prescription) => {
                  const statusStyle = getStatusBadge(prescription.pharmacyStatus);
                  
                  return (
                    <div 
                      key={prescription.id} 
                      className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
                    >
                      <div className="flex justify-between items-start">
                        {/* Prescription Details */}
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusStyle.bg} ${statusStyle.text}`}>
                              {statusStyle.label}
                            </span>
                            <span className="text-sm text-gray-500">
                              {prescription.timestamp?.toLocaleString?.() || 'Just now'}
                            </span>
                          </div>
                          
                          <h3 className="text-xl font-bold text-gray-800 mb-2">
                            💊 {prescription.medicationName || 'Unknown Medication'}
                          </h3>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                            <div>
                              <p className="text-sm text-gray-500">Patient</p>
                              <p className="font-medium text-gray-800">{prescription.patientReference}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Dosage</p>
                              <p className="font-medium text-gray-800">{prescription.dosageInstruction || prescription.dosage || 'As directed'}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Prescriber</p>
                              <p className="font-medium text-gray-800">{prescription.prescriber}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">FHIR ID</p>
                              <p className="font-medium text-gray-600 text-sm">{prescription.id}</p>
                            </div>
                          </div>

                          {/* Substitution Info */}
                          {prescription.pharmacyStatus === 'substitution_suggested' && (
                            <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                              <p className="text-sm text-orange-800">
                                <strong>Substitution Suggested:</strong> {prescription.substituteMedicine}
                              </p>
                            </div>
                          )}

                          {/* Dispense Info */}
                          {prescription.pharmacyStatus === 'dispensed' && (
                            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                              <p className="text-sm text-green-800">
                                ✅ Dispensed by {prescription.dispensedBy} at {prescription.dispensedAt?.toDate?.()?.toLocaleString()}
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Action Buttons */}
                        <div className="ml-4 flex flex-col gap-2">
                          {prescription.pharmacyStatus === 'pending' || prescription.pharmacyStatus === 'received' ? (
                            <>
                              <button
                                onClick={() => handleDispense(prescription.id)}
                                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                              >
                                ✅ Dispense
                              </button>
                              <button
                                onClick={() => handleSubstituteClick(prescription)}
                                className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors font-medium"
                              >
                                🔄 Substitute
                              </button>
                            </>
                          ) : prescription.pharmacyStatus === 'substitution_suggested' ? (
                            <button
                              onClick={() => handleDispense(prescription.id)}
                              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                            >
                              ✅ Accept & Dispense
                            </button>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Substitute Modal */}
      {substituteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Suggest Substitution</h2>
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">Original Medicine:</p>
              <p className="font-medium text-gray-800">{selectedPrescription?.medicationName}</p>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Substitute Medicine Name
              </label>
              <input
                type="text"
                value={substituteMedicine}
                onChange={(e) => setSubstituteMedicine(e.target.value)}
                placeholder="Enter substitute medicine..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setSubstituteModal(false);
                  setSubstituteMedicine('');
                  setSelectedPrescription(null);
                }}
                className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubstituteConfirm}
                className="flex-1 px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors"
              >
                Suggest
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PharmacistView;