const Certificate = require('../models/Certificate');
const DefencePanel = require('../models/DefencePanel');
const ThesisGroup = require('../models/ThesisGroup');
const { generateCertificate } = require('../utils/certificateGenerator');

// Get all certificates (Coordinator can see all, others see their own groups)
exports.getCertificates = async (req, res) => {
  try {
    const { year, semester, isValid } = req.query;
    const userId = req.user.id;
    const userRole = req.user.role;

    const filter = {};
    if (year) filter.year = parseInt(year);
    if (semester) filter.semester = semester;
    if (isValid !== undefined) filter.isValid = isValid === 'true';

    // If supervisor, only show certificates for their groups
    if (userRole === 'supervisor') {
      filter.supervisor = userId;
    }
    // If student, only show their own certificates
    else if (userRole === 'student') {
      filter.student = userId;
    }
    // Coordinator sees all

    const certificates = await Certificate.find(filter)
      .populate('student', 'name email studentId department')
      .populate('supervisor', 'name email department')
      .populate('group', 'name topic')
      .sort('-issueDate');

    res.json({
      success: true,
      count: certificates.length,
      data: certificates,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get my certificates
exports.getMyCertificates = async (req, res) => {
  try {
    const userId = req.user.id;

    const certificates = await Certificate.find({ student: userId })
      .populate('supervisor', 'name email department')
      .populate('group', 'name topic members')
      .populate('defencePanel')
      .sort('-issueDate');

    res.json({
      success: true,
      count: certificates.length,
      data: certificates,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Verify certificate by ID
exports.verifyCertificate = async (req, res) => {
  try {
    const { certificateId } = req.params;

    const certificate = await Certificate.findOne({ certificateId })
      .populate('student', 'name email studentId department')
      .populate('supervisor', 'name email department')
      .populate('group', 'name topic')
      .populate('defencePanel', 'scheduledDate venue overallGrade');

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found',
        verified: false,
      });
    }

    res.json({
      success: true,
      verified: certificate.isValid,
      data: {
        certificateId: certificate.certificateId,
        studentName: certificate.student.name,
        studentId: certificate.student.studentId,
        thesisTitle: certificate.thesisTitle,
        supervisorName: certificate.supervisor.name,
        grade: certificate.grade,
        defenceDate: certificate.defenceDate,
        issueDate: certificate.issueDate,
        semester: certificate.semester,
        year: certificate.year,
        department: certificate.department,
        isValid: certificate.isValid,
        revokedAt: certificate.revokedAt,
        revokeReason: certificate.revokeReason,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Download certificate
exports.downloadCertificate = async (req, res) => {
  try {
    const { certificateId } = req.params;

    const certificate = await Certificate.findOne({ certificateId });

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found',
      });
    }

    // Return proper PDF URLs - Cloudinary raw upload URLs work differently
    // For raw files (PDFs), use the direct URL without transformations
    const directUrl = certificate.certificateUrl;
    
    res.json({
      success: true,
      data: {
        url: directUrl,
        directUrl: directUrl,
        qrCodeUrl: certificate.qrCodeUrl,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Revoke certificate (Coordinator only)
exports.revokeCertificate = async (req, res) => {
  try {
    const { certificateId } = req.params;
    const { reason } = req.body;
    const coordinatorId = req.user.id;

    const certificate = await Certificate.findOne({ certificateId });

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found',
      });
    }

    if (!certificate.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Certificate already revoked',
      });
    }

    certificate.isValid = false;
    certificate.revokedAt = Date.now();
    certificate.revokedBy = coordinatorId;
    certificate.revokeReason = reason;
    await certificate.save();

    res.json({
      success: true,
      message: 'Certificate revoked successfully',
      data: certificate,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get certificate statistics
exports.getCertificateStats = async (req, res) => {
  try {
    const totalCertificates = await Certificate.countDocuments();
    const validCertificates = await Certificate.countDocuments({ isValid: true });
    const revokedCertificates = await Certificate.countDocuments({ isValid: false });

    const certificatesByYear = await Certificate.aggregate([
      { $group: { _id: '$year', count: { $sum: 1 } } },
      { $sort: { _id: -1 } },
    ]);

    const certificatesByGrade = await Certificate.aggregate([
      { $match: { isValid: true } },
      { $group: { _id: '$grade', count: { $sum: 1 } } },
    ]);

    res.json({
      success: true,
      data: {
        total: totalCertificates,
        valid: validCertificates,
        revoked: revokedCertificates,
        byYear: certificatesByYear,
        byGrade: certificatesByGrade,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Generate demo certificate for a student
exports.generateDemoCertificate = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    if (userRole !== 'student') {
      return res.status(403).json({
        success: false,
        message: 'Only students can generate demo certificates',
      });
    }

    // Find user's group
    const group = await ThesisGroup.findOne({
      'members.user': userId,
      status: { $in: ['active', 'completed'] },
    })
      .populate('members.user', 'name email studentId department')
      .populate('supervisor', 'name email department');

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'No active or completed group found',
      });
    }

    const student = group.members.find(m => m.user._id.toString() === userId).user;

    // Check if demo certificate already exists
    let certificate = await Certificate.findOne({
      student: userId,
      group: group._id,
    });

    if (!certificate) {
      // Generate demo certificate
      const certificateData = {
        studentName: student.name,
        thesisTitle: group.topic || 'Machine Learning Applications in Healthcare',
        supervisorName: group.supervisor?.name || 'Dr. Demo Supervisor',
        grade: 'A',
        defenceDate: new Date(),
        semester: group.semester || 'Fall',
        year: new Date().getFullYear(),
        department: student.department || 'Computer Science and Engineering',
      };

      const certificateResult = await generateCertificate(certificateData);

      // Save certificate to database
      certificate = await Certificate.create({
        certificateId: certificateResult.certificateId,
        group: group._id,
        student: userId,
        thesisTitle: certificateData.thesisTitle,
        supervisor: group.supervisor?._id,
        grade: 'A',
        defenceDate: new Date(),
        certificateUrl: certificateResult.certificateUrl,
        publicId: certificateResult.certificatePublicId,
        qrCodeUrl: certificateResult.qrCodeUrl,
        qrCodePublicId: certificateResult.qrCodePublicId,
        verificationUrl: certificateResult.verificationUrl,
        semester: certificateData.semester,
        year: certificateData.year,
        department: certificateData.department,
      });
    }

    const populatedCertificate = await Certificate.findById(certificate._id)
      .populate('student', 'name email studentId')
      .populate('supervisor', 'name email')
      .populate('group', 'name topic');

    res.json({
      success: true,
      message: 'Demo certificate generated successfully',
      data: populatedCertificate,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};