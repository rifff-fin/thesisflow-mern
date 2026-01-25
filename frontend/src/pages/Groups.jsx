import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import API from '../utils/api';
import { Card, Button, Badge, Alert, Input, Select } from '../components/ui';
import UserName from '../components/UserName';
import {
  FiUsers,
  FiPlus,
  FiUserPlus,
  FiUser,
  FiFileText,
  FiCalendar,
  FiAward,
  FiX,
  FiTrello,
  FiCheckCircle,
  FiXCircle,
} from 'react-icons/fi';

const Groups = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [myGroups, setMyGroups] = useState([]);
  const [allGroups, setAllGroups] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [pendingJoinRequests, setPendingJoinRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDefenceModal, setShowDefenceModal] = useState(false);
  const [selectedGroupForDefence, setSelectedGroupForDefence] = useState(null);
  const [approvingDefence, setApprovingDefence] = useState(false);
  const [defenceData, setDefenceData] = useState({
    scheduledDate: '',
    scheduledTime: '',
    venue: '',
  });
  const [formData, setFormData] = useState({
    name: '',
    topic: '',
    topicStatus: 'interested_field',
    description: '',
    semester: '',
    category: 'cse',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [myGroupsRes, allGroupsRes, requestsRes] = await Promise.all([
        API.get('/groups/my-groups'),
        API.get('/groups'),
        API.get('/requests/my-requests'),
      ]);
      const myGroupsData = myGroupsRes.data.data || [];
      const allGroupsData = allGroupsRes.data.data || [];
      
      setMyGroups(myGroupsData);
      setAllGroups(allGroupsData);
      
      const allRequests = requestsRes.data.data || [];
      setMyRequests(allRequests);
      
      // Filter pending join requests for my groups
      const myGroupIds = myGroupsData.map(g => g._id);
      setPendingJoinRequests(
        allRequests.filter(r => 
          r.type === 'group_join_request' && 
          r.status === 'pending' &&
          r.group && myGroupIds.includes(r.group._id)
        )
      );
      
      console.log('My Groups:', myGroupsData.length);
      console.log('All Groups:', allGroupsData.length);
      console.log('Forming Groups:', allGroupsData.filter(g => g.status === 'forming').length);
      
      setLoading(false);
    } catch (error) {
      console.error('Fetch error:', error);
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to fetch data',
      });
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    try {
      await API.post('/groups', formData);
      setMessage({ type: 'success', text: 'Group created successfully!' });
      setShowCreateModal(false);
      setFormData({
        name: '',
        topic: '',
        topicStatus: 'interested_field',
        description: '',
        semester: '',
        category: 'cse',
      });
      fetchData();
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
        message: 'I would like to join your thesis group',
      });
      setMessage({ type: 'success', text: 'Join request sent successfully!' });
      fetchData();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to send request',
      });
    }
  };

  const handleRespondToJoinRequest = async (requestId, status) => {
    try {
      await API.put(`/requests/group-join/${requestId}/respond`, {
        status,
        responseMessage: status === 'accepted' ? 'Welcome to the group!' : 'Request declined',
        assignedRole: 'member',
      });
      setMessage({
        type: 'success',
        text: `Request ${status} successfully!`,
      });
      fetchData();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to respond to request',
      });
    }
  };

  const handleSupervisorRequest = async (groupId) => {
    // Navigate to supervisor search to select a supervisor
    navigate(`/search?groupId=${groupId}`);
  };

  const handleScheduleDefence = (group) => {
    setSelectedGroupForDefence(group);
    setShowDefenceModal(true);
  };

  const handleDefenceSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/defence', {
        groupId: selectedGroupForDefence._id,
        scheduledDate: defenceData.scheduledDate,
        scheduledTime: defenceData.scheduledTime,
        venue: defenceData.venue,
        duration: 60,
        chairperson: user._id,
        supervisorId: selectedGroupForDefence.supervisor._id,
        internalExaminers: [],
      });
      setMessage({ type: 'success', text: 'Defence scheduled successfully!' });
      setShowDefenceModal(false);
      setDefenceData({ scheduledDate: '', scheduledTime: '', venue: '' });
      fetchData();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to schedule defence',
      });
    }
  };

  const handleApproveDefence = async (groupId) => {
    if (!window.confirm('Are you sure you want to approve this defence and mark the thesis as complete?')) return;

    // Prevent double-clicking
    if (approvingDefence) {
      setMessage({ type: 'warning', text: 'Already processing approval, please wait...' });
      return;
    }

    setApprovingDefence(true);
    setMessage({ type: 'info', text: 'Processing defence approval...' });

    try {
      // Get the defence panel for this group
      const defenceResponse = await API.get(`/defence/group/${groupId}`);
      const panel = defenceResponse.data.data;

      if (!panel) {
        setMessage({ type: 'error', text: 'Defence panel not found' });
        setApprovingDefence(false);
        return;
      }

      // Check if already completed
      if (panel.status === 'completed' && panel.certificateGenerated) {
        setMessage({ type: 'warning', text: 'Defence already approved and certificates generated' });
        setApprovingDefence(false);
        fetchData();
        return;
      }

      // Submit defence results
      await API.put(`/defence/${panel._id}/results`, {
        overallGrade: 'A',
        feedback: {
          supervisor: 'Excellent work. Thesis approved.',
        },
        recommendations: 'Recommended for degree completion',
        scores: {
          presentation: 18,
          content: 27,
          defense: 27,
          documentation: 18,
          total: 90,
        },
      });

      // Generate certificates only if not already generated
      if (!panel.certificateGenerated) {
        await API.post(`/defence/${panel._id}/certificates`);
      }

      setMessage({ 
        type: 'success', 
        text: 'Defence approved! Certificates generated successfully.' 
      });
      fetchData();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to approve defence',
      });
    } finally {
      setApprovingDefence(false);
    }
  };

  const categoryOptions = [
    { value: 'cse', label: 'Computer Science & Engineering' },
    { value: 'eee', label: 'Electrical & Electronic Engineering' },
    { value: 'mathematics', label: 'Mathematics' },
    { value: 'physics', label: 'Physics' },
    { value: 'economics', label: 'Economics' },
    { value: 'other', label: 'Other' },
  ];

  const topicStatusOptions = [
    { value: 'interested_field', label: 'Interested Field Only' },
    { value: 'exploring', label: 'Exploring Topics' },
    { value: 'finalized', label: 'Topic Finalized' },
  ];

  const getTopicStatusBadge = (status) => {
    const configs = {
      interested_field: { variant: 'warning', text: 'Interested Field' },
      exploring: { variant: 'primary', text: 'Exploring' },
      finalized: { variant: 'success', text: 'Finalized' },
    };
    return configs[status] || configs.interested_field;
  };

  const getStatusVariant = (status) => {
    const variants = {
      forming: 'warning',
      active: 'success',
      completed: 'success',
      inactive: 'danger',
    };
    return variants[status] || 'default';
  };

  const getGroupProgress = (group) => {
    const progress = [];
    if (group.proposalApproved) progress.push('Proposal Approved');
    if (group.midReportApproved) progress.push('Mid Report Done');
    if (group.finalReportApproved) progress.push('Final Report Done');
    if (group.defenceScheduled) progress.push('Defence Scheduled');
    if (group.status === 'completed' && group.grade) progress.push('Thesis Complete');
    
    if (progress.length === 0) {
      if (group.proposalSubmitted) return 'Proposal Under Review';
      if (group.midReportSubmitted) return 'Mid Report Under Review';
      if (group.finalReportSubmitted) return 'Final Report Under Review';
      if (group.supervisor) return 'Ready to Submit Proposal';
      return 'Finding Supervisor';
    }
    
    return progress.join(' • ');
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
          <h1 className="text-3xl font-bold text-gray-900">Thesis Groups</h1>
          <p className="text-gray-600 mt-1">Manage and discover thesis groups</p>
        </div>
        {user?.role === 'student' && (
          <Button onClick={() => setShowCreateModal(true)} icon={FiPlus}>
            Create Group
          </Button>
        )}
      </div>

      {message.text && (
        <Alert type={message.type} onClose={() => setMessage({ type: '', text: '' })}>
          {message.text}
        </Alert>
      )}

      {/* Pending Join Requests */}
      {pendingJoinRequests.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <FiUsers className="text-orange-600" />
            Pending Join Requests ({pendingJoinRequests.length})
          </h2>

          <div className="grid gap-4">
            {pendingJoinRequests.map((request) => (
              <Card key={request._id} hover>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white font-semibold">
                        {request.sender?.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-gray-900">
                          <UserName name={request.sender?.name} userId={request.sender?._id} />
                        </h3>
                        <p className="text-sm text-gray-600">
                          wants to join <span className="font-medium">{request.group?.name}</span>
                        </p>
                      </div>
                    </div>
                    {request.message && (
                      <p className="text-sm text-gray-600 mt-2 pl-12">{request.message}</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleRespondToJoinRequest(request._id, 'accepted')}
                      icon={FiCheckCircle}
                    >
                      Accept
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleRespondToJoinRequest(request._id, 'rejected')}
                      icon={FiXCircle}
                    >
                      Decline
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* My Groups */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
          <FiUsers className="text-blue-600" />
          My Groups ({myGroups.length})
        </h2>

        {myGroups.length === 0 ? (
          <Card>
            <div className="text-center py-8">
              <FiUsers className="mx-auto text-gray-400 mb-4" size={48} />
              <p className="text-gray-600 mb-4">You are not part of any group yet</p>
              {user?.role === 'student' && (
                <Button onClick={() => setShowCreateModal(true)} icon={FiPlus}>
                  Create Your First Group
                </Button>
              )}
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {myGroups.map((group) => (
              <Card key={group._id} hover>
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {group.name}
                      </h3>
                      <p className="text-sm text-gray-600 mb-2">{group.topic}</p>
                      <Badge variant={getTopicStatusBadge(group.topicStatus).variant}>
                        {getTopicStatusBadge(group.topicStatus).text}
                      </Badge>
                    </div>
                    <Badge variant={getStatusVariant(group.status)}>{group.status}</Badge>
                  </div>

                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-2 text-gray-600">
                        <FiUsers size={16} />
                        <span>{group.members?.length || 0} Members</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <FiFileText size={16} />
                        <span>{group.category}</span>
                      </div>
                    </div>

                    {/* Group Members */}
                    <div>
                      <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Members</p>
                      <div className="flex flex-wrap gap-2">
                        {group.members?.map((member) => (
                          <Badge key={member.user._id} variant="secondary">
                            <UserName name={member.user.name} userId={member.user._id} className="text-xs" />
                            {member.role !== 'member' && ` (${member.role})`}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {group.supervisor && (
                      <div className="p-3 bg-blue-50 rounded-lg">
                        <p className="text-sm text-gray-600 mb-1">Supervisor</p>
                        <p className="font-medium text-gray-900">
                          <UserName name={group.supervisor.name} userId={group.supervisor._id} />
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Progress Status */}
                  <div className="mt-4 p-3 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-200">
                    <p className="text-xs font-semibold text-gray-700 mb-1">Progress</p>
                    <p className="text-sm font-medium text-gray-900">{getGroupProgress(group)}</p>
                  </div>

                  {/* Defence Details if Scheduled */}
                  {group.defenceScheduled && group.defenceDate && (
                    <div className="mt-3 p-3 bg-purple-50 rounded-lg border border-purple-200">
                      <p className="text-xs font-semibold text-purple-900 mb-1">Defence Scheduled</p>
                      <p className="text-sm text-purple-800">
                        {new Date(group.defenceDate).toLocaleString()}
                      </p>
                      {group.defenceFeedback && (
                        <p className="text-xs text-purple-700 mt-1">
                          Feedback: {group.defenceFeedback}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Certificate if Available */}
                  {group.status === 'completed' && group.grade && (
                    <div className="mt-3 p-3 bg-yellow-50 rounded-lg border-2 border-yellow-300">
                      <div className="flex items-center gap-2">
                        <FiAward className="text-yellow-600" size={20} />
                        <div className="flex-1">
                          <p className="text-xs font-semibold text-yellow-900 mb-1">Thesis Complete!</p>
                          <p className="text-sm text-yellow-800">Grade: {group.grade}</p>
                        </div>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => navigate('/certificates')}
                          icon={FiAward}
                        >
                          View Certificate
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2 pt-2">
                    {/* Supervisor Actions */}
                    {user?.role === 'supervisor' && group.supervisor?._id === user._id && (
                      <>
                        {group.finalReportApproved && !group.defenceScheduled && (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => handleScheduleDefence(group)}
                            icon={FiCalendar}
                            className="w-full"
                          >
                            Schedule Defence
                          </Button>
                        )}
                        {group.defenceScheduled && !group.grade && (
                          <Button
                            variant="success"
                            size="sm"
                            onClick={() => handleApproveDefence(group._id)}
                            icon={FiCheckCircle}
                            className="w-full"
                            disabled={approvingDefence}
                          >
                            {approvingDefence ? 'Processing...' : 'Approve Defence & Generate Certificate'}
                          </Button>
                        )}
                      </>
                    )}

                    {/* Student Actions */}
                    {!group.supervisor && user?.role === 'student' && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleSupervisorRequest(group._id)}
                        icon={FiUserPlus}
                        className="w-full"
                      >
                        Find Supervisor
                      </Button>
                    )}

                    {/* Common Actions */}
                    <div className="grid grid-cols-3 gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/documents/${group._id}`)}
                        icon={FiFileText}
                      >
                        Documents
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/meetings/${group._id}`)}
                        icon={FiCalendar}
                      >
                        Meetings
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/taskboard/${group._id}`)}
                        icon={FiTrello}
                      >
                        Tasks
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Available Groups */}
      {user?.role === 'student' && (
        <div className="space-y-4">
          {(() => {
            // Filter out groups where user is already a member
            const availableGroups = allGroups.filter(
              (g) => g.status === 'forming' && !myGroups.find((mg) => mg._id === g._id)
            );
            
            // Check if user has pending request for a group
            const hasPendingRequest = (groupId) => {
              return myRequests.some(
                r => r.type === 'group_join_request' && 
                     r.status === 'pending' && 
                     r.group?._id === groupId
              );
            };
            
            return (
              <>
                <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                  <FiUserPlus className="text-green-600" />
                  Available Groups ({availableGroups.length})
                </h2>

                {availableGroups.length === 0 ? (
                  <Card>
                    <div className="text-center py-8">
                      <FiUsers className="mx-auto text-gray-400 mb-4" size={48} />
                      <p className="text-gray-600 mb-2">No available groups at the moment</p>
                      <p className="text-sm text-gray-500">
                        {allGroups.length === 0 
                          ? 'Be the first to create a group!' 
                          : 'All groups are either full or you are already a member'}
                      </p>
                    </div>
                  </Card>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {availableGroups.map((group) => {
                      const hasRequest = hasPendingRequest(group._id);
                      
                      return (
                        <Card key={group._id} hover>
                          <div className="space-y-4">
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900 mb-1">{group.name}</h3>
                              <p className="text-sm text-gray-600 mb-2">{group.topic}</p>
                              <div className="flex items-center gap-2">
                                <Badge variant={getTopicStatusBadge(group.topicStatus).variant}>
                                  {getTopicStatusBadge(group.topicStatus).text}
                                </Badge>
                                {hasRequest && (
                                  <Badge variant="warning">Request Pending</Badge>
                                )}
                              </div>
                            </div>

                            {group.description && (
                              <p className="text-sm text-gray-600 line-clamp-2">{group.description}</p>
                            )}

                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div className="flex items-center gap-2 text-gray-600">
                                <FiUsers size={16} />
                                <span>{group.members?.length || 0} Members</span>
                              </div>
                              <div className="flex items-center gap-2 text-gray-600">
                                <FiFileText size={16} />
                                <span className="capitalize">{group.category}</span>
                              </div>
                            </div>

                            <Button
                              variant={hasRequest ? "outline" : "primary"}
                              size="sm"
                              onClick={() => handleJoinRequest(group._id)}
                              icon={FiUserPlus}
                              className="w-full"
                              disabled={hasRequest}
                            >
                              {hasRequest ? 'Request Sent' : 'Request to Join'}
                            </Button>
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </>
            );
          })()}
        </div>
      )}

      {/* Defence Scheduling Modal */}
      {showDefenceModal && selectedGroupForDefence && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-2xl w-full">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Schedule Defence Presentation</h2>
              <button
                onClick={() => {
                  setShowDefenceModal(false);
                  setSelectedGroupForDefence(null);
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <FiX size={24} />
              </button>
            </div>

            <div className="mb-4 p-4 bg-blue-50 rounded-lg">
              <p className="font-semibold text-gray-900">{selectedGroupForDefence.name}</p>
              <p className="text-sm text-gray-600">{selectedGroupForDefence.topic}</p>
            </div>

            <form onSubmit={handleDefenceSubmit} className="space-y-4">
              <Input
                label="Defence Date"
                type="date"
                value={defenceData.scheduledDate}
                onChange={(e) => setDefenceData({ ...defenceData, scheduledDate: e.target.value })}
                required
              />

              <Input
                label="Defence Time"
                type="time"
                value={defenceData.scheduledTime}
                onChange={(e) => setDefenceData({ ...defenceData, scheduledTime: e.target.value })}
                required
              />

              <Input
                label="Venue"
                type="text"
                placeholder="e.g., Room 401, Building A"
                value={defenceData.venue}
                onChange={(e) => setDefenceData({ ...defenceData, venue: e.target.value })}
                required
              />

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <p className="text-sm text-yellow-800">
                  <strong>Note:</strong> Once the defence is scheduled, students will be notified. 
                  After the defence presentation, you can approve and generate certificates.
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="submit" variant="primary" icon={FiCalendar} className="flex-1">
                  Schedule Defence
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowDefenceModal(false);
                    setSelectedGroupForDefence(null);
                  }}
                  icon={FiX}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Create Group Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Create Thesis Group</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <FiX size={24} />
              </button>
            </div>

            <form onSubmit={handleCreateGroup} className="space-y-4">
              <Input
                label="Group Name"
                type="text"
                id="name"
                name="name"
                placeholder="Enter group name"
                value={formData.name}
                onChange={handleChange}
                required
              />

              <Input
                label="Thesis Topic or Field of Interest"
                type="text"
                id="topic"
                name="topic"
                placeholder="e.g., Machine Learning, Data Science, AI in Healthcare"
                value={formData.topic}
                onChange={handleChange}
                required
              />

              <Select
                label="Topic Status"
                id="topicStatus"
                name="topicStatus"
                value={formData.topicStatus}
                onChange={handleChange}
                options={topicStatusOptions}
                required
              />

              <Input
                label="Description"
                type="textarea"
                id="description"
                name="description"
                placeholder="Describe your thesis project"
                value={formData.description}
                onChange={handleChange}
                rows={4}
              />

              <Input
                label="Semester"
                type="text"
                id="semester"
                name="semester"
                placeholder="e.g., Spring 2024"
                value={formData.semester}
                onChange={handleChange}
                required
              />

              <Select
                label="Category"
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                options={categoryOptions}
                required
              />

              <div className="flex gap-3 pt-4">
                <Button type="submit" variant="primary" icon={FiPlus} className="flex-1">
                  Create Group
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCreateModal(false)}
                  icon={FiX}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
};

export default Groups;