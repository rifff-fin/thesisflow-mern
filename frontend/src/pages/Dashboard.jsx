import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Card, Badge, Button } from '../components/ui';
import {
  FiUser,
  FiMail,
  FiBriefcase,
  FiHash,
  FiCheckCircle,
  FiClock,
  FiSearch,
  FiUsers,
  FiFileText,
  FiCalendar,
  FiAward,
  FiShield,
  FiBook,
  FiAlertCircle,
} from 'react-icons/fi';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const getRoleDisplayName = (role) => {
    return role.charAt(0).toUpperCase() + role.slice(1);
  };

  const getQuickActions = () => {
    if (user?.role === 'student') {
      return [
        {
          icon: FiSearch,
          title: 'Find Supervisor',
          description: 'Browse and connect with supervisors',
          color: 'blue',
          path: '/search',
        },
        {
          icon: FiUsers,
          title: 'Form Group',
          description: 'Create or join a thesis group',
          color: 'green',
          path: '/groups',
        },
        {
          icon: FiFileText,
          title: 'Submit Documents',
          description: 'Upload your thesis documents',
          color: 'purple',
          path: '/workflow',
        },
        {
          icon: FiCalendar,
          title: 'Schedule Meeting',
          description: 'Book a meeting with supervisor',
          color: 'orange',
          path: '/meetings',
        },
      ];
    }

    if (user?.role === 'supervisor') {
      return [
        {
          icon: FiUsers,
          title: 'Manage Students',
          description: 'View and manage your supervisees',
          color: 'blue',
          path: '/groups',
        },
        {
          icon: FiCalendar,
          title: 'Schedule Meetings',
          description: 'Set up meetings with students',
          color: 'green',
          path: '/meetings',
        },
        {
          icon: FiAward,
          title: 'Evaluate Reports',
          description: 'Review submitted documents',
          color: 'purple',
          path: '/requests',
        },
        {
          icon: FiFileText,
          title: 'View Requests',
          description: 'Check student thesis requests',
          color: 'orange',
          path: '/requests',
        },
      ];
    }

    return [
      {
        icon: FiShield,
        title: 'Verify Users',
        description: 'Approve student and supervisor accounts',
        color: 'blue',
        path: '/verification-management',
      },
      {
        icon: FiFileText,
        title: 'Manage Announcements',
        description: 'Post updates and notices',
        color: 'green',
        path: '/announcements',
      },
      {
        icon: FiUsers,
        title: 'Monitor Projects',
        description: 'Monitor all thesis projects',
        color: 'purple',
        path: '/groups',
      },
      {
        icon: FiAward,
        title: 'Schedule Defence',
        description: 'Schedule and approve thesis defence',
        color: 'orange',
        path: '/defence',
      },
    ];
  };

  const getColorClasses = (color) => {
    const colors = {
      blue: 'bg-blue-50 text-blue-600 border-blue-200',
      green: 'bg-green-50 text-green-600 border-green-200',
      purple: 'bg-purple-50 text-purple-600 border-purple-200',
      orange: 'bg-orange-50 text-orange-600 border-orange-200',
    };
    return colors[color] || colors.blue;
  };

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.name}!</h1>
          <p className="text-gray-600 mt-1">Here's what's happening with your thesis today</p>
        </div>
        <Badge variant="primary" size="lg">
          {getRoleDisplayName(user?.role)}
        </Badge>
      </div>

      {/* Verification Alert */}
      {!user?.isVerified && (
        <Card className="bg-yellow-50 border-yellow-200">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center shrink-0">
              <FiAlertCircle className="text-yellow-600" size={24} />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-yellow-900 mb-1">
                Account Verification Required
              </h3>
              <p className="text-yellow-800 mb-4">
                Your account is pending verification. Submit a verification request to access all ThesisFlow features.
              </p>
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/verification-request')}
                icon={FiCheckCircle}
              >
                Request Verification
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* User Info Card */}
      <Card>
        <h2 className="text-xl font-bold text-gray-900 mb-6">Account Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
              <FiMail size={20} />
            </div>
            <div>
              <p className="text-sm text-gray-600">Email</p>
              <p className="font-medium text-gray-900">{user?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600">
              <FiUser size={20} />
            </div>
            <div>
              <p className="text-sm text-gray-600">Role</p>
              <p className="font-medium text-gray-900">{getRoleDisplayName(user?.role)}</p>
            </div>
          </div>

          {user?.department && (
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center text-green-600">
                <FiBriefcase size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Department</p>
                <p className="font-medium text-gray-900">{user.department}</p>
              </div>
            </div>
          )}

          {user?.studentId && (
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center text-orange-600">
                <FiHash size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Student ID</p>
                <p className="font-medium text-gray-900">{user.studentId}</p>
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
              user?.isVerified ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'
            }`}>
              {user?.isVerified ? <FiCheckCircle size={20} /> : <FiClock size={20} />}
            </div>
            <div>
              <p className="text-sm text-gray-600">Status</p>
              <p className="font-medium text-gray-900">
                {user?.isVerified ? 'Verified' : 'Pending Verification'}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {getQuickActions().map((action, index) => {
            const Icon = action.icon;
            return (
              <Card
                key={index}
                hover
                className="group cursor-pointer"
                onClick={() => action.path && navigate(action.path)}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 border-2 transition-all ${getColorClasses(action.color)} group-hover:scale-110`}>
                  <Icon size={24} />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{action.title}</h3>
                <p className="text-sm text-gray-600">{action.description}</p>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Stats for Supervisor */}
      {user?.role === 'supervisor' && (
        <Card>
          <h2 className="text-xl font-bold text-gray-900 mb-6">Supervision Statistics</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-6 bg-blue-50 rounded-xl border-2 border-blue-200">
              <p className="text-4xl font-bold text-blue-600 mb-2">{user.currentSupervisees || 0}</p>
              <p className="text-sm text-gray-600">Current Students</p>
            </div>
            <div className="text-center p-6 bg-green-50 rounded-xl border-2 border-green-200">
              <p className="text-4xl font-bold text-green-600 mb-2">{user.maxSupervisees || 5}</p>
              <p className="text-sm text-gray-600">Maximum Capacity</p>
            </div>
            <div className="text-center p-6 bg-purple-50 rounded-xl border-2 border-purple-200">
              <p className="text-4xl font-bold text-purple-600 mb-2">{user.wishlistCount || 0}</p>
              <p className="text-sm text-gray-600">Student Interests</p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default Dashboard;