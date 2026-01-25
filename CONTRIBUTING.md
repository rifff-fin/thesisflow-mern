# Contributing to ThesisFlow

Thank you for your interest in contributing to ThesisFlow! This document provides guidelines and instructions for contributing to the project.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)
- [Bug Reports](#bug-reports)
- [Feature Requests](#feature-requests)
- [Development Setup](#development-setup)

---

## Code of Conduct

### Our Pledge

We are committed to providing a welcoming and inclusive experience for everyone. We expect all contributors to:

- Use welcoming and inclusive language
- Be respectful of differing viewpoints
- Accept constructive criticism gracefully
- Focus on what is best for the community
- Show empathy towards other community members

### Unacceptable Behavior

- Harassment or discriminatory language
- Trolling or insulting comments
- Public or private harassment
- Publishing others' private information
- Other conduct inappropriate in a professional setting

---

## Getting Started

### Prerequisites

Before contributing, ensure you have:

- Node.js v20 or higher
- MongoDB (local or Atlas)
- Git installed
- Code editor (VS Code recommended)
- Basic knowledge of MERN stack

### Fork and Clone

1. **Fork the repository** on GitHub

2. **Clone your fork**:
   ```bash
   git clone https://github.com/YOUR_USERNAME/ThesisFlow.git
   cd ThesisFlow
   ```

3. **Add upstream remote**:
   ```bash
   git remote add upstream https://github.com/ORIGINAL_OWNER/ThesisFlow.git
   ```

4. **Keep your fork synced**:
   ```bash
   git fetch upstream
   git checkout main
   git merge upstream/main
   ```

---

## Development Workflow

### 1. Create a Branch

Always create a new branch for your work:

```bash
git checkout -b feature/your-feature-name
```

**Branch Naming Convention:**
- `feature/` - New features (e.g., `feature/add-email-notifications`)
- `fix/` - Bug fixes (e.g., `fix/login-validation`)
- `docs/` - Documentation updates (e.g., `docs/update-api-guide`)
- `refactor/` - Code refactoring (e.g., `refactor/user-controller`)
- `test/` - Adding tests (e.g., `test/add-auth-tests`)

### 2. Make Your Changes

- Write clean, readable code
- Follow existing code style
- Add comments for complex logic
- Update documentation if needed

### 3. Test Your Changes

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test

# Manual testing
npm run dev
```

### 4. Commit Your Changes

```bash
git add .
git commit -m "feat: add email notification feature"
```

### 5. Push to Your Fork

```bash
git push origin feature/your-feature-name
```

### 6. Create Pull Request

- Go to your fork on GitHub
- Click "New Pull Request"
- Select your branch
- Fill in PR template
- Submit for review

---

## Coding Standards

### JavaScript/Node.js

```javascript
// Use const/let, not var
const API_URL = 'http://localhost:5000';
let userData = null;

// Use arrow functions
const getUserData = (userId) => {
  return User.findById(userId);
};

// Use async/await over callbacks
const fetchData = async () => {
  try {
    const data = await api.get('/data');
    return data;
  } catch (error) {
    console.error('Error:', error);
  }
};

// Meaningful variable names
const userProfile = await fetchUserProfile(userId);
const isValidEmail = validateEmail(email);

// Add JSDoc comments for functions
/**
 * Validates user credentials
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<Object>} User object with token
 */
const validateCredentials = async (email, password) => {
  // Implementation
};
```

### React/JSX

```jsx
// Use functional components with hooks
import React, { useState, useEffect } from 'react';

const UserProfile = ({ userId }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUser();
  }, [userId]);

  const fetchUser = async () => {
    try {
      const data = await api.getUser(userId);
      setUser(data);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="user-profile">
      <h2>{user.name}</h2>
      <p>{user.email}</p>
    </div>
  );
};

export default UserProfile;
```

### CSS/Styling

```css
/* Use meaningful class names */
.user-profile-container {
  display: flex;
  flex-direction: column;
  padding: 1rem;
}

/* Follow BEM naming convention */
.card__header {
  font-size: 1.5rem;
  font-weight: bold;
}

.button--primary {
  background-color: var(--primary-color);
  color: white;
}

/* Use CSS variables for theming */
:root {
  --primary-color: #3b82f6;
  --secondary-color: #10b981;
  --text-color: #1f2937;
}
```

### File Organization

```
backend/
├── config/          # Configuration files
├── controllers/     # Route controllers
├── middleware/      # Custom middleware
├── models/          # Database models
├── routes/          # API routes
├── utils/           # Utility functions
└── server.js        # Entry point

frontend/
├── src/
│   ├── components/  # Reusable components
│   ├── pages/       # Page components
│   ├── context/     # React context
│   ├── utils/       # Utility functions
│   └── App.jsx      # Main app component
```

---

## Commit Guidelines

### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, no logic change)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

### Examples

```bash
# Good commit messages
feat(auth): add password reset functionality
fix(groups): resolve member removal bug
docs(api): update endpoint documentation
refactor(profile): optimize user data fetching
test(chat): add socket.io connection tests

# Bad commit messages
fixed stuff
update
changes
work in progress
```

### Detailed Example

```
feat(notifications): add real-time push notifications

- Implement Socket.io event listeners
- Create notification bell component
- Add notification counter badge
- Store notifications in database

Closes #123
```

---

## Pull Request Process

### Before Submitting

- ✅ Code follows project style guidelines
- ✅ All tests pass
- ✅ Documentation updated if needed
- ✅ No console.log or debugging code
- ✅ Branch is up to date with main
- ✅ Meaningful commit messages

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Related Issue
Closes #issue_number

## Testing
- [ ] Unit tests added/updated
- [ ] Manual testing completed
- [ ] All tests passing

## Screenshots (if applicable)
Add screenshots here

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] No new warnings generated
```

### Review Process

1. **Automated Checks**: CI/CD pipeline runs tests
2. **Code Review**: Maintainers review your code
3. **Feedback**: Address review comments
4. **Approval**: After approval, PR will be merged
5. **Cleanup**: Delete your feature branch

---

## Bug Reports

### Before Reporting

1. Check if bug already reported
2. Try reproducing on latest version
3. Gather relevant information

### Bug Report Template

```markdown
**Describe the Bug**
Clear description of the bug

**To Reproduce**
Steps to reproduce:
1. Go to '...'
2. Click on '...'
3. See error

**Expected Behavior**
What should happen

**Screenshots**
If applicable, add screenshots

**Environment:**
- OS: [e.g., Windows 10]
- Browser: [e.g., Chrome 120]
- Node Version: [e.g., 20.0.0]
- ThesisFlow Version: [e.g., 1.0.0]

**Additional Context**
Any other relevant information
```

### Submit Bug Report

1. Go to [Issues](https://github.com/YOUR_REPO/issues)
2. Click "New Issue"
3. Select "Bug Report" template
4. Fill in details
5. Submit

---

## Feature Requests

### Feature Request Template

```markdown
**Feature Description**
Clear description of the feature

**Problem Statement**
What problem does this solve?

**Proposed Solution**
How should it work?

**Alternatives Considered**
Other solutions you've thought about

**Additional Context**
Screenshots, mockups, or examples

**Priority**
- [ ] Low
- [ ] Medium
- [ ] High
- [ ] Critical
```

---

## Development Setup

### Backend Setup

```bash
cd backend
npm install

# Create .env file
cp .env.example .env
# Edit .env with your configuration

# Start development server
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install

# Create .env file
cp .env.example .env
# Edit .env with your configuration

# Start development server
npm run dev
```

### Database Setup

```bash
# Start MongoDB locally
mongod

# Or use MongoDB Atlas
# Update MONGODB_URI in backend/.env
```

### Create Coordinator Account

```bash
cd backend
node create-coordinator.js
```

---

## Testing Guidelines

### Unit Tests

```javascript
// Example test file: backend/tests/auth.test.js
const request = require('supertest');
const app = require('../server');

describe('Auth Endpoints', () => {
  test('POST /api/auth/register - should register new user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        role: 'student'
      });
    
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('token');
  });
});
```

### Integration Tests

Test complete workflows:
- User registration → verification → login
- Group creation → member addition → document upload
- Meeting scheduling → notification → acceptance

### Manual Testing Checklist

- [ ] Register new user
- [ ] Login functionality
- [ ] Profile updates
- [ ] Search and filter
- [ ] Group operations
- [ ] Document upload
- [ ] Real-time chat
- [ ] Notifications
- [ ] Certificate generation

---

## Code Review Guidelines

### For Reviewers

- Be constructive and respectful
- Explain reasoning for changes
- Suggest improvements, don't demand
- Approve when standards are met

### For Contributors

- Respond to feedback professionally
- Ask for clarification if needed
- Make requested changes promptly
- Thank reviewers for their time

---

## Documentation

### When to Update Documentation

- Adding new features
- Changing API endpoints
- Updating environment variables
- Modifying database schema
- Changing deployment process

### Documentation Files

- `README.md` - Project overview
- `API_DOCUMENTATION.md` - API reference
- `DEPLOYMENT_GUIDE.md` - Deployment instructions
- `ARCHITECTURE.md` - System architecture
- Code comments - Inline documentation

---

## Questions?

- Check existing documentation
- Search closed issues
- Ask in discussions
- Contact maintainers

---

## Recognition

Contributors will be recognized in:
- README.md contributors section
- Release notes
- Project credits

---

**Thank you for contributing to ThesisFlow!**

Together, we're building a better thesis management system for everyone.

---

**Last Updated**: January 2026  
**Version**: 1.0.0
