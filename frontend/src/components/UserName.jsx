import { useState, useRef, useEffect } from 'react';
import UserPopover from './UserPopover';

const UserName = ({ name, userId, className = '' }) => {
  const [showPopover, setShowPopover] = useState(false);
  const popoverRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target)) {
        setShowPopover(false);
      }
    };

    if (showPopover) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showPopover]);

  return (
    <div className="relative inline-block" ref={popoverRef}>
      <button
        onClick={() => setShowPopover(!showPopover)}
        className={`text-blue-600 hover:text-blue-700 hover:underline font-medium transition-colors cursor-pointer ${className}`}
      >
        {name}
      </button>
      {showPopover && (
        <UserPopover
          userName={name}
          userId={userId}
          onClose={() => setShowPopover(false)}
        />
      )}
    </div>
  );
};

export default UserName;