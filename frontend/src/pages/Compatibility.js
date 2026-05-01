import React, { useState } from 'react';
import { Heart, AlertTriangle, CheckCircle, Info } from 'lucide-react';

const Compatibility = () => {
  const [bloodGroup1, setBloodGroup1] = useState('');
  const [bloodGroup2, setBloodGroup2] = useState('');
  const [compatibility, setCompatibility] = useState(null);

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const getCompatibilityInfo = (donor, recipient) => {
    const donorType = donor.substring(0, 1);
    const donorRh = donor.substring(1);
    const recipientType = recipient.substring(0, 1);
    const recipientRh = recipient.substring(1);

    // Blood type compatibility rules
    const typeCompatibility = {
      'O': ['O', 'A', 'B', 'AB'],
      'A': ['A', 'AB'],
      'B': ['B', 'AB'],
      'AB': ['AB']
    };

    // Rh factor compatibility
    const rhCompatible = (donorRh === '+' && recipientRh === '-') ? false : true;

    const canDonate = typeCompatibility[donorType]?.includes(recipientType) && rhCompatible;
    const canReceive = typeCompatibility[recipientType]?.includes(donorType) && rhCompatible;

    return {
      canDonate,
      canReceive,
      riskLevel: canDonate ? 'low' : 'high',
      message: canDonate 
        ? `${donor} can donate to ${recipient}` 
        : `${donor} cannot donate to ${recipient} - incompatible blood types`
    };
  };

  const checkCompatibility = () => {
    if (!bloodGroup1 || !bloodGroup2) {
      setCompatibility(null);
      return;
    }

    const result1 = getCompatibilityInfo(bloodGroup1, bloodGroup2);
    const result2 = getCompatibilityInfo(bloodGroup2, bloodGroup1);

    setCompatibility({
      donorToRecipient: result1,
      recipientToDonor: result2,
      universalDonor: bloodGroup1 === 'O-' || bloodGroup2 === 'O-',
      universalRecipient: bloodGroup1 === 'AB+' || bloodGroup2 === 'AB+'
    });
  };

  const getCompatibilityColor = (compatible) => {
    return compatible ? 'text-green-600' : 'text-red-600';
  };

  const getCompatibilityBg = (compatible) => {
    return compatible ? 'bg-green-100' : 'bg-red-100';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">Blood Group Compatibility</h1>
        <p className="text-gray-600">Check blood group compatibility for safe transfusions</p>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-8">
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              First Blood Group
            </label>
            <select
              value={bloodGroup1}
              onChange={(e) => setBloodGroup1(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-fingerprint-blue focus:border-transparent"
            >
              <option value="">Select blood group</option>
              {bloodGroups.map(group => (
                <option key={group} value={group}>{group}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Second Blood Group
            </label>
            <select
              value={bloodGroup2}
              onChange={(e) => setBloodGroup2(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-fingerprint-blue focus:border-transparent"
            >
              <option value="">Select blood group</option>
              {bloodGroups.map(group => (
                <option key={group} value={group}>{group}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 flex justify-center">
          <button
            onClick={checkCompatibility}
            className="px-8 py-3 bg-fingerprint-blue text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center"
          >
            <Heart className="h-5 w-5 mr-2" />
            Check Compatibility
          </button>
        </div>
      </div>

      {compatibility && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Compatibility Results</h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className={`p-4 rounded-lg ${getCompatibilityBg(compatibility.donorToRecipient.canDonate)}`}>
                <div className="flex items-center mb-2">
                  {compatibility.donorToRecipient.canDonate ? (
                    <CheckCircle className="h-6 w-6 text-green-600 mr-2" />
                  ) : (
                    <AlertTriangle className="h-6 w-6 text-red-600 mr-2" />
                  )}
                  <span className={`font-semibold ${getCompatibilityColor(compatibility.donorToRecipient.canDonate)}`}>
                    {bloodGroup1} → {bloodGroup2}
                  </span>
                </div>
                <p className="text-sm text-gray-600">
                  {compatibility.donorToRecipient.message}
                </p>
              </div>

              <div className={`p-4 rounded-lg ${getCompatibilityBg(compatibility.recipientToDonor.canDonate)}`}>
                <div className="flex items-center mb-2">
                  {compatibility.recipientToDonor.canDonate ? (
                    <CheckCircle className="h-6 w-6 text-green-600 mr-2" />
                  ) : (
                    <AlertTriangle className="h-6 w-6 text-red-600 mr-2" />
                  )}
                  <span className={`font-semibold ${getCompatibilityColor(compatibility.recipientToDonor.canDonate)}`}>
                    {bloodGroup2} → {bloodGroup1}
                  </span>
                </div>
                <p className="text-sm text-gray-600">
                  {compatibility.recipientToDonor.message}
                </p>
              </div>
            </div>
          </div>

          {(compatibility.universalDonor || compatibility.universalRecipient) && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start">
                <Info className="h-5 w-5 text-blue-600 mt-0.5 mr-2 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-blue-800 mb-1">Special Information</h3>
                  <ul className="text-sm text-blue-700 space-y-1">
                    {compatibility.universalDonor && (
                      <li>• O- is the universal donor - can donate to any blood type</li>
                    )}
                    {compatibility.universalRecipient && (
                      <li>• AB+ is the universal recipient - can receive from any blood type</li>
                    )}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Blood Group Facts</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-medium text-gray-700 mb-2">Universal Donor</h3>
            <p className="text-sm text-gray-600">O- can donate to all blood types</p>
          </div>
          <div>
            <h3 className="font-medium text-gray-700 mb-2">Universal Recipient</h3>
            <p className="text-sm text-gray-600">AB+ can receive from all blood types</p>
          </div>
          <div>
            <h3 className="font-medium text-gray-700 mb-2">Rh Factor</h3>
            <p className="text-sm text-gray-600">Rh- can receive from both Rh+ and Rh- donors</p>
          </div>
          <div>
            <h3 className="font-medium text-gray-700 mb-2">Rh+ Compatibility</h3>
            <p className="text-sm text-gray-600">Rh+ can only receive from Rh+ donors</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Compatibility;
