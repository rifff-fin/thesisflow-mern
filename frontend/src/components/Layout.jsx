import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  FiHome, FiUser, FiSearch, FiHeart, FiLogOut, FiMenu, FiX, FiCheckCircle, FiShield,
  FiTrendingUp, FiUsers, FiMail, FiFileText, FiCalendar, FiMessageSquare, FiTrello, 
  FiBell, FiChevronDown
} from 'react-icons/fi';
import { useState, useEffect, useRef } from 'react';
import API from '../utils/api';
import logoImage from '../pics/logotf.png';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCounts, setUnreadCounts] = useState({ total: 0, byType: {} });
  const notificationRef = useRef(null);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    if (user) {
      fetchNotifications();
      fetchUnreadCounts();
      // Poll for new notifications every 30 seconds
      const interval = setInterval(() => {
        fetchUnreadCounts();
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await API.get('/notifications?limit=10');
      setNotifications(response.data.data || []);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const fetchUnreadCounts = async () => {
    try {
      const response = await API.get('/notifications/unread-count');
      setUnreadCounts(response.data.data || { total: 0, byType: {} });
    } catch (error) {
      console.error('Error fetching unread counts:', error);
    }
  };

  const handleNotificationClick = async (notification) => {
    try {
      await API.put(`/notifications/${notification._id}/read`);
      if (notification.link) {
        navigate(notification.link);
      }
      setShowNotifications(false);
      fetchNotifications();
      fetchUnreadCounts();
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await API.put('/notifications/mark-all-read');
      fetchNotifications();
      fetchUnreadCounts();
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const getNotificationTypeCount = (type) => {
    return unreadCounts.byType?.[type] || 0;
  };

  const mainNavItems = [
    { path: '/dashboard', label: 'Dashboard', icon: FiHome, roles: ['student', 'supervisor', 'coordinator'] },
    { path: '/workflow', label: 'Workflow', icon: FiTrendingUp, roles: ['student'] },
    { path: '/search', label: 'Find Supervisors', icon: FiSearch, roles: ['student'] },
    { path: '/wishlist', label: 'Wishlist', icon: FiHeart, roles: ['student'] },
    { path: '/groups', label: 'Groups', icon: FiUsers, roles: ['student', 'supervisor', 'coordinator'], notificationKey: 'group_invitation' },
    { path: '/announcements', label: 'Announcements', icon: FiBell, roles: ['student', 'supervisor', 'coordinator'] },
    { path: '/verification-management', label: 'Verify Users', icon: FiShield, roles: ['coordinator'] },
    { path: '/verification-request', label: 'Get Verified', icon: FiCheckCircle, roles: ['student', 'supervisor'], hideWhenVerified: true },
  ];

  const dropdownNavItems = [
    { path: '/profile', label: 'My Profile', icon: FiUser, roles: ['student', 'supervisor', 'coordinator'] },
    { path: '/requests', label: 'Requests', icon: FiMail, roles: ['student', 'supervisor'], notificationKey: 'supervisor_request' },
    { path: '/meetings', label: 'Meetings', icon: FiCalendar, roles: ['student', 'supervisor'], notificationKey: 'meeting_request' },
    { path: '/chat', label: 'Messages', icon: FiMessageSquare, roles: ['student', 'supervisor'], notificationKey: 'new_message' },
  ];

  const visibleMainNavItems = mainNavItems.filter(item => {
    if (!item.roles.includes(user?.role)) return false;
    if (item.hideWhenVerified && user?.isVerified) return false;
    return true;
  });

  const visibleDropdownNavItems = dropdownNavItems.filter(item => {
    if (!item.roles.includes(user?.role)) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/dashboard" className="flex items-center gap-3 group">
              <img 
                src={logoImage} 
                alt="ThesisFlow Logo" 
                className="h-10 w-auto object-contain group-hover:scale-105 transition-transform"
              />
              <span className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                ThesisFlow
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-1">
              {visibleMainNavItems.map((item) => {
                const Icon = item.icon;
                const notificationCount = item.notificationKey ? getNotificationTypeCount(item.notificationKey) : 0;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all relative ${
                      isActive(item.path)
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                    title={item.label}
                  >
                    <Icon size={18} />
                    <span className="hidden xl:inline">{item.label}</span>
                    {notificationCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                        {notificationCount > 9 ? '9+' : notificationCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>

            {/* User Menu */}
            <div className="flex items-center gap-3">
              {/* Notifications Icon */}
              <div className="relative" ref={notificationRef}>
                <button
                  onClick={() => {
                    setShowNotifications(!showNotifications);
                    setShowProfileMenu(false);
                  }}
                  className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  title={`${unreadCounts.total} unread notifications`}
                >
                  <FiBell size={20} />
                  {unreadCounts.total > 0 && (
                    <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] font-semibold rounded-full flex items-center justify-center">
                      {unreadCounts.total > 99 ? '99+' : unreadCounts.total}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown */}
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50 max-h-96 overflow-y-auto">
                    <div className="p-3 border-b border-gray-200 flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900">Notifications</h3>
                      {unreadCounts.total > 0 && (
                        <button
                          onClick={handleMarkAllRead}
                          className="text-xs text-blue-600 hover:text-blue-700"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center">
                        <FiBell className="mx-auto text-gray-400 mb-2" size={32} />
                        <p className="text-sm text-gray-600">No notifications</p>
                      </div>
                    ) : (
                      <div>
                        {notifications.map((notification) => (
                          <button
                            key={notification._id}
                            onClick={() => handleNotificationClick(notification)}
                            className={`w-full text-left p-3 hover:bg-gray-50 transition-colors border-b border-gray-100 ${
                              !notification.isRead ? 'bg-blue-50' : ''
                            }`}
                          >
                            <div className="flex items-start gap-2">
                              <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${
                                !notification.isRead ? 'bg-blue-600' : 'bg-transparent'
                              }`} />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 mb-1">{notification.title}</p>
                                <p className="text-xs text-gray-600 line-clamp-2">{notification.message}</p>
                                <p className="text-xs text-gray-400 mt-1">
                                  {new Date(notification.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Profile Dropdown */}
              <div className="relative hidden md:block" ref={profileMenuRef}>
                <button
                  onClick={() => {
                    setShowProfileMenu(!showProfileMenu);
                    setShowNotifications(false);
                  }}
                  className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="text-left hidden xl:block">
                    <p className="text-sm font-medium text-gray-900 leading-tight">{user?.name}</p>
                    <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
                  </div>
                  <FiChevronDown size={16} className="text-gray-600" />
                </button>

                {/* Profile Dropdown Menu */}
                {showProfileMenu && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 z-50 overflow-hidden">
                    <div className="p-3 border-b border-gray-200 bg-gray-50">
                      <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                      <p className="text-xs text-gray-500">{user?.email}</p>
                    </div>
                    <div className="py-1">
                      {visibleDropdownNavItems.map((item) => {
                        const Icon = item.icon;
                        const notificationCount = item.notificationKey ? getNotificationTypeCount(item.notificationKey) : 0;
                        return (
                          <Link
                            key={item.path}
                            to={item.path}
                            onClick={() => setShowProfileMenu(false)}
                            className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors relative"
                          >
                            <Icon size={16} />
                            <span>{item.label}</span>
                            {notificationCount > 0 && (
                              <span className="ml-auto w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                                {notificationCount > 9 ? '9+' : notificationCount}
                              </span>
                            )}
                          </Link>
                        );
                      })}
                    </div>
                    <div className="border-t border-gray-200">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <FiLogOut size={16} />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                {mobileMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
              </button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <div className="lg:hidden py-4 border-t border-gray-200">
              <div className="flex flex-col gap-1">
                {/* Main Nav Items */}
                {visibleMainNavItems.map((item) => {
                  const Icon = item.icon;
                  const notificationCount = item.notificationKey ? getNotificationTypeCount(item.notificationKey) : 0;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all relative ${
                        isActive(item.path)
                          ? 'bg-blue-600 text-white'
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      <Icon size={18} />
                      <span>{item.label}</span>
                      {notificationCount > 0 && (
                        <span className="ml-auto w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                          {notificationCount > 9 ? '9+' : notificationCount}
                        </span>
                      )}
                    </Link>
                  );
                })}

                {/* Divider */}
                <div className="h-px bg-gray-200 my-2" />

                {/* Dropdown Nav Items */}
                {visibleDropdownNavItems.map((item) => {
                  const Icon = item.icon;
                  const notificationCount = item.notificationKey ? getNotificationTypeCount(item.notificationKey) : 0;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors relative"
                    >
                      <Icon size={18} />
                      <span>{item.label}</span>
                      {notificationCount > 0 && (
                        <span className="ml-auto w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                          {notificationCount > 9 ? '9+' : notificationCount}
                        </span>
                      )}
                    </Link>
                  );
                })}

                {/* User Info & Logout */}
                <div className="border-t border-gray-200 mt-2 pt-2">
                  <div className="px-4 py-2 text-sm text-gray-600">
                    <p className="font-medium text-gray-900">{user?.name}</p>
                    <p className="text-xs text-gray-500">{user?.email}</p>
                    <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <FiLogOut size={18} />
                    Logout
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
};

export default Layout;