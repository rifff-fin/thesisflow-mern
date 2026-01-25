import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import API from '../utils/api';
import { Card, Badge, Alert } from '../components/ui';
import {
  FiCheckCircle,
  FiXCircle,
  FiAward,
  FiUser,
  FiBook,
  FiCalendar,
  FiShield,
} from 'react-icons/fi';

const VerifyCertificate = () => {
  const { certificateId } = useParams();
  const [certificate, setCertificate] = useState(null);
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    verifyCertificate();
  }, [certificateId]);

  const verifyCertificate = async () => {
    try {
      const response = await API.get(`/certificates/verify/${certificateId}`);
      setCertificate(response.data.data);
      setVerified(response.data.verified);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Certificate not found or invalid');
      setVerified(false);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Verifying certificate...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 p-4">
      <div className="max-w-3xl mx-auto py-12">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-blue-700 rounded-full flex items-center justify-center text-white font-bold text-3xl mx-auto mb-4 shadow-lg">
            T
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">ThesisFlow</h1>
          <p className="text-gray-600">Certificate Verification System</p>
        </div>

        {error ? (
          <Card className="bg-red-50 border-2 border-red-200">
            <div className="text-center py-12">
              <FiXCircle className="mx-auto text-red-600 mb-4" size={64} />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Certificate Not Found</h2>
              <p className="text-gray-700 mb-4">{error}</p>
              <p className="text-sm text-gray-600">
                Certificate ID: <span className="font-mono font-semibold">{certificateId}</span>
              </p>
            </div>
          </Card>
        ) : (
          <Card className={`border-2 ${verified ? 'bg-green-50 border-green-300' : 'bg-red-50 border-red-300'}`}>
            <div className="space-y-6">
              {/* Verification Status */}
              <div className="text-center py-6 border-b border-gray-200">
                {verified ? (
                  <>
                    <FiCheckCircle className="mx-auto text-green-600 mb-3" size={72} />
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">
                      Valid Certificate
                    </h2>
                    <p className="text-gray-700">
                      This certificate has been verified and is authentic
                    </p>
                  </>
                ) : (
                  <>
                    <FiXCircle className="mx-auto text-red-600 mb-3" size={72} />
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">
                      Certificate Revoked
                    </h2>
                    <p className="text-gray-700">
                      This certificate has been revoked and is no longer valid
                    </p>
                  </>
                )}
              </div>

              {/* Certificate Details */}
              <div className="space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <FiAward className="text-blue-600" size={24} />
                    <h3 className="text-xl font-bold text-gray-900">Certificate Details</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-white rounded-lg border border-gray-200">
                      <p className="text-xs text-gray-600 mb-1 flex items-center gap-1">
                        <FiShield size={14} />
                        Certificate ID
                      </p>
                      <p className="text-sm font-mono font-semibold text-gray-900">
                        {certificate?.certificateId}
                      </p>
                    </div>

                    <div className="p-4 bg-white rounded-lg border border-gray-200">
                      <p className="text-xs text-gray-600 mb-1">Status</p>
                      <Badge variant={certificate?.isValid ? 'success' : 'danger'} size="lg">
                        {certificate?.isValid ? 'Valid' : 'Revoked'}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-white rounded-lg border border-gray-200">
                  <p className="text-xs text-gray-600 mb-1 flex items-center gap-1">
                    <FiUser size={14} />
                    Student Information
                  </p>
                  <p className="text-lg font-semibold text-gray-900 mb-1">
                    {certificate?.studentName}
                  </p>
                  <p className="text-sm text-gray-600">
                    Student ID: {certificate?.studentId}
                  </p>
                  {certificate?.department && (
                    <p className="text-sm text-gray-600">
                      Department: {certificate?.department}
                    </p>
                  )}
                </div>

                <div className="p-4 bg-white rounded-lg border border-gray-200">
                  <p className="text-xs text-gray-600 mb-1 flex items-center gap-1">
                    <FiBook size={14} />
                    Thesis Information
                  </p>
                  <p className="text-base font-medium text-gray-900 mb-2">
                    {certificate?.thesisTitle}
                  </p>
                  <p className="text-sm text-gray-600">
                    Supervisor: {certificate?.supervisorName}
                  </p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-white rounded-lg border border-gray-200">
                    <p className="text-xs text-gray-600 mb-1">Grade</p>
                    <p className="text-2xl font-bold text-blue-600">{certificate?.grade}</p>
                  </div>

                  <div className="p-4 bg-white rounded-lg border border-gray-200">
                    <p className="text-xs text-gray-600 mb-1 flex items-center gap-1">
                      <FiCalendar size={14} />
                      Defence Date
                    </p>
                    <p className="text-sm font-medium text-gray-900">
                      {certificate?.defenceDate ? new Date(certificate.defenceDate).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>

                  <div className="p-4 bg-white rounded-lg border border-gray-200">
                    <p className="text-xs text-gray-600 mb-1">Semester</p>
                    <p className="text-sm font-medium text-gray-900">{certificate?.semester}</p>
                  </div>

                  <div className="p-4 bg-white rounded-lg border border-gray-200">
                    <p className="text-xs text-gray-600 mb-1">Year</p>
                    <p className="text-sm font-medium text-gray-900">{certificate?.year}</p>
                  </div>
                </div>

                <div className="p-4 bg-white rounded-lg border border-gray-200">
                  <p className="text-xs text-gray-600 mb-1">Issue Date</p>
                  <p className="text-sm font-medium text-gray-900">
                    {certificate?.issueDate ? new Date(certificate.issueDate).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    }) : 'N/A'}
                  </p>
                </div>

                {!certificate?.isValid && certificate?.revokeReason && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-xs font-semibold text-red-900 mb-1">Revocation Reason</p>
                    <p className="text-sm text-red-700">{certificate.revokeReason}</p>
                    {certificate.revokedAt && (
                      <p className="text-xs text-red-600 mt-2">
                        Revoked on: {new Date(certificate.revokedAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="text-center pt-6 border-t border-gray-200">
                <p className="text-sm text-gray-600">
                  Issued by <span className="font-semibold">BRAC University</span>
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Department of Computer Science and Engineering
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Help Text */}
        <div className="text-center mt-8">
          <p className="text-sm text-gray-600">
            If you have any questions about this certificate, please contact the university administration.
          </p>
        </div>
      </div>
    </div>
  );
};

export default VerifyCertificate;