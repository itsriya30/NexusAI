# Contributing to NexusAI

Thank you for your interest in contributing to NexusAI! This document provides guidelines for contributing to the project.

## 🚀 Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/yourusername/NexusAI.git`
3. Create a new branch: `git checkout -b feature/your-feature-name`
4. Make your changes
5. Test your changes
6. Commit your changes: `git commit -m 'Add some feature'`
7. Push to the branch: `git push origin feature/your-feature-name`
8. Submit a pull request

## 🛠️ Development Setup

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- API keys for Gemini Pro and Groq

### Installation
```bash
# Backend setup
cd backend
npm install
cp .env.example .env
# Edit .env with your API keys
npm run seed
npm start

# Frontend setup
cd nexusai
npm install
npm start
```

## 📝 Code Style

- Use ES6+ features
- Follow existing code formatting
- Add comments for complex logic
- Use meaningful variable names
- Keep functions small and focused

## 🧪 Testing

Before submitting a PR:
```bash
# Test backend
cd backend
node test-mongodb.js
node test-ai.js

# Test frontend
cd nexusai
npm test

# Test full system
curl http://localhost:5000/api/health
```

## 📋 Pull Request Guidelines

1. **Clear Description**: Explain what your PR does and why
2. **Small Changes**: Keep PRs focused on a single feature/fix
3. **Test Coverage**: Ensure your changes are tested
4. **Documentation**: Update README if needed
5. **No Breaking Changes**: Unless discussed in an issue first

## 🐛 Bug Reports

When reporting bugs, please include:
- Steps to reproduce
- Expected behavior
- Actual behavior
- Environment details (OS, Node version, etc.)
- Screenshots if applicable

## 💡 Feature Requests

For new features:
- Open an issue first to discuss
- Explain the use case
- Consider implementation complexity
- Be open to feedback and alternatives

## 🏗️ Architecture Guidelines

### Frontend (React)
- Use functional components with hooks
- Keep components small and reusable
- Use Tailwind for styling
- Handle loading and error states

### Backend (Node.js)
- Organize routes in separate files
- Use middleware for common functionality
- Handle errors gracefully
- Add input validation

### Database (MongoDB)
- Use proper schemas with validation
- Add indexes for performance
- Handle connection failures
- Keep queries efficient

## 🔒 Security

- Never commit API keys or secrets
- Validate all user inputs
- Use environment variables for configuration
- Follow security best practices

## 📚 Documentation

- Update README for new features
- Add inline comments for complex code
- Include examples in API documentation
- Keep documentation up to date

## 🤝 Code of Conduct

- Be respectful and inclusive
- Help others learn and grow
- Focus on constructive feedback
- Celebrate contributions of all sizes

## 🏷️ Commit Messages

Use clear, descriptive commit messages:
```
feat: add new consensus algorithm
fix: resolve database connection issue
docs: update API documentation
style: fix code formatting
refactor: simplify workflow executor
test: add unit tests for conflict detector
```

## 📞 Questions?

- Open an issue for technical questions
- Check existing issues and PRs first
- Be patient and respectful

Thank you for contributing to NexusAI! 🚀