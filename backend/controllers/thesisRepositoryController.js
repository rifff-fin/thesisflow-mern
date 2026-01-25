const ThesisRepository = require('../models/ThesisRepository');
const { cloudinary } = require('../config/cloudinary');

// Submit thesis to repository
exports.submitThesis = async (req, res) => {
  try {
    const {
      title,
      abstract,
      groupId,
      authors,
      supervisorId,
      category,
      keywords,
      semester,
      year,
    } = req.body;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Thesis document is required',
      });
    }

    const thesis = await ThesisRepository.create({
      title,
      abstract,
      group: groupId,
      authors,
      supervisor: supervisorId,
      documentUrl: req.file.path,
      publicId: req.file.filename,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      category,
      keywords,
      semester,
      year: parseInt(year),
    });

    const populatedThesis = await ThesisRepository.findById(thesis._id)
      .populate('group', 'name topic')
      .populate('authors', 'name email studentId')
      .populate('supervisor', 'name email department');

    res.status(201).json({
      success: true,
      data: populatedThesis,
    });
  } catch (error) {
    // Clean up uploaded file if thesis creation fails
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

// Get all theses from repository
exports.getTheses = async (req, res) => {
  try {
    const { category, year, semester, search, status } = req.query;

    const filter = {};
    if (category) filter.category = category;
    if (year) filter.year = parseInt(year);
    if (semester) filter.semester = semester;
    if (status) filter.status = status;
    
    if (search) {
      filter.$text = { $search: search };
    }

    const theses = await ThesisRepository.find(filter)
      .populate('group', 'name topic')
      .populate('authors', 'name email studentId')
      .populate('supervisor', 'name email department')
      .populate('approvedBy', 'name email')
      .sort('-year -createdAt');

    res.json({
      success: true,
      count: theses.length,
      data: theses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get single thesis
exports.getThesis = async (req, res) => {
  try {
    const thesis = await ThesisRepository.findById(req.params.id)
      .populate('group', 'name topic members')
      .populate('authors', 'name email studentId department')
      .populate('supervisor', 'name email department topics')
      .populate('approvedBy', 'name email');

    if (!thesis) {
      return res.status(404).json({
        success: false,
        message: 'Thesis not found',
      });
    }

    // Increment view count
    thesis.viewCount += 1;
    await thesis.save();

    res.json({
      success: true,
      data: thesis,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Download thesis
exports.downloadThesis = async (req, res) => {
  try {
    const thesis = await ThesisRepository.findById(req.params.id);

    if (!thesis) {
      return res.status(404).json({
        success: false,
        message: 'Thesis not found',
      });
    }

    // Increment download count
    thesis.downloadCount += 1;
    await thesis.save();

    res.json({
      success: true,
      data: {
        url: thesis.documentUrl,
        fileName: thesis.fileName,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Approve thesis (Coordinator only)
exports.approveThesis = async (req, res) => {
  try {
    const { status, feedback } = req.body;
    const coordinatorId = req.user.id;

    const thesis = await ThesisRepository.findById(req.params.id);

    if (!thesis) {
      return res.status(404).json({
        success: false,
        message: 'Thesis not found',
      });
    }

    thesis.status = status;
    if (status === 'approved') {
      thesis.approvedBy = coordinatorId;
      thesis.approvedAt = Date.now();
    }

    await thesis.save();

    const updatedThesis = await ThesisRepository.findById(req.params.id)
      .populate('approvedBy', 'name email');

    res.json({
      success: true,
      data: updatedThesis,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get repository statistics
exports.getRepositoryStats = async (req, res) => {
  try {
    const totalTheses = await ThesisRepository.countDocuments({ status: 'approved' });
    const thesesByCategory = await ThesisRepository.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    const thesesByYear = await ThesisRepository.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: '$year', count: { $sum: 1 } } },
      { $sort: { _id: -1 } },
    ]);

    const totalDownloads = await ThesisRepository.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: null, total: { $sum: '$downloadCount' } } },
    ]);

    res.json({
      success: true,
      data: {
        total: totalTheses,
        byCategory: thesesByCategory,
        byYear: thesesByYear,
        totalDownloads: totalDownloads[0]?.total || 0,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};