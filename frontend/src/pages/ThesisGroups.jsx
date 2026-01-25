import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import API from '../utils/api';
import { Card, Button, Badge, Alert } from '../components/ui';
import {
  FiUsers,
  FiUserPlus,
  FiCalendar,
  FiAward,
  FiCheckCircle,
  FiClock,
  FiBook,
  FiUser,
  FiSearch,
  FiFilter,
  FiRefreshCw,
} from 'react-icons/fi';

const ThesisGroups = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [myGroups, setMyGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [generatingCertificates, setGeneratingCertificates] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [formData, setFormData] = useState({
    name: '',
    topic: '',
    description: '',
    semester: '',
    category: 'cse',
  });

  useEffect(() => {
    fetchGroups();
    if (user?.role !== 'coordinator') {
      fetchMyGroups();
    }
  }, [user]);

  const fetchGroups = async () => {
    try {
      const params = {};
      if (searchQuery) params.search = searchQuery;
      if (statusFilter) params.status = statusFilter;

      const response = await API.get('/groups', { params });
      setGroups(response.data.data || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching groups:', error);
      setLoading(false);
    }
  };

  const fetchMyGroups = async () => {
    try {
      const response = await API.get('/groups/my-groups');
      setMyGroups(response.data.data || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching my groups:', error);
      setLoading(false);
    }
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    try {
      await API.post('/groups', formData);
      setShowCreateModal(false);
      setMessage({ type: 'success', text: 'Group created successfully!' });
      fetchMyGroups();
      setFormData({ name: '', topic: '', description: '', semester: '', category: 'cse' });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to create group',
      });
    }
  };

  const handleJoinRequest = async (groupId) => {
    try {
      await API.post('/requests/group-join', {
        groupId,
        message: 'I would like to join your group',
      });
      setMessage({ type: 'success', text: 'Join request sent successfully!' });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to send join request',
      });
    }
  };

  const handleGenerateCertificates = async (groupId, panelId) => {
    setGeneratingCertificates(prev => ({ ...prev, [groupId]: true }));
    try {
      const response = await API.post(`/defence/${panelId}/certificates`);
      setMessage({
        type: 'success',
        text: response.data.message || 'Certificates generated successfully!',
      });
      fetchGroups();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to generate certificates',
      });
    } finally {
      setGeneratingCertificates(prev => ({ ...prev, [groupId]: false }));
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      forming: 'warning',
      active: 'primary',
      completed: 'success',
      inactive: 'default',
    };
    return variants[status] || 'default';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <p className="text-gray-600">Loading groups...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {user?.role === 'coordinator' ? 'Thesis Groups' : 'My Thesis Groups'}
          </h1>
          <p className="text-gray-600 mt-1">
            {user?.role === 'coordinator'
              ? 'Manage and discover thesis groups'
              : 'Manage your thesis groups and collaborations'}
          </p>
        </div>
        <div className="flex gap-2">
          {user?.role === 'student' && (
            <Button onClick={() => setShowCreateModal(true)} icon={FiUserPlus} variant="primary">
              Create Group
            </Button>
          )}
          <Button onClick={fetchGroups} icon={FiRefreshCw} variant="outline">
            Refresh
          </Button>
        </div>
      </div>

      {message.text && (
        <Alert type={message.type} onClose={() => setMessage({ type: '', text: '' })}>
          {message.text}
        </Alert>
      )}

      {/* Filters for Coordinator */}
      {user?.role === 'coordinator' && (
        <Card>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search Groups
              </label>
              <div className="relative">
                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name or topic..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Filter by Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Statuses</option>
                <option value="forming">Forming</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div className="flex items-end">
              <Button onClick={fetchGroups} icon={FiFilter} variant="primary" className="w-full">
                Apply Filters
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* My Groups (for students and supervisors) */}
      {user?.role !== 'coordinator' && myGroups.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-gray-900">My Groups</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {myGroups.map((group) => (
              <Card key={group._id} hover className="cursor-pointer" onClick={() => navigate(`/groups/${group._id}`)}>
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-900 mb-2">{group.name}</h3>
                      <p className="text-sm text-gray-600 line-clamp-2">{group.topic}</p>
                    </div>
                    <Badge variant={getStatusBadge(group.status)}>{group.status}</Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FiUsers size={16} />
                      <span>{group.members?.length || 0} members</span>
                    </div>
                    {group.supervisor && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <FiUser size={16} />
                        <span>{group.supervisor.name}</span>
                      </div>
                    )}
                  </div>

                  {group.defenceScheduled && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                      <p className="text-xs font-semibold text-green-900 flex items-center gap-1">
                        <FiCalendar size={14} />
                        Defence Scheduled
                      </p>
                      {group.defenceDate && (
                        <p className="text-xs text-green-700 mt-1">
                          {new Date(group.defenceDate).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* All Groups */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-gray-900">
          {user?.role === 'coordinator' ? 'All Groups' : 'Discover Groups'}
        </h2>
        {groups.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <FiUsers className="mx-auto text-gray-400 mb-4" size={64} />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No groups found</h3>
              <p className="text-gray-600">
                {user?.role === 'student'
                  ? 'Create a new group to get started with your thesis'
                  : 'No groups available at the moment'}
              </p>
            </div>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {groups.map((group) => (
              <Card key={group._id} hover className="cursor-pointer">
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1" onClick={() => navigate(`/groups/${group._id}`)}>
                      <h3 className="text-lg font-bold text-gray-900 mb-2">{group.name}</h3>
                      <p className="text-sm text-gray-600 line-clamp-2">{group.topic}</p>
                    </div>
                    <Badge variant={getStatusBadge(group.status)}>{group.status}</Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FiUsers size={16} />
                      <span>{group.members?.length || 0} members</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FiBook size={16} />
                      <span>{group.category || 'N/A'}</span>
                    </div>
                  </div>

                  {group.supervisor && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FiUser size={16} />
                      <span>Supervisor: {group.supervisor.name}</span>
                    </div>
                  )}

                  {/* Coordinator Actions */}
                  {user?.role === 'coordinator' && group.status === 'completed' && (
                    <div className="border-t border-gray-200 pt-4 mt-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <FiCheckCircle className="text-green-600" size={16} />
                          <span className="text-sm font-medium text-gray-900">
                            Defence Completed
                          </span>
                        </div>
                        {group.grade && (
                          <Badge variant="success">Grade: {group.grade}</Badge>
                        )}
                      </div>
                      
                      {group.defencePanel && (
                        <Button
                          variant="primary"
                          size="sm"
                          icon={FiAward}
                          onClick={() => handleGenerateCertificates(group._id, group.defencePanel._id || group.defencePanel)}
                          disabled={generatingCertificates[group._id]}
                          className="w-full"
                        >
                          {generatingCertificates[group._id]
                            ? 'Generating...'
                            : 'Generate Certificates'}
                        </Button>
                      )}
                    </div>
                  )}

                  {/* Student Actions */}
                  {user?.role === 'student' && !myGroups.find(g => g._id === group._id) && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleJoinRequest(group._id)}
                      className="w-full"
                    >
                      Request to Join
                    </Button>
                  )}

                  {group.defenceScheduled && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <p className="text-xs font-semibold text-blue-900 flex items-center gap-1">
                        <FiCalendar size={14} />
                        Defence Scheduled
                      </p>
                      {group.defenceDate && (
                        <p className="text-xs text-blue-700 mt-1">
                          {new Date(group.defenceDate).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Create Group Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">Create New Group</h2>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreateGroup} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Group Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., AI Research Group"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Thesis Topic *
                  </label>
                  <input
                    type="text"
                    value={formData.topic}
                    onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., Machine Learning in Healthcare"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Describe your thesis project..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Semester *
                    </label>
                    <input
                      type="text"
                      value={formData.semester}
                      onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., Fall 2026"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category *
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="cse">Computer Science</option>
                      <option value="eee">Electrical Engineering</option>
                      <option value="mathematics">Mathematics</option>
                      <option value="physics">Physics</option>
                      <option value="economics">Economics</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button type="submit" variant="primary" className="flex-1">
                    Create Group
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowCreateModal(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default ThesisGroups;