const DefencePanel = require('../models/DefencePanel');
const ThesisGroup = require('../models/ThesisGroup');
const Certificate = require('../models/Certificate');
const { generateCertificate } = require('../utils/certificateGenerator');
const { createNotification } = require('./notificationController');

// Create defence panel (Coordinator only)
exports.createDefencePanel = async (req, res) => {
  try {
    const {
      groupId,
      scheduledDate,
      scheduledTime,
      venue,
      duration,
      chairperson,
      externalExaminer,
      internalExaminers,
      supervisorId,
    } = req.body;

    // Check if group exists
    const group = await ThesisGroup.findById(groupId);
    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    // Check if defence already scheduled
    const existingPanel = await DefencePanel.findOne({ group: groupId });
    if (existingPanel) {
      return res.status(400).json({
        success: false,
        message: 'Defence panel already exists for this group',
      });
    }

    const defencePanel = await DefencePanel.create({
      group: groupId,
      scheduledDate,
      scheduledTime,
      venue,
      duration,
      chairperson,
      externalExaminer,
      internalExaminers,
      supervisor: supervisorId,
    });

    // Update group
    group.defenceScheduled = true;
    group.defenceDate = scheduledDate;
    group.defencePanel = defencePanel._id;
    await group.save();

    const populatedPanel = await DefencePanel.findById(defencePanel._id)
      .populate('group', 'name topic members')
      .populate('chairperson', 'name email department')
      .populate('internalExaminers', 'name email department')
      .populate('supervisor', 'name email department');

    // Notify all group members and supervisor about defence scheduling
    const notificationPromises = [];
    const fullGroup = await ThesisGroup.findById(groupId).populate('members.user supervisor');
    
    fullGroup.members.forEach(member => {
      notificationPromises.push(
        createNotification({
          recipient: member.user._id,
          sender: req.user.id,
          type: 'defence_scheduled',
          title: 'Defence Scheduled',
          message: `Your thesis defence has been scheduled for ${new Date(scheduledDate).toLocaleDateString()}`,
          link: `/groups`,
          relatedId: defencePanel._id,
          relatedModel: 'DefencePanel',
        })
      );
    });

    if (fullGroup.supervisor) {
      notificationPromises.push(
        createNotification({
          recipient: fullGroup.supervisor._id,
          sender: req.user.id,
          type: 'defence_scheduled',
          title: 'Defence Scheduled',
          message: `Defence for ${fullGroup.name} has been scheduled for ${new Date(scheduledDate).toLocaleDateString()}`,
          link: `/defence`,
          relatedId: defencePanel._id,
          relatedModel: 'DefencePanel',
        })
      );
    }

    await Promise.all(notificationPromises);

    res.status(201).json({
      success: true,
      data: populatedPanel,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all defence panels
exports.getDefencePanels = async (req, res) => {
  try {
    const { status } = req.query;
    const userId = req.user.id;
    const userRole = req.user.role;

    const filter = {};
    if (status) filter.status = status;

    // Supervisors only see panels for their groups
    if (userRole === 'supervisor') {
      filter.supervisor = userId;
    }
    // Coordinators see all panels (no additional filter needed)

    const panels = await DefencePanel.find(filter)
      .populate({
        path: 'group',
        select: 'name topic members semester',
        populate: {
          path: 'members.user',
          select: 'name email studentId'
        }
      })
      .populate('chairperson', 'name email department')
      .populate('internalExaminers', 'name email department')
      .populate('supervisor', 'name email department')
      .sort('scheduledDate');

    res.json({
      success: true,
      count: panels.length,
      data: panels,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get defence panel by group
exports.getDefencePanelByGroup = async (req, res) => {
  try {
    const { groupId } = req.params;

    const panel = await DefencePanel.findOne({ group: groupId })
      .populate('group', 'name topic members semester')
      .populate('chairperson', 'name email department')
      .populate('internalExaminers', 'name email department')
      .populate('supervisor', 'name email department');

    if (!panel) {
      return res.status(404).json({
        success: false,
        message: 'Defence panel not found for this group',
      });
    }

    res.json({
      success: true,
      data: panel,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update defence panel (Coordinator only)
exports.updateDefencePanel = async (req, res) => {
  try {
    const panel = await DefencePanel.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('group', 'name topic')
      .populate('chairperson', 'name email')
      .populate('internalExaminers', 'name email')
      .populate('supervisor', 'name email');

    if (!panel) {
      return res.status(404).json({
        success: false,
        message: 'Defence panel not found',
      });
    }

    res.json({
      success: true,
      data: panel,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Submit defence results (Coordinator/Chairperson)
exports.submitDefenceResults = async (req, res) => {
  try {
    const { panelId } = req.params;
    const { overallGrade, feedback, recommendations, scores } = req.body;

    const panel = await DefencePanel.findById(panelId).populate({
      path: 'group',
      populate: { path: 'members.user', select: 'name email studentId' },
    });

    if (!panel) {
      return res.status(404).json({
        success: false,
        message: 'Defence panel not found',
      });
    }

    // Update panel with results
    panel.overallGrade = overallGrade;
    panel.feedback = feedback;
    panel.recommendations = recommendations;
    panel.scores = scores;
    panel.status = 'completed';
    await panel.save();

    // Update group status and grade
    const group = await ThesisGroup.findById(panel.group._id).populate('members.user supervisor');
    group.status = 'completed';
    group.grade = overallGrade;
    group.defenceFeedback = recommendations;
    await group.save();

    // Notify all group members and supervisor about defence completion
    const notificationPromises = [];
    
    group.members.forEach(member => {
      notificationPromises.push(
        createNotification({
          recipient: member.user._id,
          sender: req.user.id,
          type: 'defence_completed',
          title: 'Defence Completed',
          message: `Your defence has been evaluated. Grade: ${overallGrade}`,
          link: `/groups`,
          relatedId: panel._id,
          relatedModel: 'DefencePanel',
        })
      );
    });

    if (group.supervisor) {
      notificationPromises.push(
        createNotification({
          recipient: group.supervisor._id,
          sender: req.user.id,
          type: 'defence_completed',
          title: 'Defence Completed',
          message: `Defence for ${group.name} has been evaluated. Grade: ${overallGrade}`,
          link: `/defence`,
          relatedId: panel._id,
          relatedModel: 'DefencePanel',
        })
      );
    }

    await Promise.all(notificationPromises);

    res.json({
      success: true,
      data: panel,
      message: 'Defence results submitted successfully',
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Generate certificates for group members (Coordinator or Supervisor)
exports.generateCertificates = async (req, res) => {
  try {
    const { panelId } = req.params;

    const panel = await DefencePanel.findById(panelId)
      .populate({
        path: 'group',
        populate: {
          path: 'members.user supervisor',
          select: 'name email studentId department',
        },
      });

    if (!panel) {
      return res.status(404).json({
        success: false,
        message: 'Defence panel not found',
      });
    }

    if (panel.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Defence not completed yet',
      });
    }

    if (!panel.overallGrade) {
      return res.status(400).json({
        success: false,
        message: 'Grade not assigned',
      });
    }

    // Check if certificates already generated
    if (panel.certificateGenerated) {
      const existingCertificates = await Certificate.find({
        defencePanel: panel._id
      })
        .populate('student', 'name email studentId')
        .populate('supervisor', 'name email')
        .populate('group', 'name topic');

      return res.json({
        success: true,
        message: 'Certificates already generated',
        data: existingCertificates,
      });
    }

    const certificates = [];

    // Generate certificate for each group member
    for (const member of panel.group.members) {
      // Check if certificate already exists for this student and group
      const existingCert = await Certificate.findOne({
        student: member.user._id,
        group: panel.group._id,
      });

      if (existingCert) {
        certificates.push(existingCert);
        continue;
      }

      const certificateData = {
        studentName: member.user.name,
        thesisTitle: panel.group.topic,
        supervisorName: panel.group.supervisor.name,
        grade: panel.overallGrade,
        defenceDate: panel.scheduledDate,
        semester: panel.group.semester,
        year: new Date(panel.scheduledDate).getFullYear(),
        department: member.user.department || 'Computer Science and Engineering',
      };

      const certificateResult = await generateCertificate(certificateData);

      // Save certificate to database
      const certificate = await Certificate.create({
        certificateId: certificateResult.certificateId,
        group: panel.group._id,
        student: member.user._id,
        thesisTitle: panel.group.topic,
        supervisor: panel.group.supervisor._id,
        defencePanel: panel._id,
        grade: panel.overallGrade,
        defenceDate: panel.scheduledDate,
        certificateUrl: certificateResult.certificateUrl,
        publicId: certificateResult.certificatePublicId,
        qrCodeUrl: certificateResult.qrCodeUrl,
        qrCodePublicId: certificateResult.qrCodePublicId,
        verificationUrl: certificateResult.verificationUrl,
        semester: panel.group.semester,
        year: new Date(panel.scheduledDate).getFullYear(),
        department: member.user.department,
      });

      certificates.push(certificate);
    }

    // Mark certificates as generated
    panel.certificateGenerated = true;
    if (certificates.length > 0) {
      panel.certificateUrl = certificates[0].certificateUrl;
      panel.certificateId = certificates[0].certificateId;
    }
    await panel.save();

    // Populate certificates
    const populatedCertificates = await Certificate.find({
      _id: { $in: certificates.map(c => c._id) },
    })
      .populate('student', 'name email studentId')
      .populate('supervisor', 'name email')
      .populate('group', 'name topic');

    // Notify all students about certificate generation
    const notificationPromises = panel.group.members.map(member =>
      createNotification({
        recipient: member.user._id,
        sender: req.user.id,
        type: 'certificate_ready',
        title: 'Certificate Ready',
        message: 'Your thesis completion certificate is ready for download',
        link: `/certificates`,
        relatedId: certificates.find(c => c.student.toString() === member.user._id.toString())?._id,
        relatedModel: 'Certificate',
      })
    );

    await Promise.all(notificationPromises);

    res.json({
      success: true,
      message: `${certificates.length} certificates generated successfully`,
      data: populatedCertificates,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};