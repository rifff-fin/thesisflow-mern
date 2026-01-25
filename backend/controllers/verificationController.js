const VerificationRequest = require('../models/VerificationRequest');
const User = require('../models/User');

// Submit verification request
exports.submitVerificationRequest = async (req, res) => {
  try {
    const { reason } = req.body;
    const userId = req.user.id;
    const userType = req.user.role;

    // Check if already verified
    const user = await User.findById(userId);
    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'User is already verified',
      });
    }

    // Check for pending request
    const existingRequest = await VerificationRequest.findOne({
      user: userId,
      status: 'pending',
    });

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: 'A pending verification request already exists',
      });
    }

    const verificationRequest = await VerificationRequest.create({
      user: userId,
      userType,
      reason,
    });

    res.status(201).json({
      success: true,
      data: verificationRequest,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all verification requests (Coordinator only)
exports.getVerificationRequests = async (req, res) => {
  try {
    const { status, userType } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (userType) filter.userType = userType;

    const requests = await VerificationRequest.find(filter)
      .populate('user', 'name email role studentId department')
      .populate('reviewedBy', 'name email')
      .sort('-createdAt');

    res.json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get my verification request
exports.getMyVerificationRequest = async (req, res) => {
  try {
    const request = await VerificationRequest.findOne({
      user: req.user.id,
    })
      .populate('reviewedBy', 'name email')
      .sort('-createdAt');

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'No verification request found',
      });
    }

    res.json({
      success: true,
      data: request,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Review verification request (Coordinator only)
exports.reviewVerificationRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { status, reviewNotes } = req.body;
    const coordinatorId = req.user.id;

    const request = await VerificationRequest.findById(requestId);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Verification request not found',
      });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Request already reviewed',
      });
    }

    // Update request
    request.status = status;
    request.reviewedBy = coordinatorId;
    request.reviewedAt = Date.now();
    request.reviewNotes = reviewNotes;
    await request.save();

    // If approved, update user verification status
    if (status === 'approved') {
      await User.findByIdAndUpdate(request.user, {
        isVerified: true,
      });
    }

    const updatedRequest = await VerificationRequest.findById(requestId)
      .populate('user', 'name email role')
      .populate('reviewedBy', 'name email');

    res.json({
      success: true,
      data: updatedRequest,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get verification statistics (Coordinator only)
exports.getVerificationStats = async (req, res) => {
  try {
    const totalRequests = await VerificationRequest.countDocuments();
    const pendingRequests = await VerificationRequest.countDocuments({ status: 'pending' });
    const approvedRequests = await VerificationRequest.countDocuments({ status: 'approved' });
    const rejectedRequests = await VerificationRequest.countDocuments({ status: 'rejected' });

    const verifiedStudents = await User.countDocuments({
      role: 'student',
      isVerified: true,
    });
    const verifiedSupervisors = await User.countDocuments({
      role: 'supervisor',
      isVerified: true,
    });

    res.json({
      success: true,
      data: {
        requests: {
          total: totalRequests,
          pending: pendingRequests,
          approved: approvedRequests,
          rejected: rejectedRequests,
        },
        verified: {
          students: verifiedStudents,
          supervisors: verifiedSupervisors,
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