// Middleware to check if user is a coordinator
exports.isCoordinator = (req, res, next) => {
  if (req.user && req.user.role === 'coordinator') {
    next();
  } else {
    res.status(403).json({
      success: false,
      message: 'Access denied. Coordinator privileges required.',
    });
  }
};

// Middleware to check if user is coordinator or supervisor
exports.isCoordinatorOrSupervisor = (req, res, next) => {
  if (req.user && (req.user.role === 'coordinator' || req.user.role === 'supervisor')) {
    next();
  } else {
    res.status(403).json({
      success: false,
      message: 'Access denied. Coordinator or Supervisor privileges required.',
    });
  }
};