import { useState, useEffect } from 'react';
import API from '../utils/api';
import { Card, Button, Badge, Alert, Input, Select } from '../components/ui';
import {
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiUser,
  FiMail,
  FiFilter,
  FiRefreshCw,
} from 'react-icons/fi';

const VerificationManagement = () => {
  const [requests, setRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [filters, setFilters] = useState({
    status: '',
    userType: '',
    search: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [requests, filters]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [requestsRes, statsRes] = await Promise.all([
        API.get('/verification/requests'),
        API.get('/verification/stats'),
      ]);
      setRequests(requestsRes.data.data);
      setStats(statsRes.data.data);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to fetch data',
      });
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...requests];

    if (filters.status) {
      filtered = filtered.filter((req) => req.status === filters.status);
    }

    if (filters.userType) {
      filtered = filtered.filter((req) => req.userType === filters.userType);
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(
        (req) =>
          req.user?.name.toLowerCase().includes(searchLower) ||
          req.user?.email.toLowerCase().includes(searchLower) ||
          req.user?.studentId?.toLowerCase().includes(searchLower)
      );
    }

    setFilteredRequests(filtered);
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const clearFilters = () => {
    setFilters({
      status: '',
      userType: '',
      search: '',
    });
  };

  const handleReview = async (requestId, status, reviewNotes = '') => {
    try {
      await API.put(`/verification/review/${requestId}`, {
        status,
        reviewNotes,
      });
      setMessage({
        type: 'success',
        text: `Request ${status} successfully!`,
      });
      await fetchData();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to review request',
      });
    }
  };

  const getStatusBadge = (status) => {
    const configs = {
      pending: { variant: 'warning', text: 'Pending', icon: FiClock },
      approved: { variant: 'success', text: 'Approved', icon: FiCheckCircle },
      rejected: { variant: 'danger', text: 'Rejected', icon: FiXCircle },
    };
    const config = configs[status] || configs.pending;
    return (
      <Badge variant={config.variant} icon={config.icon}>
        {config.text}
      </Badge>
    );
  };

  const statusOptions = [
    { value: '', label: 'All Statuses' },
    { value: 'pending', label: 'Pending' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
  ];

  const userTypeOptions = [
    { value: '', label: 'All User Types' },
    { value: 'student', label: 'Students' },
    { value: 'supervisor', label: 'Supervisors' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Verification Management</h1>
          <p className="text-gray-600 mt-1">Review and approve user verification requests</p>
        </div>
        <Button onClick={fetchData} disabled={loading} icon={FiRefreshCw}>
          {loading ? 'Loading...' : 'Refresh'}
        </Button>
      </div>

      {message.text && (
        <Alert type={message.type} onClose={() => setMessage({ type: '', text: '' })}>
          {message.text}
        </Alert>
      )}

      {/* Statistics */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <FiClock className="text-blue-600" size={24} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.requests.pending}</p>
                <p className="text-sm text-gray-600">Pending Requests</p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <FiCheckCircle className="text-green-600" size={24} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.requests.approved}</p>
                <p className="text-sm text-gray-600">Approved</p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                <FiXCircle className="text-red-600" size={24} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.requests.rejected}</p>
                <p className="text-sm text-gray-600">Rejected</p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <FiUser className="text-purple-600" size={24} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.requests.total}</p>
                <p className="text-sm text-gray-600">Total Requests</p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card>
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <FiFilter className="text-blue-600" />
          Filter Requests
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Select
            label="Status"
            id="status"
            name="status"
            value={filters.status}
            onChange={handleFilterChange}
            options={statusOptions}
          />

          <Select
            label="User Type"
            id="userType"
            name="userType"
            value={filters.userType}
            onChange={handleFilterChange}
            options={userTypeOptions}
          />

          <Input
            label="Search"
            type="text"
            id="search"
            name="search"
            placeholder="Search by name, email, or ID..."
            value={filters.search}
            onChange={handleFilterChange}
          />
        </div>
        {(filters.status || filters.userType || filters.search) && (
          <div className="mt-4 flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={clearFilters}>
              Clear Filters
            </Button>
            <span className="text-sm text-gray-600">
              Showing {filteredRequests.length} of {requests.length} requests
            </span>
          </div>
        )}
      </Card>

      {/* Requests List */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900">
          Verification Requests ({filteredRequests.length})
        </h2>

        {loading ? (
          <Card>
            <p className="text-center text-gray-600 py-8">Loading requests...</p>
          </Card>
        ) : filteredRequests.length === 0 ? (
          <Card>
            <p className="text-center text-gray-600 py-8">No verification requests found</p>
          </Card>
        ) : (
          filteredRequests.map((request) => (
            <Card key={request._id} hover>
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {request.user?.name}
                      </h3>
                      {getStatusBadge(request.status)}
                      <Badge variant="default">{request.userType}</Badge>
                    </div>
                    <div className="flex flex-col gap-1 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <FiMail size={14} />
                        {request.user?.email}
                      </div>
                      {request.user?.studentId && (
                        <div className="flex items-center gap-2">
                          <FiUser size={14} />
                          Student ID: {request.user.studentId}
                        </div>
                      )}
                      {request.user?.department && (
                        <div className="flex items-center gap-2">
                          Department: {request.user.department}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-right text-sm text-gray-600">
                    <p>Submitted:</p>
                    <p className="font-medium">
                      {new Date(request.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {/* Reason */}
                {request.reason && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm font-medium text-gray-700 mb-1">Reason:</p>
                    <p className="text-sm text-gray-600">{request.reason}</p>
                  </div>
                )}

                {/* Review Section */}
                {request.status === 'pending' ? (
                  <div className="flex gap-3 pt-2">
                    <Button
                      variant="primary"
                      size="sm"
                      icon={FiCheckCircle}
                      onClick={() => handleReview(request._id, 'approved', 'Verified successfully')}
                    >
                      Approve
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      icon={FiXCircle}
                      onClick={() =>
                        handleReview(
                          request._id,
                          'rejected',
                          'Unable to verify. Please provide more information.'
                        )
                      }
                    >
                      Reject
                    </Button>
                  </div>
                ) : (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-1">Review Notes:</p>
                        <p className="text-sm text-gray-600">
                          {request.reviewNotes || 'No notes provided'}
                        </p>
                      </div>
                      <div className="text-right text-sm text-gray-600">
                        <p>Reviewed:</p>
                        <p className="font-medium">
                          {new Date(request.reviewedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default VerificationManagement;