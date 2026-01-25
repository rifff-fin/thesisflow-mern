const User = require('../models/User');
const ThesisGroup = require('../models/ThesisGroup');
const ThesisRepository = require('../models/ThesisRepository');
const DefencePanel = require('../models/DefencePanel');
const Certificate = require('../models/Certificate');
const VerificationRequest = require('../models/VerificationRequest');
const Announcement = require('../models/Announcement');

// Get dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    // User statistics
    const totalStudents = await User.countDocuments({ role: 'student' });
    const verifiedStudents = await User.countDocuments({
      role: 'student',
      isVerified: true,
    });
    const totalSupervisors = await User.countDocuments({ role: 'supervisor' });
    const verifiedSupervisors = await User.countDocuments({
      role: 'supervisor',
      isVerified: true,
    });

    // Thesis group statistics
    const totalGroups = await ThesisGroup.countDocuments();
    const activeGroups = await ThesisGroup.countDocuments({ status: 'active' });
    const completedGroups = await ThesisGroup.countDocuments({ status: 'completed' });
    const formingGroups = await ThesisGroup.countDocuments({ status: 'forming' });

    // Defence panel statistics
    const upcomingDefences = await DefencePanel.countDocuments({
      status: 'scheduled',
      scheduledDate: { $gte: new Date() },
    });
    const completedDefences = await DefencePanel.countDocuments({
      status: 'completed',
    });

    // Repository statistics
    const totalTheses = await ThesisRepository.countDocuments({ status: 'approved' });
    const pendingTheses = await ThesisRepository.countDocuments({ status: 'pending' });

    // Certificate statistics
    const totalCertificates = await Certificate.countDocuments();
    const validCertificates = await Certificate.countDocuments({ isValid: true });

    // Verification requests
    const pendingVerifications = await VerificationRequest.countDocuments({
      status: 'pending',
    });

    // Recent activity
    const recentGroups = await ThesisGroup.find()
      .populate('members.user', 'name email')
      .populate('supervisor', 'name email')
      .sort('-createdAt')
      .limit(5);

    const recentDefences = await DefencePanel.find()
      .populate('group', 'name topic')
      .sort('-scheduledDate')
      .limit(5);

    // Groups by category
    const groupsByCategory = await ThesisGroup.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);

    // Groups by status
    const groupsByStatus = await ThesisGroup.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    res.json({
      success: true,
      data: {
        users: {
          students: {
            total: totalStudents,
            verified: verifiedStudents,
            unverified: totalStudents - verifiedStudents,
          },
          supervisors: {
            total: totalSupervisors,
            verified: verifiedSupervisors,
            unverified: totalSupervisors - verifiedSupervisors,
          },
        },
        groups: {
          total: totalGroups,
          active: activeGroups,
          completed: completedGroups,
          forming: formingGroups,
          byCategory: groupsByCategory,
          byStatus: groupsByStatus,
        },
        defences: {
          upcoming: upcomingDefences,
          completed: completedDefences,
        },
        repository: {
          total: totalTheses,
          pending: pendingTheses,
        },
        certificates: {
          total: totalCertificates,
          valid: validCertificates,
        },
        verifications: {
          pending: pendingVerifications,
        },
        recentActivity: {
          groups: recentGroups,
          defences: recentDefences,
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all users (Coordinator only)
exports.getAllUsers = async (req, res) => {
  try {
    const { role, isVerified, search } = req.query;

    const filter = {};
    if (role) filter.role = role;
    if (isVerified !== undefined) filter.isVerified = isVerified === 'true';
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { studentId: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(filter)
      .select('-password')
      .sort('-createdAt');

    res.json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Manually verify user (Coordinator only)
exports.verifyUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findByIdAndUpdate(
      userId,
      { isVerified: true },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      message: 'User verified successfully',
      data: user,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Unverify user (Coordinator only)
exports.unverifyUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findByIdAndUpdate(
      userId,
      { isVerified: false },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      message: 'User verification removed',
      data: user,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get system overview
exports.getSystemOverview = async (req, res) => {
  try {
    const currentYear = new Date().getFullYear();

    // This year's statistics
    const thisYearGroups = await ThesisGroup.countDocuments({
      createdAt: {
        $gte: new Date(currentYear, 0, 1),
      },
    });

    const thisYearCertificates = await Certificate.countDocuments({
      year: currentYear,
    });

    const thisYearTheses = await ThesisRepository.countDocuments({
      year: currentYear,
      status: 'approved',
    });

    // Monthly trends (last 12 months)
    const monthlyGroups = await ThesisGroup.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(new Date().setMonth(new Date().getMonth() - 12)),
          },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    res.json({
      success: true,
      data: {
        thisYear: {
          groups: thisYearGroups,
          certificates: thisYearCertificates,
          theses: thisYearTheses,
        },
        trends: {
          monthlyGroups,
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};