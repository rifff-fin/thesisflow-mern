# ThesisFlow Features Documentation

Comprehensive feature documentation for ThesisFlow thesis management system.

## Table of Contents

- [Overview](#overview)
- [User Roles](#user-roles)
- [Core Features](#core-features)
- [Student Features](#student-features)
- [Supervisor Features](#supervisor-features)
- [Coordinator Features](#coordinator-features)
- [Feature Roadmap](#feature-roadmap)

---

## Overview

ThesisFlow provides a complete digital platform for managing the entire thesis lifecycle, from supervisor discovery to certificate generation. The system supports three user roles with distinct permissions and workflows.

---

## User Roles

### Student
Primary users who manage their thesis journey from start to completion.

**Capabilities:**
- Search and wishlist supervisors
- Form and join thesis groups
- Submit documents for review
- Schedule meetings with supervisors
- Participate in real-time chat
- Manage tasks in Kanban board
- View notifications and announcements
- Download certificates upon completion

### Supervisor
Faculty members who guide students through their thesis process.

**Capabilities:**
- Accept/reject student requests
- Review and approve documents
- Provide feedback on submissions
- Schedule meetings with students
- Monitor group progress
- Submit defence results
- All student capabilities

### Coordinator
Administrative users with full system access.

**Capabilities:**
- Verify user accounts
- Create system announcements
- Manage thesis procedures
- Approve repository submissions
- Schedule defence panels
- Generate certificates
- View system analytics
- All supervisor capabilities

---

## Core Features

### 1. User Management

#### Registration & Authentication
- **User Registration**: Students and supervisors can self-register
- **Role Selection**: Choose appropriate role during registration
- **Email Validation**: Valid email required
- **Password Security**: Minimum 6 characters, bcrypt hashing
- **JWT Authentication**: Secure token-based authentication
- **Session Management**: Automatic token refresh

#### Profile Management
- **Profile Creation**: Complete profile with bio, interests, skills
- **Profile Picture Upload**: Cloudinary-hosted profile images
- **Department Selection**: Choose academic department
- **Student ID**: For students
- **Research Topics**: For supervisors
- **Availability Status**: For supervisors (available, limited, unavailable)
- **Max Supervisees**: Set supervision capacity

**Screenshots:**
```
[Login Page] → [Register Page] → [Profile Setup]
```

**User Flow:**
```
Register → Email Verification Request → Coordinator Approval → Login → Profile Setup
```

---

### 2. Supervisor Discovery

#### Search & Filter
- **Keyword Search**: Search by name, topics, or interests
- **Department Filter**: Filter by academic department
- **Availability Filter**: Show only available supervisors
- **Topic Matching**: Find supervisors by research area
- **Advanced Filters**: Combine multiple criteria

#### Supervisor Cards
- Profile picture and name
- Department and topics
- Bio and research interests
- Current supervisee count
- Availability status
- Wishlist button

#### Wishlist System
- **Add to Wishlist**: Save favorite supervisors
- **Remove from Wishlist**: Unsave supervisors
- **Wishlist Limit**: Maximum 10 supervisors
- **Supervisor Insights**: Supervisors see wishlist count
- **Sort & Filter**: Organize wishlist

**Example:**
```
Student searches "Machine Learning" → Views matching supervisors
→ Adds 3 to wishlist → Sends request to top choice
```

---

### 3. Thesis Group Management

#### Group Formation
- **Create Group**: Name, topic, and description
- **Topic Status**: Interested field, Exploring, or Finalized
- **Category Selection**: CSE, EEE, Mathematics, etc.
- **Semester Selection**: Current semester
- **Member Limit**: Maximum 4 members per group

#### Member Management
- **Add Members**: Invite students to join
- **Role Assignment**: Leader, Writer, Analyst, Coder, Researcher
- **Remove Members**: Remove inactive members
- **Update Roles**: Change member responsibilities
- **View Member Profiles**: Access member information

#### Group Information
- Group name and topic
- All members with roles
- Assigned supervisor
- Document submission status
- Meeting history
- Task board access
- Group chat

**Group Lifecycle:**
```
Forming → Active → Proposal → Mid Report → Final Report → Defence → Completed
```

---

### 4. Request System

#### Request Types
1. **Supervisor Requests**: Students request supervision
2. **Group Join Requests**: Students request to join groups

#### Supervisor Request Flow
```
Student → Send Request (with message)
    ↓
Supervisor → Receives Notification
    ↓
Supervisor → Accept or Reject
    ↓
Student → Receives Notification
    ↓
If Accepted → Supervisor assigned to group
```

#### Request Features
- Custom message with request
- View all sent requests
- View all received requests
- Accept/reject with one click
- Automatic group update on acceptance
- Notifications for all parties
- Request history

---

### 5. Document Management

#### Document Types
- **Proposal**: Initial thesis proposal
- **Mid Report**: Progress report
- **Final Report**: Complete thesis document
- **Other**: Additional documents

#### Upload Features
- **File Upload**: Drag-and-drop or browse
- **File Formats**: PDF, DOC, DOCX
- **File Size Limit**: 50 MB
- **Title & Description**: Document metadata
- **Version Control**: Track document versions
- **Cloudinary Storage**: Secure cloud storage

#### Review Process
```
Student → Upload Document
    ↓
Supervisor → Receives Notification
    ↓
Supervisor → Reviews Document
    ↓
Supervisor → Approve/Reject with Comments
    ↓
Student → Receives Notification
    ↓
Group Status → Auto-updated
```

#### Review Features
- **Status Tracking**: Pending, Approved, Rejected
- **Comments System**: Detailed feedback
- **Re-submission**: Upload new version if rejected
- **Download**: Download submitted documents
- **History**: View all document versions
- **Auto-notifications**: All parties notified

---

### 6. Meeting Scheduling

#### Meeting Types
- **One-on-One**: Student and supervisor
- **Group Meeting**: Entire group and supervisor

#### Scheduling Features
- **Date & Time Selection**: Pick meeting schedule
- **Duration**: Set meeting length
- **Location**: Physical or online
- **Meeting Link**: Zoom/Google Meet URL
- **Agenda**: Meeting purpose and topics
- **Participants**: Select attendees
- **Recurring**: Schedule series (future feature)

#### Meeting Management
- **View Meetings**: Calendar view of all meetings
- **Accept/Reject**: Respond to meeting requests
- **Reschedule**: Change meeting time
- **Cancel**: Cancel scheduled meetings
- **Add Notes**: Post-meeting notes
- **Mark Complete**: Update meeting status
- **Attendance**: Track who attended

**Meeting Flow:**
```
Supervisor → Schedule Meeting
    ↓
Students → Receive Notification
    ↓
Students → Accept/Reject
    ↓
Meeting → Auto-added to calendar
    ↓
After Meeting → Add notes and mark complete
```

---

### 7. Real-time Chat

#### Chat Types
- **Private Chat**: One-on-one messaging
- **Group Chat**: Team communication

#### Chat Features
- **Instant Messaging**: Real-time message delivery
- **Socket.io Powered**: WebSocket technology
- **Message History**: View past conversations
- **Typing Indicators**: See when someone is typing
- **Read Receipts**: Know when messages are read
- **Online Status**: See who's online
- **Emoji Support**: Express with emojis
- **File Sharing**: Share files in chat (future)

#### Conversation List
- All active conversations
- Unread message count
- Last message preview
- Timestamp
- Sort by recent activity

**Chat Interface:**
```
[Conversation List] | [Active Chat]
- User 1 (3)       | Messages...
- User 2 (0)       | [Type message...]
- Group A (5)      |
```

---

### 8. Task Board (Kanban)

#### Board Structure
- **Columns**: To Do, In Progress, Done (customizable)
- **Cards**: Individual tasks
- **Drag-and-Drop**: Move tasks between columns
- **Group-level**: One board per group

#### Task Features
- **Title & Description**: Task details
- **Assignee**: Assign to group member
- **Due Date**: Set deadline
- **Priority**: Low, Medium, High
- **Status**: Column position
- **Comments**: Task discussion
- **Attachments**: Add files (future)
- **Labels**: Categorize tasks (future)

#### Task Management
- **Create Task**: Add new task to any column
- **Edit Task**: Update task details
- **Delete Task**: Remove completed tasks
- **Filter Tasks**: By assignee or priority
- **Sort Tasks**: By date or priority

**Board Example:**
```
┌─────────────┬──────────────┬──────────┐
│   To Do     │  In Progress │   Done   │
├─────────────┼──────────────┼──────────┤
│ Research    │ Write Intro  │ Proposal │
│ Literature  │              │ Approved │
│ (High)      │ (Medium)     │          │
└─────────────┴──────────────┴──────────┘
```

---

### 9. Notifications System

#### Notification Types
- New messages (private and group)
- Meeting requests and updates
- Document reviews and approvals
- Task assignments
- Defence scheduling
- Certificate generation
- Request acceptances/rejections
- System announcements

#### Notification Features
- **Real-time Delivery**: Instant Socket.io updates
- **Notification Bell**: Unread count indicator
- **Dropdown List**: View recent notifications
- **Mark as Read**: Individual or bulk
- **Click to Navigate**: Go to related content
- **Filter**: By type or read status
- **History**: View all past notifications

**Notification Format:**
```
[Icon] Title
       Message
       [Time] [Link]
```

---

### 10. Announcements

#### Announcement Types
- **General**: System-wide updates
- **Thesis**: Thesis-related news
- **Defence**: Defence schedules
- **Procedure**: Process updates

#### Announcement Features
- **Priority Levels**: Low, Medium, High, Urgent
- **Target Audience**: All, Students, Supervisors, or specific roles
- **Expiry Date**: Auto-hide after expiration
- **Rich Content**: Formatted text and links
- **Pin Important**: Keep critical announcements at top

#### Coordinator Capabilities
- Create announcements
- Edit existing announcements
- Delete announcements
- Set priority and audience
- Schedule announcements (future)

**Announcement Board:**
```
┌─────────────────────────────────────┐
│ 🔴 [URGENT] Thesis Deadline Extended│
│ 📅 Posted: Jan 20, 2026            │
│ 📝 The submission deadline...       │
└─────────────────────────────────────┘
```

---

## Student Features

### 1. Verification Request

Submit account verification to access full features.

**Process:**
1. Upload ID card (front and back)
2. Provide additional information
3. Submit for coordinator review
4. Receive approval/rejection
5. Gain full system access

---

### 2. Dashboard

Personalized dashboard showing:
- Group information
- Upcoming meetings
- Recent notifications
- Task summary
- Document status
- Quick actions

---

### 3. Search & Browse

- Search supervisors by topic
- Browse all groups
- View thesis repository
- Read announcements
- Check thesis procedures

---

## Supervisor Features

### 1. Supervisee Management

- View all supervised groups
- Monitor group progress
- Track document submissions
- Check meeting schedules

### 2. Document Review

- Review submitted documents
- Provide detailed feedback
- Approve or reject submissions
- Track revision history

### 3. Defence Scheduling

- Schedule thesis defence
- Select defence date and location
- Assign panel members (with coordinator)
- Submit defence results

---

## Coordinator Features

### 1. Verification Management

**View Verification Requests:**
- List of pending verifications
- Student information
- Uploaded ID cards
- Additional details

**Approve/Reject:**
- One-click approval
- Provide rejection reason
- Automatic user notification
- Update verification status

---

### 2. System Administration

#### User Management
- View all users
- Filter by role and status
- Verify accounts in bulk
- View user statistics

#### Group Management
- View all thesis groups
- Assign coordinators to groups
- Monitor group progress
- Track completion rates

---

### 3. Thesis Procedures

**Create Procedure Guide:**
- Step-by-step instructions
- Requirements list
- Deadline information
- Downloadable forms

**Procedure Steps Example:**
1. Group Formation (Week 1-2)
2. Supervisor Selection (Week 3-4)
3. Proposal Submission (Week 5)
4. Mid Report (Week 8-9)
5. Final Report (Week 15)
6. Defence (Week 16-17)

---

### 4. Thesis Repository

**Submit to Repository:**
- Students submit completed theses
- Include abstract and keywords
- Category and year selection
- PDF file upload

**Coordinator Approval:**
- Review submissions
- Approve/reject with reason
- Public repository access
- Download tracking

**Repository Features:**
- Full-text search
- Filter by category, year, semester
- Download completed theses
- View download statistics
- Citation information

---

### 5. Defence Panel Management

**Schedule Defence:**
- Select thesis group
- Set date, time, location
- Assign panel members
- Define examiner roles (Chair, Member, External)

**Panel Members:**
- Supervisor (automatic)
- Additional examiners
- External examiner (optional)
- Role assignment

**Submit Results:**
- Each examiner submits score
- Individual feedback
- Overall grade calculation
- Group completion status

---

### 6. Certificate Generation

**Automatic Generation:**
- Triggered after defence completion
- One certificate per student
- Unique certificate ID
- PDF certificate with QR code

**Certificate Features:**
- Student information
- Thesis title
- Supervisor name
- Grade and date
- QR code for verification
- Cloudinary-hosted PDF
- Download capability

**Verification:**
- Public verification page
- Scan QR code to verify
- Check certificate validity
- View certificate details

**Certificate Management:**
- View all certificates
- Revoke if necessary
- Provide revocation reason
- Re-generate if needed

---

### 7. Coordinator Dashboard

**Statistics Overview:**
- Total users (students, supervisors)
- Total groups (by status)
- Pending verifications
- Completed defences
- Generated certificates

**Recent Activity:**
- New registrations
- Group formations
- Document submissions
- Defence schedules
- Certificate generations

**Quick Actions:**
- Verify pending users
- Create announcement
- Schedule defence
- Generate certificate
- View reports

---

## Feature Roadmap

### Phase 1 (Completed) ✅
- User authentication
- Profile management
- Supervisor search and wishlist
- Group management
- Request system
- Document upload and review
- Meeting scheduling
- Real-time chat
- Task board
- Notifications
- Announcements
- Verification system
- Thesis procedures
- Thesis repository
- Defence panels
- Certificate generation

### Phase 2 (Planned) 🔄
- Email notifications
- SMS alerts
- Advanced search filters
- Export to Excel/PDF
- Rich text editor for documents
- File attachments in chat
- Video conferencing integration
- Plagiarism checker
- Mobile app (React Native)

### Phase 3 (Future) 🚀
- AI-powered supervisor matching
- Automated thesis review
- Blockchain certificates
- Multi-language support
- Integration with university LMS
- Advanced analytics dashboard
- Automated report generation
- Student progress tracking

---

## Feature Comparison

| Feature | Student | Supervisor | Coordinator |
|---------|---------|------------|-------------|
| Profile Management | ✅ | ✅ | ✅ |
| Supervisor Search | ✅ | ❌ | ✅ |
| Wishlist | ✅ | ❌ | ❌ |
| Create Groups | ✅ | ❌ | ✅ |
| Send Requests | ✅ | ❌ | ❌ |
| Accept Requests | ❌ | ✅ | ✅ |
| Upload Documents | ✅ | ❌ | ✅ |
| Review Documents | ❌ | ✅ | ✅ |
| Schedule Meetings | ❌ | ✅ | ✅ |
| Real-time Chat | ✅ | ✅ | ✅ |
| Task Board | ✅ | ✅ | ✅ |
| Notifications | ✅ | ✅ | ✅ |
| View Announcements | ✅ | ✅ | ✅ |
| Create Announcements | ❌ | ❌ | ✅ |
| Submit Verification | ✅ | ✅ | ❌ |
| Approve Verification | ❌ | ❌ | ✅ |
| View Repository | ✅ | ✅ | ✅ |
| Submit to Repository | ✅ | ❌ | ❌ |
| Approve Repository | ❌ | ❌ | ✅ |
| Schedule Defence | ❌ | ✅ | ✅ |
| Submit Results | ❌ | ✅ | ✅ |
| Generate Certificate | ❌ | ❌ | ✅ |
| Download Certificate | ✅ | ❌ | ✅ |
| System Analytics | ❌ | ❌ | ✅ |

---

**Last Updated**: January 2026  
**Version**: 1.0.0

For feature requests or questions, contact the development team.
