import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import API from '../utils/api';
import { Card, Button, Badge, Alert } from '../components/ui';
import {
  FiUsers,
  FiUserPlus,
  FiFileText,
  FiUpload,
  FiCheckCircle,
  FiClock,
  FiCalendar,
  FiAward,
  FiChevronRight,
  FiInfo,
} from 'react-icons/fi';

const ThesisWorkflow = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [myGroups, setMyGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchWorkflowData();
  }, []);

  const fetchWorkflowData = async () => {
    try {
      const response = await API.get('/groups/my-groups');
      const groups = response.data.data;
      setMyGroups(groups || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching workflow data:', error);
      setLoading(false);
    }
  };

  const calculateWorkflowStatus = (group) => {
    return {
      verification: user?.isVerified,
      supervisor: !!group.supervisor,
      group: true,
      proposal: group.proposalSubmitted && group.proposalApproved,
      midReport: group.midReportSubmitted && group.midReportApproved,
      finalReport: group.finalReportSubmitted && group.finalReportApproved,
      defence: group.defenceScheduled,
      certificate: !!group.grade,
    };
  };

  const getProgressText = (group) => {
    const steps = [];
    if (user?.isVerified) steps.push('Verified');
    if (group.supervisor) steps.push('Supervisor Found');
    if (group.proposalApproved) steps.push('Proposal ✓');
    if (group.midReportApproved) steps.push('Mid Report ✓');
    if (group.finalReportApproved) steps.push('Final Report ✓');
    if (group.defenceScheduled) steps.push('Defence Scheduled');
    if (group.status === 'completed' && group.grade) steps.push('🎉 Complete');
    return steps.join(' • ');
  };

  const getGroupStatusBadge = (group) => {
    if (group.status === 'completed' && group.grade) {
      return { variant: 'success', text: 'Completed', icon: FiAward };
    }
    if (group.defenceScheduled) {
      return { variant: 'primary', text: 'Defence Scheduled', icon: FiCalendar };
    }
    if (group.finalReportApproved) {
      return { variant: 'warning', text: 'Awaiting Defence', icon: FiClock };
    }
    if (group.status === 'active') {
      return { variant: 'success', text: 'Active', icon: FiCheckCircle };
    }
    return { variant: 'warning', text: group.status, icon: FiClock };
  };

  const getWorkflowSteps = (group, workflowStatus) => [
    {
      id: 'verification',
      title: 'Account Verification',
      description: 'Get your account verified by coordinator',
      icon: FiCheckCircle,
      status: workflowStatus.verification,
      action: user?.isVerified ? null : '/verification-request',
    },
    {
      id: 'supervisor',
      title: 'Find Supervisor',
      description: 'Browse and connect with supervisors',
      icon: FiUserPlus,
      status: workflowStatus.supervisor,
      action: workflowStatus.supervisor ? null : '/search',
    },
    {
      id: 'group',
      title: 'Create/Join Group',
      description: 'Form your thesis group',
      icon: FiUsers,
      status: workflowStatus.group,
      action: workflowStatus.group ? null : '/groups',
    },
    {
      id: 'proposal',
      title: 'Submit Proposal',
      description: 'Upload and get approval for thesis proposal',
      icon: FiFileText,
      status: workflowStatus.proposal,
      action: !workflowStatus.proposal && group ? `/documents/${group._id}` : null,
    },
    {
      id: 'midReport',
      title: 'Mid Report',
      description: 'Submit progress report',
      icon: FiFileText,
      status: workflowStatus.midReport,
      action: !workflowStatus.midReport && group ? `/documents/${group._id}` : null,
    },
    {
      id: 'finalReport',
      title: 'Final Report',
      description: 'Submit final thesis document',
      icon: FiFileText,
      status: workflowStatus.finalReport,
      action: !workflowStatus.finalReport && group ? `/documents/${group._id}` : null,
    },
    {
      id: 'defence',
      title: 'Defence Presentation',
      description: workflowStatus.defence 
        ? 'Defence scheduled' 
        : 'Awaiting defence schedule',
      icon: FiCalendar,
      status: workflowStatus.defence,
      action: null,
      showDefenceInfo: workflowStatus.defence,
    },
    {
      id: 'certificate',
      title: 'Certificate',
      description: 'Receive completion certificate',
      icon: FiAward,
      status: workflowStatus.certificate,
      action: workflowStatus.certificate ? '/certificates' : null,
    },
  ];

  const getStepStatusIcon = (status) => {
    if (status) {
      return <FiCheckCircle className="text-green-600" size={24} />;
    }
    return <FiClock className="text-gray-400" size={24} />;
  };

  const getStepColor = (status) => {
    if (status) {
      return 'border-green-200 bg-green-50';
    }
    return 'border-gray-200 bg-white';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <p className="text-gray-600">Loading workflow...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Thesis Workflow</h1>
        <p className="text-gray-600 mt-1">Track your progress through the thesis journey</p>
      </div>

      {message.text && (
        <Alert type={message.type} onClose={() => setMessage({ type: '', text: '' })}>
          {message.text}
        </Alert>
      )}

      {myGroups.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <FiUsers className="mx-auto text-gray-400 mb-4" size={64} />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No groups yet</h3>
            <p className="text-gray-600 mb-6">Create or join a thesis group to start tracking your progress</p>
            <Button onClick={() => (window.location.href = '/groups')} icon={FiUsers}>
              Go to Groups
            </Button>
          </div>
        </Card>
      ) : (
        <>
          {myGroups.map((group, groupIndex) => {
            const workflowStatus = calculateWorkflowStatus(group);
            const workflowSteps = getWorkflowSteps(group, workflowStatus);
            const progressPercent = Math.round(
              (Object.values(workflowStatus).filter(Boolean).length /
                Object.values(workflowStatus).length) *
                100
            );

            return (
              <div key={group._id} className="space-y-6">
                {/* Group Header */}
                <Card className="bg-gradient-to-r from-blue-50 to-white border-2 border-blue-200">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h2 className="text-2xl font-bold text-gray-900">{group.name}</h2>
                        <Badge 
                          variant={getGroupStatusBadge(group).variant}
                          icon={getGroupStatusBadge(group).icon}
                        >
                          {getGroupStatusBadge(group).text}
                        </Badge>
                        {group.grade && (
                          <Badge variant="success" icon={FiAward}>
                            Grade: {group.grade}
                          </Badge>
                        )}
                      </div>
                      <p className="text-gray-700 font-medium mb-3">{group.topic}</p>
                      <div className="flex flex-wrap gap-2 text-sm">
                        <span className="px-3 py-1 bg-white rounded-full border border-gray-200">
                          {getProgressText(group)}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-4xl font-bold text-blue-600 mb-1">{progressPercent}%</div>
                      <p className="text-xs text-gray-600">Complete</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
                    {group.supervisor && (
                      <div className="p-3 bg-white rounded-lg border border-gray-200">
                        <p className="text-xs text-gray-600 mb-1">Supervisor</p>
                        <p className="font-medium text-gray-900">{group.supervisor.name}</p>
                      </div>
                    )}
                    <div className="p-3 bg-white rounded-lg border border-gray-200">
                      <p className="text-xs text-gray-600 mb-1">Members</p>
                      <p className="font-medium text-gray-900">{group.members?.length || 0} Students</p>
                    </div>
                    <div className="p-3 bg-white rounded-lg border border-gray-200">
                      <p className="text-xs text-gray-600 mb-1">Semester</p>
                      <p className="font-medium text-gray-900">{group.semester}</p>
                    </div>
                    {group.defenceDate && (
                      <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                        <p className="text-xs text-purple-900 mb-1 font-semibold">Defence Date</p>
                        <p className="font-medium text-purple-900 text-sm">
                          {new Date(group.defenceDate).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Certificate Notice */}
                  {group.status === 'completed' && group.grade && (
                    <div className="mt-4 p-4 bg-gradient-to-r from-yellow-50 to-green-50 rounded-lg border-2 border-yellow-300">
                      <div className="flex items-center gap-3">
                        <FiAward className="text-yellow-600" size={32} />
                        <div className="flex-1">
                          <p className="text-lg font-bold text-gray-900 mb-1">🎉 Congratulations!</p>
                          <p className="text-sm text-gray-700">
                            Your thesis is complete! Certificate available for download.
                          </p>
                        </div>
                        <Button
                          variant="primary"
                          onClick={() => navigate('/certificates')}
                          icon={FiAward}
                        >
                          View Certificate
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Progress Bar */}
                  <div className="mt-4">
                    <div className="overflow-hidden h-2 rounded-full bg-gray-200">
                      <div
                        style={{ width: `${progressPercent}%` }}
                        className="h-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-500"
                      />
                    </div>
                  </div>
                </Card>

                {/* Workflow Steps for this group */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">Progress Timeline</h3>
                  <div className="relative">
                    {/* Timeline Line */}
                    <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200" />

                    {/* Steps */}
                    <div className="space-y-4">
                      {workflowSteps.map((step, index) => {
                        const Icon = step.icon;
                        return (
                          <Card
                            key={step.id}
                            className={`relative ${getStepColor(step.status)} transition-all`}
                          >
                            <div className="flex items-start gap-4">
                              <div className="relative z-10 w-12 h-12 bg-white rounded-xl border-2 border-gray-200 flex items-center justify-center shrink-0">
                                {getStepStatusIcon(step.status)}
                              </div>
                              <div className="flex-1">
                                <div className="flex items-start justify-between">
                                  <div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                                      {index + 1}. {step.title}
                                    </h3>
                                    <p className="text-sm text-gray-600">{step.description}</p>
                                  </div>
                                  {step.action && !step.status && (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => (window.location.href = step.action)}
                                      icon={FiChevronRight}
                                    >
                                      Take Action
                                    </Button>
                                  )}
                                </div>
                                {step.status && (
                                  <Badge variant="success" className="mt-2">
                                    Completed
                                  </Badge>
                                )}
                                {step.showDefenceInfo && group.defenceDate && (
                                  <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                                    <p className="text-sm font-medium text-gray-900 mb-1 flex items-center gap-2">
                                      <FiInfo size={16} className="text-blue-600" />
                                      Defence Details
                                    </p>
                                    <p className="text-sm text-gray-700">
                                      Scheduled for: {new Date(group.defenceDate).toLocaleString()}
                                    </p>
                                    {group.defenceFeedback && (
                                      <p className="text-xs text-gray-600 mt-2">
                                        Feedback: {group.defenceFeedback}
                                      </p>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </Card>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {groupIndex < myGroups.length - 1 && (
                  <hr className="my-8 border-t-2 border-gray-200" />
                )}
              </div>
            );
          })}
        </>
      )}
    </div>
  );
};

export default ThesisWorkflow;