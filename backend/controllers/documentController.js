const Document = require('../models/Document');
const ThesisGroup = require('../models/ThesisGroup');
const { cloudinary } = require('../config/cloudinary');
const { createNotification } = require('./notificationController');

// Upload document
exports.uploadDocument = async (req, res) => {
  try {
    const { groupId, type, title, description } = req.body;
    const userId = req.user.id;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded',
      });
    }

    // Check if group exists
    const group = await ThesisGroup.findById(groupId);
    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    // Check if user is a member
    const isMember = group.members.some(
      (member) => member.user.toString() === userId
    );
    if (!isMember) {
      return res.status(403).json({
        success: false,
        message: 'Only group members can upload documents',
      });
    }

    // Create document record
    const document = await Document.create({
      group: groupId,
      type,
      title,
      description,
      uploadedBy: userId,
      fileUrl: req.file.path,
      publicId: req.file.filename,
      fileName: req.file.originalname,
      fileSize: req.file.size,
    });

    // Update group submission status
    if (type === 'proposal') {
      group.proposalSubmitted = true;
    } else if (type === 'mid_report') {
      group.midReportSubmitted = true;
    } else if (type === 'final_report') {
      group.finalReportSubmitted = true;
    }
    await group.save();

    const populatedDoc = await Document.findById(document._id)
      .populate('uploadedBy', 'name email studentId')
      .populate('group', 'name topic');

    res.status(201).json({
      success: true,
      data: populatedDoc,
    });
  } catch (error) {
    // Clean up uploaded file if document creation fails
    if (req.file && req.file.filename) {
      await cloudinary.uploader.destroy(req.file.filename, {
        resource_type: 'raw',
      });
    }

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get documents for a group
exports.getGroupDocuments = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { type } = req.query;

    const filter = { group: groupId };
    if (type) filter.type = type;

    const documents = await Document.find(filter)
      .populate('uploadedBy', 'name email studentId')
      .populate('reviewedBy', 'name email')
      .populate('comments.author', 'name email')
      .sort('-createdAt');

    res.json({
      success: true,
      count: documents.length,
      data: documents,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get single document
exports.getDocument = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id)
      .populate('uploadedBy', 'name email studentId')
      .populate('reviewedBy', 'name email')
      .populate('group', 'name topic members')
      .populate('comments.author', 'name email');

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found',
      });
    }

    res.json({
      success: true,
      data: document,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Add comment to document
exports.addComment = async (req, res) => {
  try {
    const { documentId } = req.params;
    const { text } = req.body;
    const userId = req.user.id;

    const document = await Document.findById(documentId);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found',
      });
    }

    document.comments.push({
      author: userId,
      text,
    });

    // Update status to under review if it's the first comment from supervisor
    if (document.status === 'submitted') {
      document.status = 'under_review';
    }

    await document.save();

    const updatedDoc = await Document.findById(documentId)
      .populate('uploadedBy', 'name email')
      .populate('comments.author', 'name email');

    res.json({
      success: true,
      data: updatedDoc,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Review and approve/reject document (Supervisor only)
exports.reviewDocument = async (req, res) => {
  try {
    const { documentId } = req.params;
    const { status, comment, grade } = req.body;
    const userId = req.user.id;

    const document = await Document.findById(documentId).populate('group');

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found',
      });
    }

    // Check if user is the group's supervisor
    if (document.group.supervisor.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Only the assigned supervisor can review this document',
      });
    }

    document.status = status;
    document.reviewedBy = userId;
    document.reviewedAt = Date.now();
    if (grade) document.grade = grade;

    if (comment) {
      document.comments.push({
        author: userId,
        text: comment,
      });
    }

    await document.save();

    // Update group approval status
    const group = await ThesisGroup.findById(document.group._id);
    if (status === 'approved') {
      if (document.type === 'proposal') {
        group.proposalApproved = true;
      } else if (document.type === 'mid_report') {
        group.midReportApproved = true;
      } else if (document.type === 'final_report') {
        group.finalReportApproved = true;
      }
      await group.save();
    }

    const updatedDoc = await Document.findById(documentId)
      .populate('uploadedBy', 'name email')
      .populate('reviewedBy', 'name email')
      .populate('comments.author', 'name email');

    // Send notification to all group members
    const notificationPromises = [];
    const docType = document.type.replace('_', ' ');
    group.members.forEach(member => {
      if (member.user.toString() !== userId) {
        notificationPromises.push(
          createNotification({
            recipient: member.user,
            sender: userId,
            type: status === 'approved' ? 'document_approved' : 'document_rejected',
            title: status === 'approved' ? 'Document Approved' : 'Document Rejected',
            message: `${req.user.name} has ${status} your ${docType}: ${document.title}`,
            link: '/documents?groupId=' + document.group._id,
            relatedId: documentId,
            relatedModel: 'Document',
          })
        );
      }
    });
    await Promise.all(notificationPromises);

    res.json({
      success: true,
      data: updatedDoc,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete document
exports.deleteDocument = async (req, res) => {
  try {
    const { documentId } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const document = await Document.findById(documentId).populate('group');

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found',
      });
    }

    // Check authorization: uploader, supervisor, or group member can delete
    const isUploader = document.uploadedBy.toString() === userId;
    const isSupervisor = document.group.supervisor && document.group.supervisor.toString() === userId;
    const isGroupMember = document.group.members.some(
      (member) => member.user.toString() === userId
    );

    if (!isUploader && !isSupervisor && !isGroupMember) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this document',
      });
    }

    // Delete from Cloudinary
    await cloudinary.uploader.destroy(document.publicId, {
      resource_type: 'raw',
    });

    await document.deleteOne();

    res.json({
      success: true,
      message: 'Document deleted successfully',
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};