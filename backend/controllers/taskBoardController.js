const TaskBoard = require('../models/TaskBoard');
const ThesisGroup = require('../models/ThesisGroup');
const { createNotification } = require('./notificationController');

// Get task board for a group
exports.getTaskBoard = async (req, res) => {
  try {
    const { groupId } = req.params;
    const userId = req.user.id;

    // Verify user is group member or supervisor
    const group = await ThesisGroup.findById(groupId);
    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    const isMember = group.members.some(
      (member) => member.user.toString() === userId
    );
    const isSupervisor = group.supervisor && group.supervisor.toString() === userId;
    
    if (!isMember && !isSupervisor) {
      return res.status(403).json({
        success: false,
        message: 'Only group members and supervisor can view the task board',
      });
    }

    let taskBoard = await TaskBoard.findOne({ group: groupId })
      .populate('columns.tasks.assignedTo', 'name email studentId')
      .populate('columns.tasks.createdBy', 'name email');

    // Create task board if doesn't exist
    if (!taskBoard) {
      taskBoard = await TaskBoard.create({ group: groupId });
      taskBoard = await TaskBoard.findById(taskBoard._id)
        .populate('columns.tasks.assignedTo', 'name email studentId')
        .populate('columns.tasks.createdBy', 'name email');
    }

    res.json({
      success: true,
      data: taskBoard,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Add a task
exports.addTask = async (req, res) => {
  try {
    const { groupId } = req.params;
    const {
      columnIndex,
      title,
      description,
      assignedTo,
      priority,
      dueDate,
      labels,
    } = req.body;
    const userId = req.user.id;

    // Verify user is group member or supervisor
    const group = await ThesisGroup.findById(groupId);
    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    const isMember = group.members.some(
      (member) => member.user.toString() === userId
    );
    const isSupervisor = group.supervisor && group.supervisor.toString() === userId;
    
    if (!isMember && !isSupervisor) {
      return res.status(403).json({
        success: false,
        message: 'Only group members and supervisor can add tasks',
      });
    }

    const taskBoard = await TaskBoard.findOne({ group: groupId });

    if (!taskBoard) {
      return res.status(404).json({
        success: false,
        message: 'Task board not found',
      });
    }

    if (columnIndex >= taskBoard.columns.length) {
      return res.status(400).json({
        success: false,
        message: 'Invalid column index',
      });
    }

    const newTask = {
      title,
      description,
      assignedTo,
      createdBy: userId,
      priority: priority || 'medium',
      dueDate,
      labels: labels || [],
      order: taskBoard.columns[columnIndex].tasks.length,
    };

    taskBoard.columns[columnIndex].tasks.push(newTask);
    await taskBoard.save();

    const updatedBoard = await TaskBoard.findById(taskBoard._id)
      .populate('columns.tasks.assignedTo', 'name email studentId')
      .populate('columns.tasks.createdBy', 'name email');

    // Notify assigned users
    if (assignedTo && assignedTo.length > 0) {
      await Promise.all(
        assignedTo.map(userId =>
          createNotification({
            recipient: userId,
            sender: req.user.id,
            type: 'task_assigned',
            title: 'New Task Assigned',
            message: `${req.user.name} assigned you a task: ${title}`,
            link: `/groups`,
            relatedId: taskBoard._id,
            relatedModel: 'TaskBoard',
          })
        )
      );
    }

    res.status(201).json({
      success: true,
      data: updatedBoard,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Update a task
exports.updateTask = async (req, res) => {
  try {
    const { groupId, taskId } = req.params;
    const updates = req.body;
    const userId = req.user.id;

    // Verify user is group member or supervisor
    const group = await ThesisGroup.findById(groupId);
    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    const isMember = group.members.some(
      (member) => member.user.toString() === userId
    );
    const isSupervisor = group.supervisor && group.supervisor.toString() === userId;
    
    if (!isMember && !isSupervisor) {
      return res.status(403).json({
        success: false,
        message: 'Only group members and supervisor can update tasks',
      });
    }

    const taskBoard = await TaskBoard.findOne({ group: groupId });

    if (!taskBoard) {
      return res.status(404).json({
        success: false,
        message: 'Task board not found',
      });
    }

    // Find and update the task
    let taskFound = false;
    for (let column of taskBoard.columns) {
      const task = column.tasks.id(taskId);
      if (task) {
        // Update allowed fields
        if (updates.title) task.title = updates.title;
        if (updates.description !== undefined)
          task.description = updates.description;
        if (updates.assignedTo !== undefined)
          task.assignedTo = updates.assignedTo;
        if (updates.priority) task.priority = updates.priority;
        if (updates.dueDate !== undefined) task.dueDate = updates.dueDate;
        if (updates.status) task.status = updates.status;
        if (updates.labels) task.labels = updates.labels;

        task.updatedAt = Date.now();
        taskFound = true;
        break;
      }
    }

    if (!taskFound) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    await taskBoard.save();

    const updatedBoard = await TaskBoard.findById(taskBoard._id)
      .populate('columns.tasks.assignedTo', 'name email studentId')
      .populate('columns.tasks.createdBy', 'name email');

    // Notify if task status changed to completed
    if (updates.status === 'completed') {
      // Notify group members
      const group = await ThesisGroup.findById(groupId).populate('members.user supervisor');
      const notificationPromises = [];
      
      group.members.forEach(member => {
        if (member.user._id.toString() !== userId) {
          notificationPromises.push(
            createNotification({
              recipient: member.user._id,
              sender: userId,
              type: 'task_completed',
              title: 'Task Completed',
              message: `${req.user.name} completed a task`,
              link: `/groups`,
              relatedId: taskBoard._id,
              relatedModel: 'TaskBoard',
            })
          );
        }
      });

      if (group.supervisor && group.supervisor._id.toString() !== userId) {
        notificationPromises.push(
          createNotification({
            recipient: group.supervisor._id,
            sender: userId,
            type: 'task_completed',
            title: 'Task Completed',
            message: `${req.user.name} completed a task in ${group.name}`,
            link: `/groups`,
            relatedId: taskBoard._id,
            relatedModel: 'TaskBoard',
          })
        );
      }

      await Promise.all(notificationPromises);
    }

    res.json({
      success: true,
      data: updatedBoard,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Move task between columns
exports.moveTask = async (req, res) => {
  try {
    const { groupId, taskId } = req.params;
    const { fromColumnIndex, toColumnIndex, newOrder } = req.body;
    const userId = req.user.id;

    // Verify user is group member or supervisor
    const group = await ThesisGroup.findById(groupId);
    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    const isMember = group.members.some(
      (member) => member.user.toString() === userId
    );
    const isSupervisor = group.supervisor && group.supervisor.toString() === userId;
    
    if (!isMember && !isSupervisor) {
      return res.status(403).json({
        success: false,
        message: 'Only group members and supervisor can move tasks',
      });
    }

    const taskBoard = await TaskBoard.findOne({ group: groupId });

    if (!taskBoard) {
      return res.status(404).json({
        success: false,
        message: 'Task board not found',
      });
    }

    // Find and remove task from source column
    const fromColumn = taskBoard.columns[fromColumnIndex];
    const task = fromColumn.tasks.id(taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    const taskData = task.toObject();
    task.deleteOne();

    // Add task to destination column
    const toColumn = taskBoard.columns[toColumnIndex];
    taskData.order = newOrder !== undefined ? newOrder : toColumn.tasks.length;
    taskData.updatedAt = Date.now();

    // Update status based on column
    if (toColumn.name === 'In Progress') {
      taskData.status = 'in_progress';
    } else if (toColumn.name === 'Done') {
      taskData.status = 'completed';
    } else {
      taskData.status = 'pending';
    }

    toColumn.tasks.push(taskData);

    // Reorder tasks in destination column
    toColumn.tasks.sort((a, b) => a.order - b.order);
    toColumn.tasks.forEach((t, index) => {
      t.order = index;
    });

    await taskBoard.save();

    const updatedBoard = await TaskBoard.findById(taskBoard._id)
      .populate('columns.tasks.assignedTo', 'name email studentId')
      .populate('columns.tasks.createdBy', 'name email');

    res.json({
      success: true,
      data: updatedBoard,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete a task
exports.deleteTask = async (req, res) => {
  try {
    const { groupId, taskId } = req.params;
    const userId = req.user.id;

    // Verify user is group member or supervisor
    const group = await ThesisGroup.findById(groupId);
    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    const isMember = group.members.some(
      (member) => member.user.toString() === userId
    );
    const isSupervisor = group.supervisor && group.supervisor.toString() === userId;
    
    if (!isMember && !isSupervisor) {
      return res.status(403).json({
        success: false,
        message: 'Only group members and supervisor can delete tasks',
      });
    }

    const taskBoard = await TaskBoard.findOne({ group: groupId });

    if (!taskBoard) {
      return res.status(404).json({
        success: false,
        message: 'Task board not found',
      });
    }

    // Find and delete the task
    let taskFound = false;
    for (let column of taskBoard.columns) {
      const task = column.tasks.id(taskId);
      if (task) {
        task.deleteOne();
        taskFound = true;
        break;
      }
    }

    if (!taskFound) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    await taskBoard.save();

    res.json({
      success: true,
      message: 'Task deleted successfully',
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Add a column
exports.addColumn = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { name } = req.body;
    const userId = req.user.id;

    // Verify user is group member or supervisor
    const group = await ThesisGroup.findById(groupId);
    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    const isMember = group.members.some(
      (member) => member.user.toString() === userId
    );
    const isSupervisor = group.supervisor && group.supervisor.toString() === userId;
    
    if (!isMember && !isSupervisor) {
      return res.status(403).json({
        success: false,
        message: 'Only group members and supervisor can add columns',
      });
    }

    const taskBoard = await TaskBoard.findOne({ group: groupId });

    if (!taskBoard) {
      return res.status(404).json({
        success: false,
        message: 'Task board not found',
      });
    }

    taskBoard.columns.push({
      name,
      order: taskBoard.columns.length,
      tasks: [],
    });

    await taskBoard.save();

    const updatedBoard = await TaskBoard.findById(taskBoard._id)
      .populate('columns.tasks.assignedTo', 'name email studentId')
      .populate('columns.tasks.createdBy', 'name email');

    res.json({
      success: true,
      data: updatedBoard,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};