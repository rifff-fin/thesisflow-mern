import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import { Card, Button, Badge, Alert, Input, Select } from '../components/ui';
import {
  FiCalendar,
  FiPlus,
  FiClock,
  FiMapPin,
  FiVideo,
  FiUsers,
  FiUser,
  FiCheckCircle,
  FiXCircle,
  FiEdit2,
  FiTrash2,
  FiFileText,
  FiX,
  FiRefreshCw,
} from 'react-icons/fi';

const Meetings = () => {
  const { groupId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [meetings, setMeetings] = useState([]);
  const [groups, setGroups] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [viewingMeeting, setViewingMeeting] = useState(null);
  const [meetingData, setMeetingData] = useState({
    title: '',
    description: '',
    type: 'group',
    participantId: '',
    groupId: groupId || '',
    scheduledDate: '',
    duration: 60,
    location: '',
    meetingLink: '',
    agenda: '',
    isRequest: false,
    requestMessage: '',
  });
  const [respondingRequest, setRespondingRequest] = useState(null);
  const [showRespondModal, setShowRespondModal] = useState(false);
  const [responseData, setResponseData] = useState({
    action: 'accept',
    responseMessage: '',
    scheduledDate: '',
    duration: 60,
    location: '',
    meetingLink: '',
  });

  useEffect(() => {
    fetchMeetings();
    if (user?.role === 'student' || user?.role === 'supervisor') {
      fetchGroups();
      fetchUsers();
    }
  }, [groupId]);

  const fetchMeetings = async () => {
    setLoading(true);
    try {
      const endpoint = groupId ? `/meetings/group/${groupId}` : '/meetings/my-meetings';
      const response = await API.get(endpoint);
      setMeetings(response.data.data || []);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to fetch meetings',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchGroups = async () => {
    try {
      const response = await API.get('/groups/my-groups');
      setGroups(response.data.data || []);
    } catch (error) {
      console.error('Error fetching groups:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await API.get('/profile/search');
      setUsers(response.data.data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleCreateMeeting = async (e) => {
    e.preventDefault();
    try {
      await API.post('/meetings', meetingData);
      setMessage({ type: 'success', text: 'Meeting scheduled successfully!' });
      setShowCreateModal(false);
      resetForm();
      fetchMeetings();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to schedule meeting',
      });
    }
  };

  const handleCancelMeeting = async (meetingId) => {
    if (!window.confirm('Are you sure you want to cancel this meeting?')) return;

    try {
      await API.put(`/meetings/${meetingId}/cancel`);
      setMessage({ type: 'success', text: 'Meeting cancelled successfully!' });
      fetchMeetings();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to cancel meeting',
      });
    }
  };

  const handleMarkComplete = async (meetingId, attendeeIds) => {
    try {
      await API.put(`/meetings/${meetingId}/attendance`, { attendeeIds });
      setMessage({ type: 'success', text: 'Meeting marked as complete!' });
      fetchMeetings();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to mark meeting complete',
      });
    }
  };

  const resetForm = () => {
    setMeetingData({
      title: '',
      description: '',
      type: 'group',
      participantId: '',
      groupId: groupId || '',
      scheduledDate: '',
      duration: 60,
      location: '',
      meetingLink: '',
      agenda: '',
      isRequest: false,
      requestMessage: '',
    });
  };

  const handleRespondToRequest = async (e) => {
    e.preventDefault();
    try {
      await API.put(`/meetings/${respondingRequest._id}/respond`, responseData);
      setMessage({ 
        type: 'success', 
        text: `Meeting request ${responseData.action === 'accept' ? 'accepted' : 'rejected'} successfully!` 
      });
      setShowRespondModal(false);
      setRespondingRequest(null);
      setResponseData({
        action: 'accept',
        responseMessage: '',
        scheduledDate: '',
        duration: 60,
        location: '',
        meetingLink: '',
      });
      fetchMeetings();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to respond to request',
      });
    }
  };

  const openRespondModal = (meeting) => {
    setRespondingRequest(meeting);
    setResponseData({
      action: 'accept',
      responseMessage: '',
      scheduledDate: meeting.scheduledDate || '',
      duration: meeting.duration || 60,
      location: meeting.location || '',
      meetingLink: meeting.meetingLink || '',
    });
    setShowRespondModal(true);
  };

  const getStatusBadge = (status) => {
    const configs = {
      pending: { variant: 'warning', text: 'Pending Approval', icon: FiClock },
      scheduled: { variant: 'primary', text: 'Scheduled', icon: FiClock },
      completed: { variant: 'success', text: 'Completed', icon: FiCheckCircle },
      cancelled: { variant: 'danger', text: 'Cancelled', icon: FiXCircle },
      rejected: { variant: 'danger', text: 'Rejected', icon: FiXCircle },
    };
    const config = configs[status] || configs.scheduled;
    return (
      <Badge variant={config.variant} icon={config.icon}>
        {config.text}
      </Badge>
    );
  };

  const pendingRequests = meetings.filter((m) => m.status === 'pending' && m.isRequest);
  const upcomingMeetings = meetings.filter((m) => m.status === 'scheduled');
  const pastMeetings = meetings.filter((m) => ['completed', 'cancelled', 'rejected'].includes(m.status));

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <p className="text-gray-600">Loading meetings...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Meetings</h1>
          <p className="text-gray-600 mt-1">Schedule and manage meetings</p>
        </div>
        <div className="flex gap-3">
          <Button onClick={fetchMeetings} icon={FiRefreshCw} variant="outline">
            Refresh
          </Button>
          <Button onClick={() => setShowCreateModal(true)} icon={FiPlus}>
            Schedule Meeting
          </Button>
        </div>
      </div>

      {message.text && (
        <Alert type={message.type} onClose={() => setMessage({ type: '', text: '' })}>
          {message.text}
        </Alert>
      )}

      {/* Pending Meeting Requests */}
      {pendingRequests.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <FiClock className="text-orange-600" />
            Meeting Requests ({pendingRequests.length})
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            {pendingRequests.map((meeting) => {
              const isRequester = meeting.organizer?._id === user._id;
              const isRequestedParty = !isRequester && meeting.participants?.some(p => p._id === user._id);
              
              return (
                <Card key={meeting._id} className="bg-orange-50 border-2 border-orange-200">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">{meeting.title}</h3>
                        <p className="text-sm text-gray-600 mb-2">{meeting.description}</p>
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="primary" icon={FiUsers}>
                            Group Meeting Request
                          </Badge>
                          {getStatusBadge(meeting.status)}
                        </div>
                      </div>
                    </div>

                    {meeting.requestMessage && (
                      <div className="bg-white rounded-lg p-3 border border-orange-200">
                        <p className="text-sm font-medium text-gray-700 mb-1">Request Message</p>
                        <p className="text-sm text-gray-600">{meeting.requestMessage}</p>
                      </div>
                    )}

                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-gray-700">
                        <FiUser className="text-gray-600" size={16} />
                        <span>
                          Requested by: <span className="font-medium">{meeting.organizer?.name}</span>
                        </span>
                      </div>

                      {meeting.scheduledDate && (
                        <div className="flex items-center gap-2 text-gray-700">
                          <FiClock className="text-blue-600" size={16} />
                          <span className="font-medium">
                            {new Date(meeting.scheduledDate).toLocaleString()}
                          </span>
                        </div>
                      )}

                      {meeting.type === 'group' && meeting.group && (
                        <div className="flex items-center gap-2 text-gray-700">
                          <FiUsers className="text-gray-600" size={16} />
                          <span>Group: <span className="font-medium">{meeting.group.name}</span></span>
                        </div>
                      )}
                    </div>

                    {isRequestedParty && (
                      <div className="flex gap-2 pt-2 border-t border-orange-200">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => openRespondModal(meeting)}
                          icon={FiCheckCircle}
                          className="flex-1"
                        >
                          Respond
                        </Button>
                      </div>
                    )}

                    {isRequester && (
                      <div className="bg-white rounded-lg p-3 border border-orange-200">
                        <p className="text-xs text-gray-600">
                          Waiting for response from {meeting.type === 'group' ? 'supervisor' : meeting.participant?.name}
                        </p>
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Upcoming Meetings */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
          <FiCalendar className="text-blue-600" />
          Upcoming Meetings ({upcomingMeetings.length})
        </h2>

        {upcomingMeetings.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <FiCalendar className="mx-auto text-gray-400 mb-4" size={64} />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No upcoming meetings</h3>
              <p className="text-gray-600 mb-6">Schedule your first meeting to get started</p>
              <Button onClick={() => setShowCreateModal(true)} icon={FiPlus}>
                Schedule Meeting
              </Button>
            </div>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {upcomingMeetings.map((meeting) => (
              <Card key={meeting._id} hover>
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">{meeting.title}</h3>
                      <p className="text-sm text-gray-600 mb-2">{meeting.description}</p>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="primary" icon={FiUsers}>
                          Group Meeting
                        </Badge>
                        {getStatusBadge(meeting.status)}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-gray-700">
                      <FiClock className="text-blue-600" size={16} />
                      <span className="font-medium">
                        {new Date(meeting.scheduledDate).toLocaleString()}
                      </span>
                      <span className="text-gray-500">({meeting.duration} min)</span>
                    </div>

                    {meeting.location && (
                      <div className="flex items-center gap-2 text-gray-700">
                        <FiMapPin className="text-green-600" size={16} />
                        <span>{meeting.location}</span>
                      </div>
                    )}

                    {meeting.meetingLink && (
                      <div className="flex items-center gap-2">
                        <FiVideo className="text-purple-600" size={16} />
                        <a
                          href={meeting.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          Join Meeting
                        </a>
                      </div>
                    )}

                    <div className="flex items-center gap-2 text-gray-700">
                      <FiUser className="text-gray-600" size={16} />
                      <span>
                        Organizer: <span className="font-medium">{meeting.organizer?.name}</span>
                      </span>
                    </div>

                    {meeting.group && (
                      <div className="flex items-center gap-2 text-gray-700">
                        <FiUsers className="text-gray-600" size={16} />
                        <span>
                          Group: <span className="font-medium">{meeting.group.name}</span>
                        </span>
                      </div>
                    )}
                  </div>

                  {meeting.agenda && (
                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="flex items-start gap-2">
                        <FiFileText className="text-gray-600 mt-1" size={16} />
                        <div>
                          <p className="text-sm font-medium text-gray-700">Agenda</p>
                          <p className="text-sm text-gray-600 mt-1">{meeting.agenda}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2 pt-2 border-t border-gray-200">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setViewingMeeting(meeting);
                        setShowDetailsModal(true);
                      }}
                      icon={FiFileText}
                      className="flex-1"
                    >
                      View Details
                    </Button>
                    {meeting.organizer?._id === user._id && (
                      <>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => {
                            const attendeeIds = meeting.participants?.map((p) => p._id) || [];
                            handleMarkComplete(meeting._id, attendeeIds);
                          }}
                          icon={FiCheckCircle}
                        >
                          Complete
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleCancelMeeting(meeting._id)}
                          icon={FiXCircle}
                        >
                          Cancel
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Past Meetings */}
      {pastMeetings.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900">
            Past Meetings ({pastMeetings.length})
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            {pastMeetings.map((meeting) => (
              <Card key={meeting._id} className="opacity-75">
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{meeting.title}</h3>
                      <div className="flex items-center gap-2 mt-2">
                        {getStatusBadge(meeting.status)}
                      </div>
                    </div>
                  </div>

                  <div className="text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <FiClock size={16} />
                      <span>{new Date(meeting.scheduledDate).toLocaleString()}</span>
                    </div>
                  </div>

                  {meeting.notes && (
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-sm font-medium text-gray-700 mb-1">Notes</p>
                      <p className="text-sm text-gray-600">{meeting.notes}</p>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Meeting Details Modal */}
      {showDetailsModal && viewingMeeting && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Meeting Details</h2>
              <button
                onClick={() => {
                  setShowDetailsModal(false);
                  setViewingMeeting(null);
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <FiX size={24} />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{viewingMeeting.title}</h3>
                {viewingMeeting.description && (
                  <p className="text-gray-600">{viewingMeeting.description}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Date & Time</p>
                  <p className="font-medium text-gray-900">
                    {new Date(viewingMeeting.scheduledDate).toLocaleString()}
                  </p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Duration</p>
                  <p className="font-medium text-gray-900">{viewingMeeting.duration} minutes</p>
                </div>
              </div>

              {viewingMeeting.location && (
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1 flex items-center gap-2">
                    <FiMapPin size={16} />
                    Location
                  </p>
                  <p className="font-medium text-gray-900">{viewingMeeting.location}</p>
                </div>
              )}

              {viewingMeeting.meetingLink && (
                <div className="p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                  <p className="text-sm text-gray-700 mb-2 flex items-center gap-2">
                    <FiVideo size={16} className="text-blue-600" />
                    Online Meeting
                  </p>
                  <a
                    href={viewingMeeting.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline font-medium break-all"
                  >
                    {viewingMeeting.meetingLink}
                  </a>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => window.open(viewingMeeting.meetingLink, '_blank')}
                    icon={FiVideo}
                    className="w-full mt-3"
                  >
                    Join Meeting Now
                  </Button>
                </div>
              )}

              {viewingMeeting.agenda && (
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-2 flex items-center gap-2">
                    <FiFileText size={16} />
                    Agenda
                  </p>
                  <p className="text-gray-900 whitespace-pre-wrap">{viewingMeeting.agenda}</p>
                </div>
              )}

              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-2 flex items-center gap-2">
                  <FiUser size={16} />
                  Organizer
                </p>
                <p className="font-medium text-gray-900">{viewingMeeting.organizer?.name}</p>
              </div>

              {viewingMeeting.type === 'group' && viewingMeeting.group && (
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-2 flex items-center gap-2">
                    <FiUsers size={16} />
                    Group
                  </p>
                  <p className="font-medium text-gray-900">{viewingMeeting.group.name}</p>
                </div>
              )}

              {viewingMeeting.notes && (
                <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                  <p className="text-sm text-gray-700 mb-2 font-medium">Notes</p>
                  <p className="text-gray-800 whitespace-pre-wrap">{viewingMeeting.notes}</p>
                </div>
              )}

              <div className="flex gap-3 pt-4 border-t border-gray-200">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowDetailsModal(false);
                    setViewingMeeting(null);
                  }}
                  icon={FiX}
                  className="flex-1"
                >
                  Close
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Create Meeting Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Schedule Meeting</h2>
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  resetForm();
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <FiX size={24} />
              </button>
            </div>

            <form onSubmit={handleCreateMeeting} className="space-y-4">
              <Input
                label="Meeting Title"
                type="text"
                placeholder="Enter meeting title"
                value={meetingData.title}
                onChange={(e) => setMeetingData({ ...meetingData, title: e.target.value })}
                required
              />

              <Input
                label="Description"
                type="textarea"
                placeholder="Brief description of the meeting"
                value={meetingData.description}
                onChange={(e) => setMeetingData({ ...meetingData, description: e.target.value })}
                rows={3}
              />

              <Select
                label="Select Group"
                value={meetingData.groupId}
                onChange={(e) => setMeetingData({ ...meetingData, groupId: e.target.value })}
                options={[
                  { value: '', label: 'Select group for meeting' },
                  ...groups.map((g) => ({ value: g._id, label: `${g.name} - ${g.topic}` })),
                ]}
                required
              />

              {user?.role === 'student' && (
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={meetingData.isRequest}
                      onChange={(e) => setMeetingData({ ...meetingData, isRequest: e.target.checked })}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-gray-900">
                      Send as meeting request (supervisor will schedule)
                    </span>
                  </label>
                  <p className="text-xs text-gray-600 mt-1 ml-6">
                    The supervisor can accept and set the final date and time
                  </p>
                </div>
              )}

              {meetingData.isRequest ? (
                <>
                  <Input
                    label="Preferred Date & Time (Optional)"
                    type="datetime-local"
                    value={meetingData.scheduledDate}
                    onChange={(e) => setMeetingData({ ...meetingData, scheduledDate: e.target.value })}
                  />
                  <Input
                    label="Request Message"
                    type="textarea"
                    placeholder="Explain why you'd like to meet..."
                    value={meetingData.requestMessage}
                    onChange={(e) => setMeetingData({ ...meetingData, requestMessage: e.target.value })}
                    rows={3}
                    required
                  />
                </>
              ) : (
                <Input
                  label="Scheduled Date & Time"
                  type="datetime-local"
                  value={meetingData.scheduledDate}
                  onChange={(e) => setMeetingData({ ...meetingData, scheduledDate: e.target.value })}
                  required
                />
              )}

              <Input
                label="Duration (minutes)"
                type="number"
                min="15"
                step="15"
                value={meetingData.duration}
                onChange={(e) =>
                  setMeetingData({ ...meetingData, duration: parseInt(e.target.value) })
                }
                required
              />

              <Input
                label="Location (Optional)"
                type="text"
                placeholder="e.g., Room 101, Building A"
                value={meetingData.location}
                onChange={(e) => setMeetingData({ ...meetingData, location: e.target.value })}
              />

              <Input
                label="Meeting Link (Optional)"
                type="url"
                placeholder="https://meet.google.com/xxx or https://zoom.us/j/xxx"
                value={meetingData.meetingLink}
                onChange={(e) => setMeetingData({ ...meetingData, meetingLink: e.target.value })}
              />

              <Input
                label="Agenda (Optional)"
                type="textarea"
                placeholder="What will be discussed in this meeting?"
                value={meetingData.agenda}
                onChange={(e) => setMeetingData({ ...meetingData, agenda: e.target.value })}
                rows={3}
              />

              <div className="flex gap-3 pt-4">
                <Button type="submit" variant="primary" icon={FiPlus} className="flex-1">
                  {meetingData.isRequest ? 'Send Request' : 'Schedule Meeting'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowCreateModal(false);
                    resetForm();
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

      {/* Respond to Meeting Request Modal */}
      {showRespondModal && respondingRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Respond to Meeting Request</h2>
              <button
                onClick={() => {
                  setShowRespondModal(false);
                  setRespondingRequest(null);
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <FiX size={24} />
              </button>
            </div>

            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold text-gray-900 mb-2">{respondingRequest.title}</h3>
              <p className="text-sm text-gray-600 mb-2">{respondingRequest.description}</p>
              {respondingRequest.requestMessage && (
                <div className="mt-3 p-3 bg-white rounded border border-gray-200">
                  <p className="text-xs text-gray-600 mb-1">Message from {respondingRequest.organizer?.name}:</p>
                  <p className="text-sm text-gray-900">{respondingRequest.requestMessage}</p>
                </div>
              )}
            </div>

            <form onSubmit={handleRespondToRequest} className="space-y-4">
              <Select
                label="Response"
                value={responseData.action}
                onChange={(e) => setResponseData({ ...responseData, action: e.target.value })}
                options={[
                  { value: 'accept', label: 'Accept Request' },
                  { value: 'reject', label: 'Reject Request' },
                ]}
                required
              />

              {responseData.action === 'accept' && (
                <>
                  <Input
                    label="Final Meeting Date & Time"
                    type="datetime-local"
                    value={responseData.scheduledDate}
                    onChange={(e) => setResponseData({ ...responseData, scheduledDate: e.target.value })}
                    required
                  />

                  <Input
                    label="Duration (minutes)"
                    type="number"
                    min="15"
                    step="15"
                    value={responseData.duration}
                    onChange={(e) => setResponseData({ ...responseData, duration: parseInt(e.target.value) })}
                    required
                  />

                  <Input
                    label="Location (Optional)"
                    type="text"
                    placeholder="e.g., Room 101, Building A"
                    value={responseData.location}
                    onChange={(e) => setResponseData({ ...responseData, location: e.target.value })}
                  />

                  <Input
                    label="Meeting Link (Optional)"
                    type="url"
                    placeholder="https://meet.google.com/xxx or https://zoom.us/j/xxx"
                    value={responseData.meetingLink}
                    onChange={(e) => setResponseData({ ...responseData, meetingLink: e.target.value })}
                  />
                </>
              )}

              <Input
                label="Response Message"
                type="textarea"
                placeholder={responseData.action === 'accept' ? 'Add any notes about the meeting...' : 'Explain why you cannot attend...'}
                value={responseData.responseMessage}
                onChange={(e) => setResponseData({ ...responseData, responseMessage: e.target.value })}
                rows={3}
              />

              <div className="flex gap-3 pt-4">
                <Button 
                  type="submit" 
                  variant={responseData.action === 'accept' ? 'primary' : 'danger'}
                  icon={responseData.action === 'accept' ? FiCheckCircle : FiXCircle}
                  className="flex-1"
                >
                  {responseData.action === 'accept' ? 'Accept & Schedule' : 'Reject Request'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowRespondModal(false);
                    setRespondingRequest(null);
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
    </div>
  );
};

export default Meetings;