import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import { Card, Button, Badge, Alert } from '../components/ui';
import {
  FiAward,
  FiDownload,
  FiExternalLink,
  FiCheckCircle,
  FiCalendar,
  FiUser,
  FiBook,
  FiRefreshCw,
} from 'react-icons/fi';

const Certificates = () => {
  const { user } = useAuth();
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchCertificates();
  }, []);

  const fetchCertificates = async () => {
    setLoading(true);
    try {
      const response = await API.get('/certificates/my-certificates');
      setCertificates(response.data.data || []);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to fetch certificates',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (certificateId) => {
    try {
      const response = await API.get(`/certificates/download/${certificateId}`);
      const pdfUrl = response.data.data.directUrl;
      
      // Open PDF in new tab for viewing/downloading
      // Modern browsers will handle the PDF display and download options
      window.open(pdfUrl, '_blank');
      
      setMessage({
        type: 'success',
        text: 'Certificate opened in new tab. You can download it from there.',
      });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to open certificate',
      });
    }
  };


  const handleViewQR = async (certificateId) => {
    try {
      const response = await API.get(`/certificates/download/${certificateId}`);
      window.open(response.data.data.qrCodeUrl, '_blank');
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to view QR code',
      });
    }
  };

  const handleVerify = (certificateId) => {
    window.open(`/verify/${certificateId}`, '_blank');
  };

  const getGradeBadge = (grade) => {
    const gradeColors = {
      'A+': 'success',
      'A': 'success',
      'A-': 'success',
      'B+': 'primary',
      'B': 'primary',
      'B-': 'primary',
      'C+': 'warning',
      'C': 'warning',
      'D': 'warning',
      'F': 'danger',
    };
    return gradeColors[grade] || 'default';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <p className="text-gray-600">Loading certificates...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Certificates</h1>
          <p className="text-gray-600 mt-1">View and download your thesis completion certificates</p>
        </div>
        <Button onClick={fetchCertificates} icon={FiRefreshCw} variant="outline">
          Refresh
        </Button>
      </div>

      {message.text && (
        <Alert type={message.type} onClose={() => setMessage({ type: '', text: '' })}>
          {message.text}
        </Alert>
      )}

      {certificates.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <FiAward className="mx-auto text-gray-400 mb-4" size={64} />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No certificates yet</h3>
            <p className="text-gray-600">
              Certificates will be available after successful defence presentation
            </p>
          </div>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {certificates.map((certificate) => (
            <Card key={certificate._id} className="bg-gradient-to-br from-blue-50 to-white border-2 border-blue-200">
              <div className="space-y-4">
                {/* Certificate Header */}
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <FiAward className="text-blue-600" size={24} />
                      <h3 className="text-xl font-bold text-gray-900">Thesis Completion Certificate</h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={getGradeBadge(certificate.grade)}>
                        Grade: {certificate.grade}
                      </Badge>
                      {certificate.isValid ? (
                        <Badge variant="success" icon={FiCheckCircle}>
                          Valid
                        </Badge>
                      ) : (
                        <Badge variant="danger">
                          Revoked
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                {/* Certificate Details */}
                <div className="space-y-3 bg-white rounded-lg p-4 border border-gray-200">
                  <div>
                    <p className="text-xs text-gray-600 mb-1">Certificate ID</p>
                    <p className="text-sm font-mono font-medium text-gray-900">{certificate.certificateId}</p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-600 mb-1 flex items-center gap-1">
                      <FiBook size={14} />
                      Thesis Title
                    </p>
                    <p className="text-sm font-medium text-gray-900">{certificate.thesisTitle}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-gray-600 mb-1 flex items-center gap-1">
                        <FiUser size={14} />
                        Supervisor
                      </p>
                      <p className="text-sm font-medium text-gray-900">{certificate.supervisor?.name}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 mb-1 flex items-center gap-1">
                        <FiCalendar size={14} />
                        Defence Date
                      </p>
                      <p className="text-sm font-medium text-gray-900">
                        {new Date(certificate.defenceDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Semester</p>
                      <p className="text-sm font-medium text-gray-900">{certificate.semester}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Year</p>
                      <p className="text-sm font-medium text-gray-900">{certificate.year}</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-gray-600 mb-1">Issued On</p>
                    <p className="text-sm font-medium text-gray-900">
                      {new Date(certificate.issueDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleDownload(certificate.certificateId)}
                    icon={FiDownload}
                  >
                    Download
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleViewQR(certificate.certificateId)}
                    icon={FiExternalLink}
                  >
                    View QR
                  </Button>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleVerify(certificate.certificateId)}
                  icon={FiCheckCircle}
                  className="w-full"
                >
                  Verify Certificate
                </Button>

                {!certificate.isValid && certificate.revokeReason && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <p className="text-xs font-semibold text-red-900 mb-1">Revoked</p>
                    <p className="text-xs text-red-700">{certificate.revokeReason}</p>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Certificates;