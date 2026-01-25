import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import { Card, Badge, Button } from './ui';
import { FiMail, FiBriefcase, FiUsers, FiHeart, FiUserPlus } from 'react-icons/fi';

const SupervisorCard = ({ supervisor, groupId, onRequestSent }) => {
  const { user } = useAuth();
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [loading, setLoading] = useState(false);
  const [requestSent, setRequestSent] = useState(false);

  useEffect(() => {
    checkWishlistStatus();
  }, []);

  const checkWishlistStatus = async () => {
    if (user?.role === 'student') {
      try {
        const response = await API.get('/wishlist');
        const wishlist = response.data;
        setIsInWishlist(wishlist.supervisors.some((s) => s._id === supervisor._id));
      } catch (error) {
        console.error('Failed to check wishlist:', error);
      }
    }
  };

  const handleWishlistToggle = async () => {
    if (loading) return;

    setLoading(true);
    try {
      if (isInWishlist) {
        await API.delete(`/wishlist/${supervisor._id}`);
        setIsInWishlist(false);
      } else {
        await API.post(`/wishlist/${supervisor._id}`);
        setIsInWishlist(true);
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update wishlist');
    } finally {
      setLoading(false);
    }
  };

  const handleSupervisorRequest = async () => {
    if (loading || !groupId) return;

    setLoading(true);
    try {
      await API.post('/requests/supervisor', {
        groupId,
        supervisorId: supervisor._id,
        message: 'We would like you to be our thesis supervisor',
      });
      setRequestSent(true);
      if (onRequestSent) {
        onRequestSent('Supervisor request sent successfully!');
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to send request');
    } finally {
      setLoading(false);
    }
  };

  const getAvailabilityVariant = (status) => {
    const variants = {
      available: 'success',
      limited: 'warning',
      unavailable: 'danger',
    };
    return variants[status] || 'default';
  };

  return (
    <Card hover className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-bold text-gray-900 mb-1">{supervisor.name}</h3>
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
            <FiMail size={14} />
            {supervisor.email}
          </div>
          {supervisor.department && (
            <div className="flex items-center gap-2 text-sm text-blue-600 font-medium">
              <FiBriefcase size={14} />
              {supervisor.department}
            </div>
          )}
        </div>
        <Badge variant={getAvailabilityVariant(supervisor.availability)}>
          {supervisor.availability}
        </Badge>
      </div>

      {/* Bio */}
      {supervisor.bio && (
        <p className="text-sm text-gray-600 leading-relaxed mb-4 p-3 bg-gray-50 rounded-lg border-l-3 border-blue-600">
          {supervisor.bio}
        </p>
      )}

      {/* Details */}
      <div className="space-y-4 mb-4 flex-1">
        {supervisor.topics && supervisor.topics.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
              Research Topics
            </p>
            <div className="flex flex-wrap gap-2">
              {supervisor.topics.map((topic, index) => (
                <Badge key={index} variant="primary" size="sm">
                  {topic}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {supervisor.interests && supervisor.interests.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
              Interests
            </p>
            <div className="flex flex-wrap gap-2">
              {supervisor.interests.map((interest, index) => (
                <Badge key={index} variant="default" size="sm">
                  {interest}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {supervisor.skills && supervisor.skills.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
              Skills
            </p>
            <div className="flex flex-wrap gap-2">
              {supervisor.skills.map((skill, index) => (
                <Badge key={index} variant="default" size="sm">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg mb-4">
        <div className="text-center">
          <p className="text-xs text-gray-600 mb-1">Capacity</p>
          <p className="text-sm font-bold text-gray-900">
            {supervisor.currentSupervisees}/{supervisor.maxSupervisees}
          </p>
        </div>
        <div className="w-px h-8 bg-gray-300" />
        <div className="text-center">
          <p className="text-xs text-gray-600 mb-1">Wishlisted by</p>
          <p className="text-sm font-bold text-gray-900">{supervisor.wishlistCount} students</p>
        </div>
      </div>

      {/* Action Buttons */}
      {user?.role === 'student' && (
        <div className="space-y-2">
          {groupId ? (
            <Button
              onClick={handleSupervisorRequest}
              variant={requestSent ? 'success' : 'primary'}
              fullWidth
              disabled={loading || requestSent}
              icon={FiUserPlus}
            >
              {loading ? 'Sending...' : requestSent ? 'Request Sent' : 'Request as Supervisor'}
            </Button>
          ) : (
            <Button
              onClick={handleWishlistToggle}
              variant={isInWishlist ? 'danger' : 'primary'}
              fullWidth
              disabled={loading}
              icon={FiHeart}
            >
              {loading ? '...' : isInWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
            </Button>
          )}
        </div>
      )}
    </Card>
  );
};

export default SupervisorCard;