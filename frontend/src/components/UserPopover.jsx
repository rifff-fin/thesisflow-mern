import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUser, FiMessageSquare, FiX } from 'react-icons/fi';
import { Button } from './ui';

const UserPopover = ({ userName, userId, onClose }) => {
  const navigate = useNavigate();

  const handleViewProfile = () => {
    navigate(`/profile/${userId}`);
    onClose();
  };

  const handleSendMessage = () => {
    navigate(`/chat?userId=${userId}`);
    onClose();
  };

  return (
    <div className="absolute z-50 bg-white rounded-lg shadow-lg border border-gray-200 p-3 min-w-[200px]">
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-200">
        <h3 className="font-semibold text-gray-900 text-sm">{userName}</h3>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <FiX size={16} />
        </button>
      </div>
      <div className="space-y-2">
        <Button
          variant="outline"
          size="sm"
          onClick={handleViewProfile}
          icon={FiUser}
          fullWidth
        >
          View Profile
        </Button>
        <Button
          variant="primary"
          size="sm"
          onClick={handleSendMessage}
          icon={FiMessageSquare}
          fullWidth
        >
          Send Message
        </Button>
      </div>
    </div>
  );
};

export default UserPopover;