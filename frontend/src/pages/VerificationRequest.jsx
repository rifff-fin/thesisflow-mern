import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import { Card, Button, Input, Alert, Badge } from '../components/ui';
import {
  FiCheckCircle,
  FiClock,
  FiAlertCircle,
  FiSend,
  FiFileText,
} from 'react-icons/fi';

const VerificationRequest = () => {
  const { user, checkAuth } = useAuth();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [myRequest, setMyRequest] = useState(null);
  const [formData, setFormData] = useState({
    reason: '',
  });

  useEffect(() => {
    fetchMyRequest();
  }, []);

  const fetchMyRequest = async () => {
    setLoading(true);
    try {
      const response = await API.get('/verification/my-request');
      setMyRequest(response.data.data);
    } catch (error) {
      if (error.response?.status !== 404) {
        console.error('Error fetching request:', error);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage({ type: '', text: '' });

    try {
      await API.post('/verification/request', formData);
      await fetchMyRequest();
      await checkAuth();
      setMessage({
        type: 'success',
        text: 'Verification request submitted successfully! Please wait for coordinator approval.',
      });
      setFormData({ reason: '' });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to submit verification request',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusConfig = (status) => {
    const configs = {
      pending: {
        variant: 'warning',
        icon: FiClock,
        text: 'Pending Review',
        color: 'text-yellow-600',
        bg: 'bg-yellow-50',
      },
      approved: {
        variant: 'success',
        icon: FiCheckCircle,
        text: 'Approved',
        color: 'text-green-600',
        bg: 'bg-green-50',
      },
      rejected: {
        variant: 'danger',
        icon: FiAlertCircle,
        text: 'Rejected',
        color: 'text-red-600',
        bg: 'bg-red-50',
      },
    };
    return configs[status] || configs.pending;
  };

  // If user is already verified
  if (user?.isVerified) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Verification Status</h1>
          <p className="text-gray-600 mt-1">Your account verification details</p>
        </div>

        <Card>
          <div className="flex flex-col items-center justify-center py-12">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <FiCheckCircle className="text-green-600" size={40} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Account Verified</h2>
            <p className="text-gray-600 text-center max-w-md">
              Your account has been successfully verified by a coordinator. You now have full
              access to all ThesisFlow features.
            </p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Account Verification</h1>
        <p className="text-gray-600 mt-1">
          Submit a verification request to access all features
        </p>
      </div>

      {message.text && (
        <Alert type={message.type} onClose={() => setMessage({ type: '', text: '' })}>
          {message.text}
        </Alert>
      )}

      {/* Current Request Status */}
      {myRequest && (
        <Card>
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Current Request Status</h2>
          
          <div className="space-y-4">
            {/* Status Badge */}
            <div className="flex items-center gap-3">
              <span className="text-gray-600">Status:</span>
              <Badge
                variant={getStatusConfig(myRequest.status).variant}
                size="lg"
                icon={getStatusConfig(myRequest.status).icon}
              >
                {getStatusConfig(myRequest.status).text}
              </Badge>
            </div>

            {/* Request Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Submitted On</p>
                <p className="font-medium text-gray-900">
                  {new Date(myRequest.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">User Type</p>
                <p className="font-medium text-gray-900 capitalize">{myRequest.userType}</p>
              </div>
            </div>

            {/* Reason */}
            {myRequest.reason && (
              <div className="mt-4">
                <p className="text-sm text-gray-600 mb-2">Reason for Request</p>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-gray-700">{myRequest.reason}</p>
                </div>
              </div>
            )}

            {/* Review Information */}
            {myRequest.status !== 'pending' && (
              <div className={`mt-4 p-4 rounded-lg ${getStatusConfig(myRequest.status).bg}`}>
                <div className="flex items-start gap-3">
                  {(() => {
                    const Icon = getStatusConfig(myRequest.status).icon;
                    return <Icon className={getStatusConfig(myRequest.status).color} size={24} />;
                  })()}
                  <div className="flex-1">
                    <h3 className={`font-semibold mb-1 ${getStatusConfig(myRequest.status).color}`}>
                      {myRequest.status === 'approved' ? 'Request Approved' : 'Request Rejected'}
                    </h3>
                    {myRequest.reviewNotes && (
                      <p className="text-gray-700 text-sm mb-2">{myRequest.reviewNotes}</p>
                    )}
                    <p className="text-xs text-gray-600">
                      Reviewed on{' '}
                      {new Date(myRequest.reviewedAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Submit New Request Form */}
      {(!myRequest || myRequest.status === 'rejected') && (
        <Card>
          <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center gap-2">
            <FiFileText className="text-blue-600" />
            {myRequest?.status === 'rejected'
              ? 'Submit New Verification Request'
              : 'Submit Verification Request'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <h3 className="font-medium text-blue-900 mb-2">Before you submit:</h3>
              <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                <li>Provide a clear reason for your verification request</li>
                <li>Coordinators will review your request within 1-2 business days</li>
                <li>You'll receive an email notification once reviewed</li>
                <li>Make sure your profile information is complete and accurate</li>
              </ul>
            </div>

            <Input
              label="Reason for Verification"
              type="textarea"
              id="reason"
              name="reason"
              placeholder="Explain why you need access to ThesisFlow (e.g., I'm a student at BRAC University enrolled in CSE499...)"
              value={formData.reason}
              onChange={handleChange}
              rows={6}
              maxLength={500}
              hint="Maximum 500 characters"
            />

            <div className="flex gap-3 pt-4">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={submitting || loading || !formData.reason.trim()}
                icon={FiSend}
              >
                {submitting ? 'Submitting...' : 'Submit Request'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Pending Request Info */}
      {myRequest?.status === 'pending' && (
        <Card>
          <div className="flex items-start gap-4 p-4 bg-yellow-50 rounded-lg">
            <FiClock className="text-yellow-600 shrink-0 mt-1" size={24} />
            <div>
              <h3 className="font-semibold text-yellow-900 mb-1">Request Under Review</h3>
              <p className="text-sm text-yellow-800">
                Your verification request is currently being reviewed by a coordinator. You will be
                notified once it's processed. This usually takes 1-2 business days.
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default VerificationRequest;