import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import { Card, Button, Badge, Alert, Input, Select } from '../components/ui';
import {
  FiTrello,
  FiPlus,
  FiTrash2,
  FiEdit2,
  FiClock,
  FiUser,
  FiCalendar,
  FiX,
  FiArrowLeft,
  FiArrowRight,
  FiCheckCircle,
  FiRefreshCw,
} from 'react-icons/fi';

const TaskBoard = () => {
  const { groupId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [taskBoard, setTaskBoard] = useState(null);
  const [groupMembers, setGroupMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showAddTask, setShowAddTask] = useState(false);
  const [selectedColumn, setSelectedColumn] = useState(0);
  const [editingTask, setEditingTask] = useState(null);
  const [taskData, setTaskData] = useState({
    title: '',
    description: '',
    assignedTo: '',
    priority: 'medium',
    dueDate: '',
  });

  useEffect(() => {
    if (groupId) {
      fetchTaskBoard();
      fetchGroupMembers();
    }
  }, [groupId]);

  const fetchTaskBoard = async () => {
    setLoading(true);
    try {
      const response = await API.get(`/taskboard/${groupId}`);
      setTaskBoard(response.data.data);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to fetch task board',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchGroupMembers = async () => {
    try {
      const response = await API.get(`/groups/${groupId}`);
      const group = response.data.data;
      const members = group?.members || [];
      const memberOptions = members.map((m) => ({ value: m.user._id, label: m.user.name }));
      
      // Add supervisor as an option if exists
      if (group?.supervisor) {
        memberOptions.push({ 
          value: group.supervisor._id, 
          label: `${group.supervisor.name} (Supervisor)` 
        });
      }
      
      setGroupMembers(memberOptions);
    } catch (error) {
      console.error('Error fetching group members:', error);
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    try {
      await API.post(`/taskboard/${groupId}/task`, {
        columnIndex: selectedColumn,
        ...taskData,
      });
      setMessage({ type: 'success', text: 'Task added successfully!' });
      setShowAddTask(false);
      resetForm();
      fetchTaskBoard();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to add task',
      });
    }
  };

  const handleUpdateTask = async (e) => {
    e.preventDefault();
    try {
      await API.put(`/taskboard/${groupId}/task/${editingTask._id}`, taskData);
      setMessage({ type: 'success', text: 'Task updated successfully!' });
      setEditingTask(null);
      resetForm();
      fetchTaskBoard();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to update task',
      });
    }
  };

  const handleMoveTask = async (taskId, fromColumn, toColumn) => {
    try {
      await API.put(`/taskboard/${groupId}/task/${taskId}/move`, {
        fromColumnIndex: fromColumn,
        toColumnIndex: toColumn,
      });
      fetchTaskBoard();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to move task',
      });
    }
  };

  const handleToggleComplete = async (task, columnIndex) => {
    try {
      const newStatus = task.status === 'completed' ? 'pending' : 'completed';
      await API.put(`/taskboard/${groupId}/task/${task._id}`, { status: newStatus });
      fetchTaskBoard();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to update task',
      });
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    try {
      await API.delete(`/taskboard/${groupId}/task/${taskId}`);
      setMessage({ type: 'success', text: 'Task deleted successfully!' });
      fetchTaskBoard();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to delete task',
      });
    }
  };

  const resetForm = () => {
    setTaskData({
      title: '',
      description: '',
      assignedTo: '',
      priority: 'medium',
      dueDate: '',
    });
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setTaskData({
      title: task.title,
      description: task.description || '',
      assignedTo: task.assignedTo?._id || '',
      priority: task.priority,
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
    });
  };

  const getPriorityBadge = (priority) => {
    const configs = {
      low: { variant: 'secondary', text: 'Low' },
      medium: { variant: 'primary', text: 'Medium' },
      high: { variant: 'warning', text: 'High' },
      urgent: { variant: 'danger', text: 'Urgent' },
    };
    const config = configs[priority] || configs.medium;
    return <Badge variant={config.variant}>{config.text}</Badge>;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <p className="text-gray-600">Loading task board...</p>
      </div>
    );
  }

  if (!groupId || !taskBoard) {
    return (
      <Card>
        <div className="text-center py-8">
          <FiTrello className="mx-auto text-gray-400 mb-4" size={48} />
          <p className="text-gray-600 mb-4">Please select a group to view tasks</p>
          <Button onClick={() => navigate('/groups')} variant="primary">
            Go to Groups
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Task Board</h1>
          <p className="text-gray-600 mt-1">
            Manage and track your team's tasks
            {user?.role === 'supervisor' && ' (Supervisor View)'}
          </p>
        </div>
        <div className="flex gap-3">
          <Button onClick={fetchTaskBoard} icon={FiRefreshCw} variant="outline">
            Refresh
          </Button>
          <Button
            onClick={() => {
              setSelectedColumn(0);
              setShowAddTask(true);
            }}
            icon={FiPlus}
          >
            Add Task
          </Button>
        </div>
      </div>

      {message.text && (
        <Alert type={message.type} onClose={() => setMessage({ type: '', text: '' })}>
          {message.text}
        </Alert>
      )}

      {/* Task Board Columns */}
      <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
        {taskBoard.columns.map((column, columnIndex) => (
          <div
            key={columnIndex}
            className="flex-shrink-0 w-80 bg-gray-50 rounded-lg p-4 border border-gray-200"
          >
            {/* Column Header */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-semibold text-gray-900">{column.name}</h3>
                <Badge variant="secondary">{column.tasks.length}</Badge>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedColumn(columnIndex);
                  setShowAddTask(true);
                }}
                icon={FiPlus}
                className="w-full"
              >
                Add Task
              </Button>
            </div>

            {/* Tasks */}
            <div className="space-y-3">
              {column.tasks.length === 0 ? (
                <div className="text-center py-8 text-gray-500 text-sm">No tasks yet</div>
              ) : (
                column.tasks.map((task) => (
                  <Card key={task._id} className="bg-white border border-gray-200">
                    <div className="space-y-3">
                      {/* Task Header */}
                      <div className="flex items-start justify-between">
                        <h4 className="text-sm font-semibold text-gray-900 flex-1 pr-2">
                          {task.title}
                        </h4>
                        <div className="flex gap-1">
                          <button
                            onClick={() => openEditModal(task)}
                            className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                            title="Edit task"
                          >
                            <FiEdit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDeleteTask(task._id)}
                            className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                            title="Delete task"
                          >
                            <FiTrash2 size={14} />
                          </button>
                        </div>
                      </div>

                      {task.description && (
                        <p className="text-xs text-gray-600">{task.description}</p>
                      )}

                      {/* Task Meta */}
                      <div className="flex flex-wrap items-center gap-2">
                        {getPriorityBadge(task.priority)}
                        {task.status === 'completed' && (
                          <Badge variant="success" icon={FiCheckCircle}>
                            Done
                          </Badge>
                        )}
                      </div>

                      {/* Assigned To */}
                      {task.assignedTo && (
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <FiUser size={12} />
                          <span>{task.assignedTo.name}</span>
                        </div>
                      )}

                      {/* Due Date */}
                      {task.dueDate && (
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <FiCalendar size={12} />
                          <span>{new Date(task.dueDate).toLocaleDateString()}</span>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex gap-2 pt-2 border-t border-gray-200">
                        {columnIndex > 0 && (
                          <button
                            onClick={() => handleMoveTask(task._id, columnIndex, columnIndex - 1)}
                            className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-medium text-gray-700 bg-gray-100 rounded hover:bg-gray-200 transition-colors"
                          >
                            <FiArrowLeft size={12} />
                            Left
                          </button>
                        )}
                        <button
                          onClick={() => handleToggleComplete(task, columnIndex)}
                          className={`flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-medium rounded transition-colors ${
                            task.status === 'completed'
                              ? 'text-gray-700 bg-gray-100 hover:bg-gray-200'
                              : 'text-white bg-green-600 hover:bg-green-700'
                          }`}
                        >
                          <FiCheckCircle size={12} />
                          {task.status === 'completed' ? 'Reopen' : 'Complete'}
                        </button>
                        {columnIndex < taskBoard.columns.length - 1 && (
                          <button
                            onClick={() => handleMoveTask(task._id, columnIndex, columnIndex + 1)}
                            className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-medium text-gray-700 bg-gray-100 rounded hover:bg-gray-200 transition-colors"
                          >
                            Right
                            <FiArrowRight size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Task Modal */}
      {(showAddTask || editingTask) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-2xl w-full">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                {editingTask ? 'Edit Task' : `Add Task to ${taskBoard.columns[selectedColumn].name}`}
              </h2>
              <button
                onClick={() => {
                  setShowAddTask(false);
                  setEditingTask(null);
                  resetForm();
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <FiX size={24} />
              </button>
            </div>

            <form onSubmit={editingTask ? handleUpdateTask : handleAddTask} className="space-y-4">
              <Input
                label="Task Title"
                type="text"
                placeholder="Enter task title"
                value={taskData.title}
                onChange={(e) => setTaskData({ ...taskData, title: e.target.value })}
                required
              />

              <Input
                label="Description"
                type="textarea"
                placeholder="Describe the task"
                value={taskData.description}
                onChange={(e) => setTaskData({ ...taskData, description: e.target.value })}
                rows={3}
              />

              <Select
                label="Priority"
                value={taskData.priority}
                onChange={(e) => setTaskData({ ...taskData, priority: e.target.value })}
                options={[
                  { value: 'low', label: 'Low' },
                  { value: 'medium', label: 'Medium' },
                  { value: 'high', label: 'High' },
                  { value: 'urgent', label: 'Urgent' },
                ]}
                required
              />

              <Select
                label="Assign To (Optional)"
                value={taskData.assignedTo}
                onChange={(e) => setTaskData({ ...taskData, assignedTo: e.target.value })}
                options={[{ value: '', label: 'Unassigned' }, ...groupMembers]}
              />

              <Input
                label="Due Date (Optional)"
                type="date"
                value={taskData.dueDate}
                onChange={(e) => setTaskData({ ...taskData, dueDate: e.target.value })}
              />

              <div className="flex gap-3 pt-4">
                <Button type="submit" variant="primary" icon={FiPlus} className="flex-1">
                  {editingTask ? 'Update Task' : 'Add Task'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowAddTask(false);
                    setEditingTask(null);
                    resetForm();
                  }}
                  icon={FiX}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
};

export default TaskBoard;