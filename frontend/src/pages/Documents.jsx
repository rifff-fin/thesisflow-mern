import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import { Card, Button, Badge, Alert, Input, Select } from '../components/ui';
import {
  FiUpload,
  FiDownload,
  FiFileText,
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiMessageSquare,
  FiUser,
  FiCalendar,
  FiX,
  FiSend,
  FiTrash2,
  FiAlertCircle,
  FiEdit3,
} from 'react-icons/fi';

const Documents = () => {
  const { groupId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);
  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadData, setUploadData] = useState({
    type: 'proposal',
    title: '',
    description: '',
  });
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [newComment, setNewComment] = useState('');
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewingDoc, setReviewingDoc] = useState(null);
  const [reviewData, setReviewData] = useState({
    status: 'approved',
    comment: '',
    grade: '',
  });

  useEffect(() => {
    if (groupId) {
      fetchDocuments();
      fetchGroup();
    }
  }, [groupId]);

  const fetchDocuments = async () => {
    try {
      const response = await API.get(`/documents/group/${groupId}`);
      setDocuments(response.data.data || []);
      setLoading(false);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to fetch documents',
      });
      setLoading(false);
    }
  };

  const fetchGroup = async () => {
    try {
      const response = await API.get(`/groups/${groupId}`);
      setGroup(response.data.data);
    } catch (error) {
      console.error('Error fetching group:', error);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setMessage({ type: 'error', text: 'File size must be less than 10MB' });
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setMessage({ type: 'error', text: 'Please select a file' });
      return;
    }

    // Check if user can upload this document type
    if (!canUploadDocumentType(uploadData.type)) {
      const restrictionMsg = getUploadRestrictionMessage(uploadData.type);
      setMessage({ type: 'error', text: restrictionMsg });
      return;
    }

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('groupId', groupId);
    formData.append('type', uploadData.type);
    formData.append('title', uploadData.title);
    formData.append('description', uploadData.description);

    try {
      await API.post('/documents/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setMessage({ type: 'success', text: 'Document uploaded successfully!' });
      setShowUploadModal(false);
      setSelectedFile(null);
      setUploadData({ type: 'proposal', title: '', description: '' });
      fetchDocuments();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to upload document',
      });
    }
  };

  const handleAddComment = async (documentId) => {
    if (!newComment.trim()) return;

    try {
      await API.post(`/documents/${documentId}/comment`, { text: newComment });
      setNewComment('');
      setSelectedDoc(null);
      fetchDocuments();
      setMessage({ type: 'success', text: 'Comment added successfully!' });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to add comment',
      });
    }
  };

  const openReviewModal = (doc) => {
    setReviewingDoc(doc);
    setShowReviewModal(true);
    setReviewData({ status: 'approved', comment: '', grade: '' });
  };

  const handleReview = async (e) => {
    e.preventDefault();
    try {
      await API.put(`/documents/${reviewingDoc._id}/review`, reviewData);
      setMessage({ type: 'success', text: 'Review submitted successfully!' });
      setShowReviewModal(false);
      setReviewingDoc(null);
      setReviewData({ status: 'approved', comment: '', grade: '' });
      fetchDocuments();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to submit review',
      });
    }
  };

  const handleDelete = async (documentId) => {
    if (!window.confirm('Are you sure you want to delete this document?')) return;

    try {
      await API.delete(`/documents/${documentId}`);
      setMessage({ type: 'success', text: 'Document deleted successfully!' });
      fetchDocuments();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to delete document',
      });
    }
  };

  const getStatusBadge = (status) => {
    const configs = {
      submitted: { variant: 'warning', text: 'Pending Review', icon: FiClock },
      under_review: { variant: 'primary', text: 'Under Review', icon: FiEdit3 },
      approved: { variant: 'success', text: 'Approved', icon: FiCheckCircle },
      rejected: { variant: 'danger', text: 'Rejected', icon: FiXCircle },
      revision_required: { variant: 'warning', text: 'Revision Required', icon: FiAlertCircle },
    };
    const config = configs[status] || configs.submitted;
    const Icon = config.icon;
    return (
      <Badge variant={config.variant}>
        <Icon size={14} className="inline mr-1" />
        {config.text}
      </Badge>
    );
  };

  const getTypeLabel = (type) => {
    const labels = {
      proposal: 'Thesis Proposal',
      mid_report: 'Mid Report',
      final_report: 'Final Report',
      other: 'Other Document',
    };
    return labels[type] || type;
  };

  const documentTypeOptions = [
    { value: 'proposal', label: 'Thesis Proposal' },
    { value: 'mid_report', label: 'Mid Report' },
    { value: 'final_report', label: 'Final Report' },
    { value: 'other', label: 'Other' },
  ];

  const isSupervisor = user?.role === 'supervisor' && group?.supervisor?._id === user?._id;
  const canDelete = (doc) => {
    return (
      doc.uploadedBy?._id === user?._id ||
      isSupervisor ||
      group?.members?.some((m) => m.user._id === user?._id)
    );
  };

  // Group documents by type for workflow display
  const getDocumentsByType = (type) => {
    return documents.filter((doc) => doc.type === type).sort((a, b) => 
      new Date(b.createdAt) - new Date(a.createdAt)
    );
  };

  const getWorkflowStatus = (type) => {
    const docs = getDocumentsByType(type);
    if (docs.length === 0) return { status: 'not_started', text: 'Not Started', variant: 'secondary' };
    const latest = docs[0];
    if (latest.status === 'approved') return { status: 'approved', text: 'Approved', variant: 'success' };
    if (latest.status === 'rejected' || latest.status === 'revision_required') 
      return { status: 'needs_work', text: 'Needs Revision', variant: 'danger' };
    if (latest.status === 'under_review') return { status: 'reviewing', text: 'Under Review', variant: 'primary' };
    return { status: 'submitted', text: 'Pending Review', variant: 'warning' };
  };

  const canUploadDocumentType = (type) => {
    if (user?.role !== 'student') return false;
    
    if (type === 'proposal') {
      // Can always upload proposal
      return true;
    } else if (type === 'mid_report') {
      // Can only upload mid report if proposal is approved
      const proposalStatus = getWorkflowStatus('proposal');
      return proposalStatus.status === 'approved';
    } else if (type === 'final_report') {
      // Can only upload final report if mid report is approved
      const midReportStatus = getWorkflowStatus('mid_report');
      return midReportStatus.status === 'approved';
    }
    return true; // other document types
  };

  const getUploadRestrictionMessage = (type) => {
    if (type === 'mid_report') {
      const proposalStatus = getWorkflowStatus('proposal');
      if (proposalStatus.status !== 'approved') {
        return 'You must get your thesis proposal approved before submitting the mid report.';
      }
    } else if (type === 'final_report') {
      const midReportStatus = getWorkflowStatus('mid_report');
      if (midReportStatus.status !== 'approved') {
        return 'You must get your mid report approved before submitting the final report.';
      }
    }
    return null;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <p className="text-gray-600">Loading documents...</p>
      </div>
    );
  }

  if (!groupId) {
    return (
      <Card>
        <div className="text-center py-8">
          <FiFileText className="mx-auto text-gray-400 mb-4" size={48} />
          <p className="text-gray-600 mb-4">Please select a group to view documents</p>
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
          <h1 className="text-3xl font-bold text-gray-900">Documents</h1>
          <p className="text-gray-600 mt-1">Upload and manage thesis documents</p>
        </div>
        {user?.role === 'student' && (
          <Button onClick={() => setShowUploadModal(true)} icon={FiUpload}>
            Upload Document
          </Button>
        )}
      </div>

      {message.text && (
        <Alert type={message.type} onClose={() => setMessage({ type: '', text: '' })}>
          {message.text}
        </Alert>
      )}

      {/* Document Workflow Progress */}
      <Card>
        <h2 className="text-xl font-bold text-gray-900 mb-4">Thesis Workflow Progress</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {['proposal', 'mid_report', 'final_report'].map((type, idx) => {
            const workflow = getWorkflowStatus(type);
            return (
              <div key={type} className="bg-gray-50 rounded-lg p-4 border-2 border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-gray-900">
                    {idx + 1}. {getTypeLabel(type)}
                  </h3>
                  <Badge variant={workflow.variant}>{workflow.text}</Badge>
                </div>
                <p className="text-xs text-gray-600 mb-3">
                  {type === 'proposal' && 'Upload and get approval for thesis proposal'}
                  {type === 'mid_report' && 'Submit progress report'}
                  {type === 'final_report' && 'Submit final thesis document'}
                </p>
                {user?.role === 'student' && workflow.status !== 'approved' && (
                  canUploadDocumentType(type) ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setUploadData({ ...uploadData, type });
                        setShowUploadModal(true);
                      }}
                      icon={FiUpload}
                      className="w-full"
                    >
                      {workflow.status === 'not_started' ? 'Submit' : 'Resubmit'}
                    </Button>
                  ) : (
                    <div className="text-xs text-gray-600 italic">
                      {getUploadRestrictionMessage(type)}
                    </div>
                  )
                )}
                {workflow.status === 'approved' && (
                  <div className="flex items-center gap-2 text-green-600 text-sm font-medium">
                    <FiCheckCircle size={16} />
                    <span>Completed</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Documents List */}
      {documents.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <FiFileText className="mx-auto text-gray-400 mb-4" size={64} />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No documents yet</h3>
            <p className="text-gray-600 mb-6">Upload your first document to get started</p>
            {user?.role === 'student' && (
              <Button onClick={() => setShowUploadModal(true)} icon={FiUpload}>
                Upload Document
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {documents.map((doc) => (
            <Card key={doc._id} hover className="overflow-hidden">
              <div className="space-y-4">
                {/* Document Header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center shrink-0">
                      <FiFileText className="text-blue-600" size={24} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{doc.title}</h3>
                          <p className="text-sm text-gray-600">{getTypeLabel(doc.type)}</p>
                        </div>
                        {getStatusBadge(doc.status)}
                      </div>
                      {doc.description && (
                        <p className="text-sm text-gray-600 mb-2">{doc.description}</p>
                      )}
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <div className="flex items-center gap-1">
                          <FiUser size={14} />
                          <span>{doc.uploadedBy?.name}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <FiCalendar size={14} />
                          <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* File Download and Actions */}
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(doc.fileUrl, '_blank')}
                    icon={FiDownload}
                  >
                    Download {doc.fileName}
                  </Button>
                  {canDelete(doc) && (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDelete(doc._id)}
                      icon={FiTrash2}
                    >
                      Delete
                    </Button>
                  )}
                  {doc.reviewedBy && doc.grade && (
                    <Badge variant="primary">Grade: {doc.grade}</Badge>
                  )}
                </div>

                {/* Review Section (Supervisor only) */}
                {isSupervisor && (doc.status === 'submitted' || doc.status === 'under_review') && (
                  <div className="bg-blue-50 rounded-lg p-4 border-2 border-blue-200">
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <FiEdit3 className="text-blue-600" />
                      Review Document
                    </h4>
                    <p className="text-sm text-gray-700 mb-4">
                      Review this document and provide feedback to the group.
                    </p>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => openReviewModal(doc)}
                      icon={FiCheckCircle}
                    >
                      Submit Review
                    </Button>
                  </div>
                )}

                {/* Review Info */}
                {doc.reviewedBy && (
                  <div className={`rounded-lg p-4 ${
                    doc.status === 'approved' ? 'bg-green-50 border-2 border-green-200' : 
                    doc.status === 'rejected' || doc.status === 'revision_required' ? 'bg-red-50 border-2 border-red-200' : 
                    'bg-gray-50 border-2 border-gray-200'
                  }`}>
                    <div className="flex items-start gap-2">
                      <FiMessageSquare className="text-gray-600 mt-1" size={16} />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">
                          Review by {doc.reviewedBy?.name}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          Status: <span className="font-semibold">{getStatusBadge(doc.status)}</span>
                        </p>
                        {doc.grade && (
                          <p className="text-sm text-gray-600 mt-1">
                            Grade: <span className="font-semibold">{doc.grade}</span>
                          </p>
                        )}
                        {doc.reviewedAt && (
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(doc.reviewedAt).toLocaleString()}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Comments Thread */}
                <div className="border-t border-gray-200 pt-4">
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <FiMessageSquare className="text-blue-600" />
                    Comments ({doc.comments?.length || 0})
                  </h4>

                  {/* Existing Comments */}
                  <div className="space-y-3 mb-4">
                    {doc.comments?.map((comment, idx) => (
                      <div key={idx} className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-sm font-semibold shrink-0">
                          {comment.author?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 bg-gray-50 rounded-lg p-3">
                          <div className="flex items-center justify-between mb-1">
                            <p className="text-sm font-medium text-gray-900">
                              {comment.author?.name}
                            </p>
                            <p className="text-xs text-gray-500">
                              {new Date(comment.createdAt).toLocaleString()}
                            </p>
                          </div>
                          <p className="text-sm text-gray-700">{comment.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add Comment */}
                  <div className="flex gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white text-sm font-semibold shrink-0">
                      {user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 flex gap-2">
                      <input
                        type="text"
                        placeholder="Add a comment..."
                        value={selectedDoc === doc._id ? newComment : ''}
                        onChange={(e) => {
                          setSelectedDoc(doc._id);
                          setNewComment(e.target.value);
                        }}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter' && selectedDoc === doc._id) {
                            handleAddComment(doc._id);
                          }
                        }}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleAddComment(doc._id)}
                        icon={FiSend}
                        disabled={!newComment.trim() || selectedDoc !== doc._id}
                      >
                        Send
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Upload Document</h2>
              <button
                onClick={() => {
                  setShowUploadModal(false);
                  setSelectedFile(null);
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <FiX size={24} />
              </button>
            </div>

            <form onSubmit={handleUpload} className="space-y-4">
              <Select
                label="Document Type"
                id="type"
                name="type"
                value={uploadData.type}
                onChange={(e) => setUploadData({ ...uploadData, type: e.target.value })}
                options={documentTypeOptions}
                required
              />

              <Input
                label="Document Title"
                type="text"
                id="title"
                name="title"
                placeholder="Enter document title"
                value={uploadData.title}
                onChange={(e) => setUploadData({ ...uploadData, title: e.target.value })}
                required
              />

              <Input
                label="Description"
                type="textarea"
                id="description"
                name="description"
                placeholder="Brief description of the document"
                value={uploadData.description}
                onChange={(e) => setUploadData({ ...uploadData, description: e.target.value })}
                rows={3}
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select File
                </label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileChange}
                  className="block w-full text-sm text-gray-500
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-lg file:border-0
                    file:text-sm file:font-semibold
                    file:bg-blue-50 file:text-blue-700
                    hover:file:bg-blue-100
                    cursor-pointer"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">PDF, DOC, or DOCX (Max 10MB)</p>
                {selectedFile && (
                  <p className="text-sm text-green-600 mt-2">
                    Selected: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                  </p>
                )}
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="submit" variant="primary" icon={FiUpload} className="flex-1">
                  Upload Document
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowUploadModal(false);
                    setSelectedFile(null);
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

      {/* Review Modal */}
      {showReviewModal && reviewingDoc && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Review Document</h2>
              <button
                onClick={() => {
                  setShowReviewModal(false);
                  setReviewingDoc(null);
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <FiX size={24} />
              </button>
            </div>

            <div className="mb-4 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold text-gray-900">{reviewingDoc.title}</h3>
              <p className="text-sm text-gray-600">{getTypeLabel(reviewingDoc.type)}</p>
            </div>

            <form onSubmit={handleReview} className="space-y-4">
              <Select
                label="Review Decision"
                value={reviewData.status}
                onChange={(e) => setReviewData({ ...reviewData, status: e.target.value })}
                options={[
                  { value: 'approved', label: 'Approve' },
                  { value: 'revision_required', label: 'Request Revision' },
                  { value: 'rejected', label: 'Reject' },
                ]}
                required
              />

              <Input
                label="Grade (Optional)"
                type="text"
                placeholder="e.g., A, B+, 85%"
                value={reviewData.grade}
                onChange={(e) => setReviewData({ ...reviewData, grade: e.target.value })}
              />

              <Input
                label="Review Comments"
                type="textarea"
                placeholder="Provide feedback to the group..."
                value={reviewData.comment}
                onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                rows={4}
                required
              />

              <div className="flex gap-3 pt-4">
                <Button type="submit" variant="primary" icon={FiCheckCircle} className="flex-1">
                  Submit Review
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowReviewModal(false);
                    setReviewingDoc(null);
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

export default Documents;