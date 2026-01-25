import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import { Card, Button, Input, Select, Badge, Alert } from '../components/ui';
import { FiEdit, FiSave, FiX, FiUser, FiTag, FiMessageSquare } from 'react-icons/fi';

const Profile = () => {
  const { userId } = useParams();
  const { user: currentUser, checkAuth } = useAuth();
  const [profileUser, setProfileUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadingPicture, setUploadingPicture] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [formData, setFormData] = useState({
    bio: '',
    interests: '',
    skills: '',
    topics: '',
    availability: 'available',
    maxSupervisees: 5,
  });

  const isOwnProfile = !userId || userId === currentUser?._id;
  const user = isOwnProfile ? currentUser : profileUser;

  useEffect(() => {
    if (userId && userId !== currentUser?._id) {
      fetchUserProfile();
    } else if (currentUser) {
      setProfileUser(currentUser);
      setFormData({
        bio: currentUser.bio || '',
        interests: currentUser.interests?.join(', ') || '',
        skills: currentUser.skills?.join(', ') || '',
        topics: currentUser.topics?.join(', ') || '',
        availability: currentUser.availability || 'available',
        maxSupervisees: currentUser.maxSupervisees || 5,
      });
    }
  }, [userId, currentUser]);

  const fetchUserProfile = async () => {
    try {
      const response = await API.get(`/profile/${userId}`);
      setProfileUser(response.data.data);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to fetch profile',
      });
    }
  };

  const handleStartChat = () => {
    // Navigate to chat with this user
    window.location.href = `/chat?userId=${userId}`;
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleProfilePictureUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'File size must be less than 2MB' });
      return;
    }

    setUploadingPicture(true);
    setMessage({ type: '', text: '' });

    try {
      const formData = new FormData();
      formData.append('profilePicture', file);

      await API.post('/profile/picture', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      await checkAuth();
      setMessage({ type: 'success', text: 'Profile picture updated successfully!' });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to upload profile picture',
      });
    } finally {
      setUploadingPicture(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const updateData = {
        bio: formData.bio,
        interests: formData.interests.split(',').map((s) => s.trim()).filter(Boolean),
        skills: formData.skills.split(',').map((s) => s.trim()).filter(Boolean),
        topics: formData.topics.split(',').map((s) => s.trim()).filter(Boolean),
      };

      if (currentUser.role === 'supervisor') {
        updateData.availability = formData.availability;
        updateData.maxSupervisees = parseInt(formData.maxSupervisees);
      }

      await API.put('/profile', updateData);
      await checkAuth();
      setIsEditing(false);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to update profile',
      });
    } finally {
      setLoading(false);
    }
  };

  const availabilityOptions = [
    { value: 'available', label: 'Available' },
    { value: 'limited', label: 'Limited' },
    { value: 'unavailable', label: 'Unavailable' },
  ];

  const getAvailabilityVariant = (status) => {
    const variants = {
      available: 'success',
      limited: 'warning',
      unavailable: 'danger',
    };
    return variants[status] || 'default';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {isOwnProfile ? 'My Profile' : `${user?.name}'s Profile`}
          </h1>
          <p className="text-gray-600 mt-1">
            {isOwnProfile ? 'Manage your personal information' : 'View profile details'}
          </p>
        </div>
        {isOwnProfile && !isEditing && (
          <Button onClick={() => setIsEditing(true)} icon={FiEdit}>
            Edit Profile
          </Button>
        )}
        {!isOwnProfile && (
          <Button onClick={handleStartChat} icon={FiMessageSquare}>
            Send Message
          </Button>
        )}
      </div>

      {message.text && (
        <Alert type={message.type} onClose={() => setMessage({ type: '', text: '' })}>
          {message.text}
        </Alert>
      )}

      {/* Profile Card */}
      <Card>
        {!isEditing || !isOwnProfile ? (
          <div className="space-y-8">
            {/* Profile Picture */}
            <div className="flex items-center gap-6">
              <div className="relative">
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-4xl font-bold overflow-hidden">
                  {user?.profilePicture ? (
                    <img
                      src={user.profilePicture}
                      alt={user.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    user?.name?.charAt(0).toUpperCase()
                  )}
                </div>
                <label
                  htmlFor="profile-picture-upload"
                  className="absolute bottom-0 right-0 w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center cursor-pointer hover:bg-blue-700 transition-colors shadow-lg"
                >
                  <FiEdit className="text-white" size={18} />
                  <input
                    id="profile-picture-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/jpg"
                    onChange={handleProfilePictureUpload}
                    className="hidden"
                    disabled={uploadingPicture}
                  />
                </label>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{user?.name}</h2>
                <p className="text-gray-600 capitalize">{user?.role}</p>
                {uploadingPicture && (
                  <p className="text-sm text-blue-600 mt-2">Uploading...</p>
                )}
              </div>
            </div>

            {/* Basic Info */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <FiUser className="text-blue-600" />
                Basic Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Name</p>
                  <p className="font-medium text-gray-900">{user?.name}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Email</p>
                  <p className="font-medium text-gray-900">{user?.email}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Role</p>
                  <p className="font-medium text-gray-900 capitalize">{user?.role}</p>
                </div>
                {user?.department && (
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">Department</p>
                    <p className="font-medium text-gray-900">{user.department}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Bio */}
            {user?.bio && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Bio</h2>
                <p className="text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-lg">{user.bio}</p>
              </div>
            )}

            {/* Interests */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <FiTag className="text-blue-600" />
                Interests
              </h2>
              <div className="flex flex-wrap gap-2">
                {user?.interests?.length > 0 ? (
                  user.interests.map((interest, index) => (
                    <Badge key={index} variant="default">
                      {interest}
                    </Badge>
                  ))
                ) : (
                  <p className="text-gray-500 italic">No interests added yet</p>
                )}
              </div>
            </div>

            {/* Skills */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <FiTag className="text-green-600" />
                Skills
              </h2>
              <div className="flex flex-wrap gap-2">
                {user?.skills?.length > 0 ? (
                  user.skills.map((skill, index) => (
                    <Badge key={index} variant="default">
                      {skill}
                    </Badge>
                  ))
                ) : (
                  <p className="text-gray-500 italic">No skills added yet</p>
                )}
              </div>
            </div>

            {/* Supervisor Specific */}
            {user?.role === 'supervisor' && (
              <>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <FiTag className="text-purple-600" />
                    Research Topics
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {user?.topics?.length > 0 ? (
                      user.topics.map((topic, index) => (
                        <Badge key={index} variant="primary">
                          {topic}
                        </Badge>
                      ))
                    ) : (
                      <p className="text-gray-500 italic">No topics added yet</p>
                    )}
                  </div>
                </div>

                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Supervision Info</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-600 mb-2">Availability</p>
                      <Badge variant={getAvailabilityVariant(user.availability)} size="lg">
                        {user.availability}
                      </Badge>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">Max Students</p>
                      <p className="text-2xl font-bold text-gray-900">{user.maxSupervisees}</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">Current Students</p>
                      <p className="text-2xl font-bold text-gray-900">{user.currentSupervisees}</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">Wishlist Count</p>
                      <p className="text-2xl font-bold text-gray-900">{user.wishlistCount}</p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              label="Bio"
              type="textarea"
              id="bio"
              name="bio"
              placeholder="Tell us about yourself..."
              value={formData.bio}
              onChange={handleChange}
              rows={4}
              maxLength={500}
            />

            <Input
              label="Interests"
              type="text"
              id="interests"
              name="interests"
              placeholder="AI, Machine Learning, Web Development"
              value={formData.interests}
              onChange={handleChange}
              hint="Separate with commas"
            />

            <Input
              label="Skills"
              type="text"
              id="skills"
              name="skills"
              placeholder="Python, React, MongoDB"
              value={formData.skills}
              onChange={handleChange}
              hint="Separate with commas"
            />

            {user?.role === 'supervisor' && (
              <>
                <Input
                  label="Research Topics"
                  type="text"
                  id="topics"
                  name="topics"
                  placeholder="Natural Language Processing, Computer Vision"
                  value={formData.topics}
                  onChange={handleChange}
                  hint="Separate with commas"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Select
                    label="Availability Status"
                    id="availability"
                    name="availability"
                    value={formData.availability}
                    onChange={handleChange}
                    options={availabilityOptions}
                  />

                  <Input
                    label="Maximum Students"
                    type="number"
                    id="maxSupervisees"
                    name="maxSupervisees"
                    value={formData.maxSupervisees}
                    onChange={handleChange}
                    hint="Maximum capacity"
                  />
                </div>
              </>
            )}

            <div className="flex gap-3 pt-4">
              <Button
                type="submit"
                variant="primary"
                disabled={loading}
                icon={FiSave}
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditing(false)}
                disabled={loading}
                icon={FiX}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
};

export default Profile;