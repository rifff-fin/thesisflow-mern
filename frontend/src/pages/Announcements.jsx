import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import { Card, Button, Badge, Alert, Input, Select } from '../components/ui';
import {
  FiBell,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiAlertCircle,
  FiX,
  FiRefreshCw,
  FiCalendar,
  FiUser,
  FiStar,
} from 'react-icons/fi';

const Announcements = () => {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    type: 'general',
    priority: 'medium',
    targetAudience: ['all'],
    isPinned: false,
    expiryDate: '',
  });

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const response = await API.get('/announcements');
      setAnnouncements(response.data.data || []);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to fetch announcements',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleTargetAudienceChange = (value) => {
    if (value === 'all') {
      setFormData({ ...formData, targetAudience: ['all'] });
    } else {
      const currentAudience = formData.targetAudience.filter(a => a !== 'all');
      if (currentAudience.includes(value)) {
        const newAudience = currentAudience.filter(a => a !== value);
        setFormData({ 
          ...formData, 
          targetAudience: newAudience.length > 0 ? newAudience : ['all'] 
        });
      } else {
        setFormData({ ...formData, targetAudience: [...currentAudience, value] });
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingAnnouncement) {
        await API.put(`/announcements/${editingAnnouncement._id}`, formData);
        setMessage({ type: 'success', text: 'Announcement updated successfully!' });
      } else {
        await API.post('/announcements', formData);
        setMessage({ type: 'success', text: 'Announcement created successfully!' });
      }
      setShowCreateModal(false);
      setEditingAnnouncement(null);
      resetForm();
      fetchAnnouncements();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to save announcement',
      });
    }
  };

  const handleEdit = (announcement) => {
    setEditingAnnouncement(announcement);
    setFormData({
      title: announcement.title,
      content: announcement.content,
      type: announcement.type,
      priority: announcement.priority,
      targetAudience: announcement.targetAudience,
      isPinned: announcement.isPinned,
      expiryDate: announcement.expiryDate ? new Date(announcement.expiryDate).toISOString().split('T')[0] : '',
    });
    setShowCreateModal(true);
  };

  const handleDelete = async (announcementId) => {
    if (!window.confirm('Are you sure you want to delete this announcement?')) return;

    try {
      await API.delete(`/announcements/${announcementId}`);
      setMessage({ type: 'success', text: 'Announcement deleted successfully!' });
      fetchAnnouncements();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to delete announcement',
      });
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      content: '',
      type: 'general',
      priority: 'medium',
      targetAudience: ['all'],
      isPinned: false,
      expiryDate: '',
    });
  };

  const getPriorityBadge = (priority) => {
    const configs = {
      low: { variant: 'default', text: 'Low Priority' },
      medium: { variant: 'primary', text: 'Medium Priority' },
      high: { variant: 'warning', text: 'High Priority' },
      urgent: { variant: 'danger', text: 'Urgent' },
    };
    return configs[priority] || configs.medium;
  };

  const getTypeBadge = (type) => {
    const configs = {
      general: { variant: 'default', text: 'General' },
      deadline: { variant: 'danger', text: 'Deadline' },
      event: { variant: 'primary', text: 'Event' },
      important: { variant: 'warning', text: 'Important' },
      maintenance: { variant: 'default', text: 'Maintenance' },
    };
    return configs[type] || configs.general;
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'border-gray-200',
      medium: 'border-blue-200',
      high: 'border-orange-200',
      urgent: 'border-red-200',
    };
    return colors[priority] || colors.medium;
  };

  const pinnedAnnouncements = announcements.filter(a => a.isPinned);
  const regularAnnouncements = announcements.filter(a => !a.isPinned);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <p className="text-gray-600">Loading announcements...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Announcements</h1>
          <p className="text-gray-600 mt-1">Stay updated with important notices</p>
        </div>
        <div className="flex gap-3">
          <Button onClick={fetchAnnouncements} icon={FiRefreshCw} variant="outline">
            Refresh
          </Button>
          {user?.role === 'coordinator' && (
            <Button onClick={() => setShowCreateModal(true)} icon={FiPlus}>
              New Announcement
            </Button>
          )}
        </div>
      </div>

      {message.text && (
        <Alert type={message.type} onClose={() => setMessage({ type: '', text: '' })}>
          {message.text}
        </Alert>
      )}

      {/* Pinned Announcements */}
      {pinnedAnnouncements.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <FiStar className="text-blue-600" />
            Pinned Announcements
          </h2>

          <div className="space-y-4">
            {pinnedAnnouncements.map((announcement) => (
              <Card 
                key={announcement._id} 
                className={`border-2 ${getPriorityColor(announcement.priority)} bg-gradient-to-r from-blue-50 to-white`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <FiStar className="text-blue-600" size={18} />
                      <h3 className="text-lg font-semibold text-gray-900">{announcement.title}</h3>
                    </div>
                    <p className="text-gray-700 mb-3 whitespace-pre-wrap">{announcement.content}</p>
                    <div className="flex flex-wrap gap-2 mb-3">
                      <Badge variant={getPriorityBadge(announcement.priority).variant}>
                        {getPriorityBadge(announcement.priority).text}
                      </Badge>
                      <Badge variant={getTypeBadge(announcement.type).variant}>
                        {getTypeBadge(announcement.type).text}
                      </Badge>
                      {announcement.targetAudience.map((audience) => (
                        <Badge key={audience} variant="secondary" icon={FiUser}>
                          {audience === 'all' ? 'All Users' : audience.charAt(0).toUpperCase() + audience.slice(1)}
                        </Badge>
                      ))}
                    </div>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <FiUser size={14} />
                        {announcement.createdBy?.name}
                      </span>
                      <span className="flex items-center gap-1">
                        <FiCalendar size={14} />
                        {new Date(announcement.createdAt).toLocaleDateString()}
                      </span>
                      {announcement.expiryDate && (
                        <span className="flex items-center gap-1">
                          <FiAlertCircle size={14} />
                          Expires: {new Date(announcement.expiryDate).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                  {user?.role === 'coordinator' && (
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(announcement)}
                        icon={FiEdit2}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleDelete(announcement._id)}
                        icon={FiTrash2}
                      >
                        Delete
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Regular Announcements */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
          <FiBell className="text-gray-600" />
          Recent Announcements ({regularAnnouncements.length})
        </h2>

        {regularAnnouncements.length === 0 && pinnedAnnouncements.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <FiBell className="mx-auto text-gray-400 mb-4" size={64} />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No announcements</h3>
              <p className="text-gray-600">Check back later for updates</p>
            </div>
          </Card>
        ) : (
          <div className="space-y-4">
            {regularAnnouncements.map((announcement) => (
              <Card key={announcement._id} hover className={`border ${getPriorityColor(announcement.priority)}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{announcement.title}</h3>
                    <p className="text-gray-600 mb-3 whitespace-pre-wrap">{announcement.content}</p>
                    <div className="flex flex-wrap gap-2 mb-3">
                      <Badge variant={getPriorityBadge(announcement.priority).variant}>
                        {getPriorityBadge(announcement.priority).text}
                      </Badge>
                      <Badge variant={getTypeBadge(announcement.type).variant}>
                        {getTypeBadge(announcement.type).text}
                      </Badge>
                      {announcement.targetAudience.map((audience) => (
                        <Badge key={audience} variant="secondary" icon={FiUser}>
                          {audience === 'all' ? 'All Users' : audience.charAt(0).toUpperCase() + audience.slice(1)}
                        </Badge>
                      ))}
                    </div>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <FiUser size={14} />
                        {announcement.createdBy?.name}
                      </span>
                      <span className="flex items-center gap-1">
                        <FiCalendar size={14} />
                        {new Date(announcement.createdAt).toLocaleDateString()}
                      </span>
                      {announcement.expiryDate && (
                        <span className="flex items-center gap-1">
                          <FiAlertCircle size={14} />
                          Expires: {new Date(announcement.expiryDate).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                  {user?.role === 'coordinator' && (
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(announcement)}
                        icon={FiEdit2}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleDelete(announcement._id)}
                        icon={FiTrash2}
                      >
                        Delete
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Create/Edit Announcement Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                {editingAnnouncement ? 'Edit Announcement' : 'Create Announcement'}
              </h2>
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setEditingAnnouncement(null);
                  resetForm();
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <FiX size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Title"
                type="text"
                name="title"
                placeholder="Enter announcement title"
                value={formData.title}
                onChange={handleChange}
                required
              />

              <Input
                label="Content"
                type="textarea"
                name="content"
                placeholder="Enter announcement content"
                value={formData.content}
                onChange={handleChange}
                rows={5}
                required
              />

              <Select
                label="Type"
                name="type"
                value={formData.type}
                onChange={handleChange}
                options={[
                  { value: 'general', label: 'General' },
                  { value: 'deadline', label: 'Deadline' },
                  { value: 'event', label: 'Event' },
                  { value: 'important', label: 'Important' },
                  { value: 'maintenance', label: 'Maintenance' },
                ]}
                required
              />

              <Select
                label="Priority"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                options={[
                  { value: 'low', label: 'Low' },
                  { value: 'medium', label: 'Medium' },
                  { value: 'high', label: 'High' },
                  { value: 'urgent', label: 'Urgent' },
                ]}
                required
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Target Audience
                </label>
                <div className="space-y-2">
                  {['all', 'student', 'supervisor', 'coordinator'].map((audience) => (
                    <label key={audience} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.targetAudience.includes(audience)}
                        onChange={() => handleTargetAudienceChange(audience)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-900">
                        {audience === 'all' ? 'All Users' : audience.charAt(0).toUpperCase() + audience.slice(1)}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="isPinned"
                  checked={formData.isPinned}
                  onChange={handleChange}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label className="text-sm font-medium text-gray-900 flex items-center gap-2">
                  <FiStar size={16} />
                  Pin this announcement
                </label>
              </div>

              <Input
                label="Expiry Date (Optional)"
                type="date"
                name="expiryDate"
                value={formData.expiryDate}
                onChange={handleChange}
              />

              <div className="flex gap-3 pt-4">
                <Button type="submit" variant="primary" icon={editingAnnouncement ? FiEdit2 : FiPlus} className="flex-1">
                  {editingAnnouncement ? 'Update Announcement' : 'Create Announcement'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingAnnouncement(null);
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
    </div>
  );
};

export default Announcements;