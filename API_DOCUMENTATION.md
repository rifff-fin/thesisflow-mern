# ThesisFlow API Documentation

Complete API reference for ThesisFlow backend endpoints.

**Base URL**: `http://localhost:5000/api` (Development)  
**Production URL**: `https://your-domain.com/api`

## Table of Contents

- [Authentication](#authentication)
- [Profile Management](#profile-management)
- [Wishlist](#wishlist)
- [Thesis Groups](#thesis-groups)
- [Thesis Requests](#thesis-requests)
- [Documents](#documents)
- [Meetings](#meetings)
- [Chat](#chat)
- [Task Board](#task-board)
- [Notifications](#notifications)
- [Announcements](#announcements)
- [Verification](#verification)
- [Thesis Procedures](#thesis-procedures)
- [Thesis Repository](#thesis-repository)
- [Defence Panel](#defence-panel)
- [Certificates](#certificates)
- [Coordinator Dashboard](#coordinator-dashboard)

---

## Authentication

### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "student",
  "studentId": "12345678",
  "department": "Computer Science"
}
```

**Response:**
```json
{
  "token": "jwt_token_here",
  "user": {
    "_id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student",
    "isVerified": false
  }
}
```

### Login User
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### Get Current User
```http
GET /auth/me
Authorization: Bearer <token>
```

---

## Profile Management

### Get User Profile
```http
GET /profile/:userId
Authorization: Bearer <token>
```

### Update Profile
```http
PUT /profile/:userId
Authorization: Bearer <token>
Content-Type: multipart/form-data

{
  "bio": "Computer Science student interested in AI",
  "interests": ["AI", "Machine Learning"],
  "skills": ["Python", "TensorFlow"],
  "topics": ["Deep Learning"],
  "availability": "available"
}
```

### Upload Profile Picture
```http
POST /profile/:userId/picture
Authorization: Bearer <token>
Content-Type: multipart/form-data

{
  "profilePicture": <file>
}
```

### Delete Profile Picture
```http
DELETE /profile/:userId/picture
Authorization: Bearer <token>
```

---

## Wishlist

### Get User Wishlist
```http
GET /wishlist
Authorization: Bearer <token>
```

### Add Supervisor to Wishlist
```http
POST /wishlist/:supervisorId
Authorization: Bearer <token>
```

### Remove from Wishlist
```http
DELETE /wishlist/:supervisorId
Authorization: Bearer <token>
```

### Get Wishlist Statistics
```http
GET /wishlist/stats/:supervisorId
Authorization: Bearer <token>
```

---

## Thesis Groups

### Get All Groups
```http
GET /groups
Authorization: Bearer <token>
```

**Query Parameters:**
- `search` - Search by name or topic
- `category` - Filter by category
- `semester` - Filter by semester
- `status` - Filter by status

### Get Group by ID
```http
GET /groups/:groupId
Authorization: Bearer <token>
```

### Create Group
```http
POST /groups
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "AI Research Group",
  "topic": "Deep Learning Applications",
  "topicStatus": "finalized",
  "description": "Research on CNN applications",
  "semester": "Fall 2026",
  "category": "cse"
}
```

### Update Group
```http
PUT /groups/:groupId
Authorization: Bearer <token>
Content-Type: application/json

{
  "topic": "Updated Topic",
  "description": "Updated description"
}
```

### Add Member to Group
```http
POST /groups/:groupId/members
Authorization: Bearer <token>
Content-Type: application/json

{
  "userId": "member_user_id",
  "role": "writer"
}
```

### Update Member Role
```http
PUT /groups/:groupId/members/:userId
Authorization: Bearer <token>
Content-Type: application/json

{
  "role": "leader"
}
```

### Remove Member from Group
```http
DELETE /groups/:groupId/members/:userId
Authorization: Bearer <token>
```

### Delete Group
```http
DELETE /groups/:groupId
Authorization: Bearer <token>
```

---

## Thesis Requests

### Get All Requests
```http
GET /requests
Authorization: Bearer <token>
```

**Query Parameters:**
- `type` - Filter by type (supervisor, group_join)
- `status` - Filter by status (pending, accepted, rejected)

### Send Supervisor Request
```http
POST /requests/supervisor
Authorization: Bearer <token>
Content-Type: application/json

{
  "supervisorId": "supervisor_user_id",
  "groupId": "group_id",
  "message": "We would like you to supervise our thesis"
}
```

### Send Group Join Request
```http
POST /requests/group-join
Authorization: Bearer <token>
Content-Type: application/json

{
  "groupId": "group_id",
  "message": "I would like to join your group"
}
```

### Accept Request
```http
PUT /requests/:requestId/accept
Authorization: Bearer <token>
```

### Reject Request
```http
PUT /requests/:requestId/reject
Authorization: Bearer <token>
```

### Delete Request
```http
DELETE /requests/:requestId
Authorization: Bearer <token>
```

---

## Documents

### Get Group Documents
```http
GET /documents/group/:groupId
Authorization: Bearer <token>
```

### Upload Document
```http
POST /documents
Authorization: Bearer <token>
Content-Type: multipart/form-data

{
  "groupId": "group_id",
  "type": "proposal",
  "title": "Project Proposal",
  "description": "Initial proposal document",
  "file": <file>
}
```

**Document Types:**
- `proposal` - Thesis Proposal
- `mid_report` - Mid-term Report
- `final_report` - Final Report
- `other` - Other documents

### Review Document
```http
PUT /documents/:documentId/review
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "approved",
  "comments": "Approved. Good work!"
}
```

**Status Options:** `pending`, `approved`, `rejected`

### Delete Document
```http
DELETE /documents/:documentId
Authorization: Bearer <token>
```

---

## Meetings

### Get User Meetings
```http
GET /meetings
Authorization: Bearer <token>
```

### Get Group Meetings
```http
GET /meetings/group/:groupId
Authorization: Bearer <token>
```

### Schedule Meeting
```http
POST /meetings
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Progress Review",
  "type": "one_on_one",
  "groupId": "group_id",
  "participantIds": ["user_id_1"],
  "scheduledAt": "2026-02-15T10:00:00Z",
  "duration": 60,
  "location": "Room 401",
  "meetingLink": "https://zoom.us/j/123456",
  "agenda": "Discuss progress and next steps"
}
```

**Meeting Types:**
- `one_on_one` - One-on-one meeting
- `group` - Group meeting

### Update Meeting Status
```http
PUT /meetings/:meetingId/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "completed",
  "notes": "Discussed project progress"
}
```

**Status Options:** `scheduled`, `completed`, `cancelled`

### Accept Meeting
```http
PUT /meetings/:meetingId/accept
Authorization: Bearer <token>
```

### Reject Meeting
```http
PUT /meetings/:meetingId/reject
Authorization: Bearer <token>
```

### Delete Meeting
```http
DELETE /meetings/:meetingId
Authorization: Bearer <token>
```

---

## Chat

### Get User Conversations
```http
GET /chat/conversations
Authorization: Bearer <token>
```

### Get Private Messages
```http
GET /chat/private/:otherUserId
Authorization: Bearer <token>
```

**Query Parameters:**
- `limit` - Number of messages (default: 50)
- `before` - Get messages before this date

### Get Group Messages
```http
GET /chat/group/:groupId
Authorization: Bearer <token>
```

### Send Private Message
```http
POST /chat/private
Authorization: Bearer <token>
Content-Type: application/json

{
  "receiverId": "user_id",
  "content": "Hello, how are you?"
}
```

### Send Group Message
```http
POST /chat/group
Authorization: Bearer <token>
Content-Type: application/json

{
  "groupId": "group_id",
  "content": "Let's meet tomorrow"
}
```

### Mark Messages as Read
```http
PUT /chat/read
Authorization: Bearer <token>
Content-Type: application/json

{
  "messageIds": ["msg_id_1", "msg_id_2"]
}
```

### Delete Message
```http
DELETE /chat/:messageId
Authorization: Bearer <token>
```

---

## Task Board

### Get Group Task Board
```http
GET /taskboard/group/:groupId
Authorization: Bearer <token>
```

### Create Task Board
```http
POST /taskboard
Authorization: Bearer <token>
Content-Type: application/json

{
  "groupId": "group_id",
  "columns": [
    {
      "name": "To Do",
      "order": 0
    },
    {
      "name": "In Progress",
      "order": 1
    },
    {
      "name": "Done",
      "order": 2
    }
  ]
}
```

### Add Task
```http
POST /taskboard/:boardId/tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "columnId": "column_id",
  "title": "Research literature",
  "description": "Find relevant papers",
  "assignedTo": "user_id",
  "dueDate": "2026-02-20",
  "priority": "high"
}
```

**Priority Options:** `low`, `medium`, `high`

### Update Task
```http
PUT /taskboard/:boardId/tasks/:taskId
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Updated title",
  "status": "completed"
}
```

### Delete Task Board
```http
DELETE /taskboard/:boardId
Authorization: Bearer <token>
```

---

## Notifications

### Get User Notifications
```http
GET /notifications
Authorization: Bearer <token>
```

**Query Parameters:**
- `limit` - Number of notifications (default: 20)
- `unreadOnly` - Get only unread notifications (true/false)

### Mark as Read
```http
PUT /notifications/:notificationId/read
Authorization: Bearer <token>
```

### Mark All as Read
```http
PUT /notifications/read-all
Authorization: Bearer <token>
```

### Delete Notification
```http
DELETE /notifications/:notificationId
Authorization: Bearer <token>
```

---

## Announcements

### Get All Announcements
```http
GET /announcements
Authorization: Bearer <token>
```

**Query Parameters:**
- `category` - Filter by category
- `priority` - Filter by priority

### Get Announcement by ID
```http
GET /announcements/:announcementId
Authorization: Bearer <token>
```

### Create Announcement (Coordinator Only)
```http
POST /announcements
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Thesis Deadline Extended",
  "content": "The submission deadline has been extended to March 15",
  "category": "thesis",
  "priority": "high",
  "targetAudience": ["student", "supervisor"],
  "expiresAt": "2026-03-15"
}
```

**Categories:** `general`, `thesis`, `defence`, `procedure`  
**Priority:** `low`, `medium`, `high`, `urgent`

### Update Announcement (Coordinator Only)
```http
PUT /announcements/:announcementId
Authorization: Bearer <token>
Content-Type: application/json
```

### Delete Announcement (Coordinator Only)
```http
DELETE /announcements/:announcementId
Authorization: Bearer <token>
```

---

## Verification

### Submit Verification Request
```http
POST /verification/request
Authorization: Bearer <token>
Content-Type: multipart/form-data

{
  "idCardFront": <file>,
  "idCardBack": <file>,
  "additionalInfo": "I am a student at BRAC University"
}
```

### Get All Verification Requests (Coordinator Only)
```http
GET /verification/requests
Authorization: Bearer <token>
```

### Get Verification Status
```http
GET /verification/status
Authorization: Bearer <token>
```

### Approve Verification (Coordinator Only)
```http
PUT /verification/:requestId/approve
Authorization: Bearer <token>
```

### Reject Verification (Coordinator Only)
```http
PUT /verification/:requestId/reject
Authorization: Bearer <token>
Content-Type: application/json

{
  "reason": "Invalid ID card"
}
```

---

## Thesis Procedures

### Get All Procedures
```http
GET /procedures
Authorization: Bearer <token>
```

### Create Procedure (Coordinator Only)
```http
POST /procedures
Authorization: Bearer <token>
Content-Type: multipart/form-data

{
  "title": "Proposal Submission",
  "description": "Guidelines for submitting thesis proposal",
  "step": 1,
  "requirements": ["Approved supervisor", "Group formation"],
  "deadline": "Week 5 of semester",
  "formFile": <file>
}
```

### Update Procedure (Coordinator Only)
```http
PUT /procedures/:procedureId
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

### Delete Procedure (Coordinator Only)
```http
DELETE /procedures/:procedureId
Authorization: Bearer <token>
```

---

## Thesis Repository

### Get All Theses
```http
GET /repository
Authorization: Bearer <token>
```

**Query Parameters:**
- `search` - Search by title or keywords
- `category` - Filter by category
- `year` - Filter by year
- `approved` - Filter by approval status

### Submit Thesis (Student)
```http
POST /repository
Authorization: Bearer <token>
Content-Type: multipart/form-data

{
  "title": "Deep Learning Applications",
  "groupId": "group_id",
  "abstract": "This thesis explores...",
  "keywords": ["AI", "Deep Learning"],
  "category": "cse",
  "year": 2026,
  "semester": "Fall",
  "file": <file>
}
```

### Approve Thesis (Coordinator Only)
```http
PUT /repository/:thesisId/approve
Authorization: Bearer <token>
```

### Reject Thesis (Coordinator Only)
```http
PUT /repository/:thesisId/reject
Authorization: Bearer <token>
Content-Type: application/json

{
  "reason": "Does not meet requirements"
}
```

### Download Thesis
```http
GET /repository/:thesisId/download
Authorization: Bearer <token>
```

---

## Defence Panel

### Get All Defence Panels
```http
GET /defence
Authorization: Bearer <token>
```

### Get Defence Panel by ID
```http
GET /defence/:panelId
Authorization: Bearer <token>
```

### Schedule Defence (Supervisor/Coordinator)
```http
POST /defence
Authorization: Bearer <token>
Content-Type: application/json

{
  "groupId": "group_id",
  "date": "2026-03-20T14:00:00Z",
  "location": "Room 301",
  "panelMembers": [
    {
      "examiner": "examiner_user_id",
      "role": "chair"
    },
    {
      "examiner": "examiner_user_id_2",
      "role": "member"
    }
  ]
}
```

**Examiner Roles:** `chair`, `member`, `external`

### Submit Defence Results (Panel Member)
```http
PUT /defence/:panelId/results
Authorization: Bearer <token>
Content-Type: application/json

{
  "scores": [
    {
      "examiner": "examiner_id",
      "score": 85,
      "feedback": "Excellent presentation"
    }
  ],
  "overallGrade": "A",
  "feedback": "Strong research work"
}
```

### Update Defence Panel
```http
PUT /defence/:panelId
Authorization: Bearer <token>
Content-Type: application/json
```

### Cancel Defence
```http
DELETE /defence/:panelId
Authorization: Bearer <token>
```

---

## Certificates

### Get User Certificates
```http
GET /certificates
Authorization: Bearer <token>
```

### Generate Certificate (Coordinator Only)
```http
POST /certificates/generate
Authorization: Bearer <token>
Content-Type: application/json

{
  "groupId": "group_id",
  "defencePanelId": "panel_id"
}
```

### Get Certificate by ID
```http
GET /certificates/:certificateId
Authorization: Bearer <token>
```

### Verify Certificate (Public)
```http
GET /certificates/verify/:certificateId
```

**Response:**
```json
{
  "valid": true,
  "certificate": {
    "certificateId": "CERT-2026-001",
    "student": {
      "name": "John Doe",
      "studentId": "12345678"
    },
    "thesisTitle": "Deep Learning Applications",
    "grade": "A",
    "defenceDate": "2026-03-20",
    "issueDate": "2026-03-25"
  }
}
```

### Revoke Certificate (Coordinator Only)
```http
PUT /certificates/:certificateId/revoke
Authorization: Bearer <token>
Content-Type: application/json

{
  "reason": "Academic misconduct"
}
```

### Download Certificate
```http
GET /certificates/:certificateId/download
Authorization: Bearer <token>
```

---

## Coordinator Dashboard

### Get Dashboard Statistics (Coordinator Only)
```http
GET /coordinator/stats
Authorization: Bearer <token>
```

**Response:**
```json
{
  "totalUsers": 250,
  "totalStudents": 200,
  "totalSupervisors": 45,
  "totalGroups": 50,
  "activeGroups": 40,
  "completedGroups": 8,
  "pendingVerifications": 5,
  "recentActivity": []
}
```

### Get Recent Activity (Coordinator Only)
```http
GET /coordinator/activity
Authorization: Bearer <token>
```

### Assign Coordinator to Groups (Coordinator Only)
```http
POST /coordinator/assign-groups
Authorization: Bearer <token>
Content-Type: application/json

{
  "coordinatorId": "coordinator_user_id",
  "groupIds": ["group_id_1", "group_id_2"]
}
```

---

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request
```json
{
  "error": "Invalid request data"
}
```

### 401 Unauthorized
```json
{
  "error": "Authentication required"
}
```

### 403 Forbidden
```json
{
  "error": "You do not have permission to perform this action"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error"
}
```

---

## WebSocket Events (Socket.io)

### Client → Server Events

#### Join User Room
```javascript
socket.emit('join_user_room', userId);
```

#### Join Group Room
```javascript
socket.emit('join_group_room', groupId);
```

#### Typing Indicator (Private)
```javascript
socket.emit('typing', {
  senderId: userId,
  receiverId: otherUserId,
  isTyping: true
});
```

#### Typing Indicator (Group)
```javascript
socket.emit('group_typing', {
  senderId: userId,
  userName: 'John Doe',
  groupId: groupId,
  isTyping: true
});
```

### Server → Client Events

#### New Message
```javascript
socket.on('new_message', (message) => {
  // Handle new message
});
```

#### User Typing
```javascript
socket.on('user_typing', (data) => {
  // Show typing indicator
});
```

#### New Notification
```javascript
socket.on('new_notification', (notification) => {
  // Display notification
});
```

---

## Rate Limiting

- **General Endpoints**: 100 requests per 15 minutes
- **Authentication Endpoints**: 5 requests per 15 minutes
- **File Upload Endpoints**: 10 requests per hour

## File Upload Limits

- **Profile Pictures**: 5 MB
- **Documents**: 50 MB
- **ID Cards**: 10 MB
- **Thesis Files**: 100 MB

## Supported File Types

- **Images**: JPG, PNG, GIF
- **Documents**: PDF, DOC, DOCX
- **Thesis Files**: PDF only

---

**API Version**: 1.0.0  
**Last Updated**: January 2026

For questions or issues, contact the development team.
