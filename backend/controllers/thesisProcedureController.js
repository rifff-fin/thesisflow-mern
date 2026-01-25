const ThesisProcedure = require('../models/ThesisProcedure');

// Create procedure step (Coordinator only)
exports.createProcedureStep = async (req, res) => {
  try {
    const { step, title, description, requirements, forms, deadline, order } = req.body;

    const procedureStep = await ThesisProcedure.create({
      step,
      title,
      description,
      requirements,
      forms,
      deadline,
      order,
    });

    res.status(201).json({
      success: true,
      data: procedureStep,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all procedure steps
exports.getProcedureSteps = async (req, res) => {
  try {
    const { isActive } = req.query;

    const filter = {};
    if (isActive !== undefined) {
      filter.isActive = isActive === 'true';
    }

    const steps = await ThesisProcedure.find(filter).sort('order');

    res.json({
      success: true,
      count: steps.length,
      data: steps,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get single procedure step
exports.getProcedureStep = async (req, res) => {
  try {
    const step = await ThesisProcedure.findById(req.params.id);

    if (!step) {
      return res.status(404).json({
        success: false,
        message: 'Procedure step not found',
      });
    }

    res.json({
      success: true,
      data: step,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update procedure step (Coordinator only)
exports.updateProcedureStep = async (req, res) => {
  try {
    const step = await ThesisProcedure.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!step) {
      return res.status(404).json({
        success: false,
        message: 'Procedure step not found',
      });
    }

    res.json({
      success: true,
      data: step,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete procedure step (Coordinator only)
exports.deleteProcedureStep = async (req, res) => {
  try {
    const step = await ThesisProcedure.findByIdAndDelete(req.params.id);

    if (!step) {
      return res.status(404).json({
        success: false,
        message: 'Procedure step not found',
      });
    }

    res.json({
      success: true,
      message: 'Procedure step deleted successfully',
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};