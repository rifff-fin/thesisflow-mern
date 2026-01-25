import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import { Card, Button, Badge, Alert } from '../components/ui';
import {
  FiMail,
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiUser,
  FiUsers,
  FiRefreshCw,
} from 'react-icons/fi';

const Requests = () => {
  const { user } = useAuth();
  const [sentRequests, setSentRequests] = useState([]);
  const [receivedRequests, setReceivedRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const response = await API.get('/requests/my-requests');
      const requests = response.data.data || [];
      
      // Separate sent and received requests
      // Sent: I am the sender
      setSentRequests(requests.filter(r => r.sender?._id === user._id));
      // Received: I am supervisor (for supervisor requests) or receiver (for group join requests)
      setReceivedRequests(requests.filter(r => 
        r.supervisor?._id === user._id || r.receiver?._id === user._id
      ));
      
      setLoading(false);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to fetch requests',
      });
      setLoading(false);
    }
  };

  const handleResponse = async (requestId, type, status) => {
    try {
      const endpoint = type === 'supervisor_request' ? 'supervisor' : 'group-join';
      await API.put(`/requests/${endpoint}/${requestId}/respond`, { status });
      setMessage({
        type: 'success',
        text: `Request ${status} successfully!`,
      });
      fetchRequests();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to process request',
      });
    }
  };

  const handleCancel = async (requestId) => {
    try {
      await API.delete(`/requests/${requestId}`);
      setMessage({ type: 'success', text: 'Request cancelled successfully!' });
      fetchRequests();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to cancel request',
      });
    }
  };

  const getStatusBadge = (status) => {
    const configs = {
      pending: { variant: 'warning', text: 'Pending', icon: FiClock },
      accepted: { variant: 'success', text: 'Accepted', icon: FiCheckCircle },
      rejected: { variant: 'danger', text: 'Rejected', icon: FiXCircle },
    };
    const config = configs[status] || configs.pending;
    return (
      <Badge variant={config.variant} icon={config.icon}>
        {config.text}
      </Badge>
    );
  };

  const getRequestIcon = (type) => {
    return type === 'supervisor_request' ? FiUser : FiUsers;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <p className="text-gray-600">Loading requests...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Requests</h1>
          <p className="text-gray-600 mt-1">Manage supervisor and group requests</p>
        </div>
        <Button onClick={fetchRequests} icon={FiRefreshCw} variant="outline">
          Refresh
        </Button>
      </div>

      {message.text && (
        <Alert type={message.type} onClose={() => setMessage({ type: '', text: '' })}>
          {message.text}
        </Alert>
      )}

      {/* Received Requests */}
      {(user?.role === 'supervisor' || user?.role === 'coordinator') && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <FiMail className="text-blue-600" />
            Received Requests ({receivedRequests.filter(r => r.status === 'pending').length})
          </h2>

          {receivedRequests.length === 0 ? (
            <Card>
              <p className="text-center text-gray-600 py-8">No requests received</p>
            </Card>
          ) : (
            <div className="space-y-4">
              {receivedRequests.map((request) => {
                const RequestIcon = getRequestIcon(request.type);
                return (
                  <Card key={request._id} hover>
                    <div className="space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center shrink-0">
                            <RequestIcon className="text-blue-600" size={24} />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-1">
                              {request.type === 'supervisor'
                                ? 'Supervisor Request'
                                : 'Group Join Request'}
                            </h3>
                            <p className="text-sm text-gray-600 mb-2">
                              From: {request.sender?.name}
                            </p>
                            {request.group && (
                              <p className="text-sm text-gray-600">
                                Group: {request.group.name}
                              </p>
                            )}
                          </div>
                        </div>
                        {getStatusBadge(request.status)}
                      </div>

                      {request.message && (
                        <div className="bg-gray-50 rounded-lg p-4">
                          <p className="text-sm text-gray-700">{request.message}</p>
                        </div>
                      )}

                      {request.status === 'pending' && (
                        <div className="flex gap-3">
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => handleResponse(request._id, request.type, 'accepted')}
                            icon={FiCheckCircle}
                          >
                            Accept
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleResponse(request._id, request.type, 'rejected')}
                            icon={FiXCircle}
                          >
                            Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Sent Requests */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900">
          Sent Requests ({sentRequests.length})
        </h2>

        {sentRequests.length === 0 ? (
          <Card>
            <p className="text-center text-gray-600 py-8">No requests sent yet</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {sentRequests.map((request) => {
              const RequestIcon = getRequestIcon(request.type);
              return (
                <Card key={request._id} hover>
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center shrink-0">
                          <RequestIcon className="text-purple-600" size={24} />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 mb-1">
                            {request.type === 'supervisor_request'
                              ? 'Supervisor Request'
                              : 'Group Join Request'}
                          </h3>
                          <p className="text-sm text-gray-600 mb-2">
                            To: {request.supervisor?.name || request.group?.leader?.name || request.receiver?.name}
                          </p>
                          {request.group && (
                            <p className="text-sm text-gray-600">
                              Group: {request.group.name}
                            </p>
                          )}
                          <p className="text-xs text-gray-500">
                            Sent: {new Date(request.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      {getStatusBadge(request.status)}
                    </div>

                    {request.message && (
                      <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-sm text-gray-700">{request.message}</p>
                      </div>
                    )}

                    {request.status === 'pending' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCancel(request._id)}
                        icon={FiXCircle}
                      >
                        Cancel Request
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Requests;