# Changelog

All notable changes to ThesisFlow will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-01-25

### 🎉 Initial Release

Complete thesis management system with all core features implemented.

### Added

#### Authentication & User Management
- User registration for students, supervisors, and coordinators
- JWT-based authentication system
- Login/logout functionality
- Profile management (bio, interests, skills, topics)
- Profile picture upload with Cloudinary
- Password hashing with bcryptjs
- Role-based access control (RBAC)

#### Supervisor Discovery
- Search supervisors by name, department, or topics
- Filter by availability status
- Wishlist system (add/remove supervisors)
- Wishlist limit of 10 supervisors per student
- Supervisor insights (wishlist count visibility)

#### Thesis Group Management
- Create thesis groups with name and topic
- Topic status tracking (interested field, exploring, finalized)
- Add/remove group members
- Role assignment (leader, writer, analyst, coder, researcher)
- Group status tracking (forming, active, completed, inactive)
- Semester and category classification

#### Request System
- Send supervisor requests with custom messages
- Send group join requests
- Accept/reject requests with notifications
- View sent and received requests
- Automatic group updates on request acceptance

#### Document Management
- Upload documents (proposal, mid report, final report, other)
- Cloudinary storage integration
- Document review system for supervisors
- Approve/reject documents with comments
- Document status tracking
- Auto-update group status on approvals

#### Meeting Scheduling
- Schedule one-on-one and group meetings
- Set date, time, duration, and location
- Add meeting agenda and Zoom/Meet links
- Accept/reject meeting requests
- Mark meetings as completed
- Add post-meeting notes

#### Real-time Chat
- Socket.io-powered instant messaging
- Private one-on-one chat
- Group chat for thesis teams
- Typing indicators
- Read receipts
- Message history
- Conversation list with unread counts

#### Task Board
- Kanban-style task management
- Customizable columns (To Do, In Progress, Done)
- Drag-and-drop task movement
- Task assignment to group members
- Due dates and priority levels
- Task descriptions and comments

#### Notifications System
- Real-time notifications via Socket.io
- Notification types:
  - New messages
  - Meeting requests and updates
  - Document reviews and approvals
  - Task assignments
  - Defence scheduling
  - Certificate generation
  - Request acceptances/rejections
- Mark as read functionality
- Notification history

#### Announcements
- System-wide announcement board
- Priority levels (low, medium, high, urgent)
- Target audience selection (all, students, supervisors)
- Category classification (general, thesis, defence, procedure)
- Expiry date for auto-hiding
- Coordinator-only creation and management

#### Verification System
- Student/supervisor verification requests
- ID card upload (front and back)
- Coordinator approval/rejection
- Verification status tracking
- Bulk verification management

#### Thesis Procedures
- Step-by-step thesis process guide
- Requirements list for each step
- Deadline information
- Downloadable forms
- Coordinator management

#### Thesis Repository
- Digital library of completed theses
- Full-text search by title and keywords
- Filter by category, year, and semester
- Submit completed theses with abstract
- Coordinator approval workflow
- Public repository access
- Download tracking

#### Defence Panel
- Schedule thesis defences
- Assign panel members (chair, member, external)
- Set defence date, time, and location
- Submit defence results with scores
- Individual examiner feedback
- Overall grade calculation
- Auto-generate certificates on completion

#### Certificate Generation
- Automatic PDF certificate generation
- Unique certificate ID with UUID
- QR code integration for verification
- Student information and thesis details
- Supervisor and panel information
- Grade and defence date
- Cloudinary-hosted certificates
- Public verification page
- Certificate revocation capability

#### Coordinator Dashboard
- System statistics overview
- User counts by role
- Group statistics by status
- Pending verification count
- Recent activity feed
- Quick action buttons

### Technical Features

#### Backend
- Express.js v5 server
- MongoDB with Mongoose ODM
- Socket.io for real-time communication
- Cloudinary file storage
- Multer file upload handling
- PDFKit for certificate generation
- QRCode library for verification codes
- CORS configuration
- JWT authentication middleware
- Role-based middleware

#### Frontend
- React 19 with Vite build tool
- React Router v7 (declarative mode)
- Axios HTTP client
- Socket.io-client for real-time
- Tailwind CSS v4 for styling
- React Icons for UI icons
- Context API for global state
- Protected routes

#### Database
- 14 MongoDB collections
- Proper indexing for performance
- Full-text search indexes
- Relationship management
- Data validation schemas

#### Security
- Password hashing with bcrypt
- JWT token authentication
- CORS protection
- File upload validation
- Role-based authorization
- Input sanitization

### Documentation
- Complete README.md
- Detailed API documentation
- Setup guide
- Deployment guide
- Architecture documentation
- Feature documentation
- Contributing guidelines
- MIT License

---

## [Unreleased]

### Planned Features

#### Phase 2
- Email notification system
- SMS alerts for critical updates
- Advanced search filters
- Export reports to Excel/PDF
- Rich text editor for documents
- File attachments in chat
- Video conferencing integration
- Basic plagiarism detection

#### Phase 3
- AI-powered supervisor matching
- Automated thesis review suggestions
- Blockchain certificate verification
- Multi-language support (Bengali, English)
- Integration with university LMS
- Advanced analytics dashboard
- Mobile app (React Native)
- Progressive Web App (PWA)

---

## Version History

### [1.0.0] - 2026-01-25
- Initial production release
- All core features implemented
- Complete documentation
- Production-ready deployment

---

## Breaking Changes

None (initial release)

---

## Deprecations

None (initial release)

---

## Known Issues

None critical. Minor issues tracked in GitHub Issues.

---

## Migration Guide

Not applicable (initial release)

---

## Contributors

- ThesisFlow Development Team

---

## Support

For questions or issues:
- Check documentation
- Review [GitHub Issues](https://github.com/YOUR_REPO/issues)
- Contact development team

---

**Last Updated**: January 2026
