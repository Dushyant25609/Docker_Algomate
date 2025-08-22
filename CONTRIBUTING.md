# Contributing to Docker-Algomate

Thank you for your interest in contributing to Docker-Algomate! This document provides guidelines and instructions for contributing to the project.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [How to Contribute](#how-to-contribute)
- [Pull Request Process](#pull-request-process)
- [Coding Standards](#coding-standards)
- [Testing](#testing)
- [Documentation](#documentation)

## 🤝 Code of Conduct

By participating in this project, you agree to abide by our Code of Conduct:

- **Be respectful**: Treat everyone with respect and kindness
- **Be inclusive**: Welcome newcomers and help them learn
- **Be collaborative**: Work together and share knowledge
- **Be constructive**: Provide helpful feedback and suggestions
- **Be professional**: Maintain a professional tone in all interactions

## 🚀 Getting Started

1. **Fork the repository** on GitHub
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/yourusername/Docker-Algomate.git
   cd Docker-Algomate
   ```
3. **Set up the development environment** (see Development Setup below)
4. **Create a new branch** for your feature or bug fix:
   ```bash
   git checkout -b feature/your-feature-name
   ```

## 🛠️ Development Setup

### Prerequisites

- Docker 20.10+
- Docker Compose 2.0+
- Node.js 18+
- Git

### Setup Instructions

1. **Install dependencies**:
   ```bash
   make install
   ```

2. **Start development environment**:
   ```bash
   make dev
   ```

3. **Verify setup**:
   ```bash
   make health
   ```

## 🎯 How to Contribute

### Types of Contributions

We welcome several types of contributions:

- **🐛 Bug fixes**: Fix existing issues
- **✨ New features**: Add new functionality
- **📚 Documentation**: Improve or add documentation
- **🧪 Tests**: Add or improve test coverage
- **🎨 UI/UX improvements**: Enhance user interface and experience
- **⚡ Performance optimizations**: Improve application performance
- **🔧 DevOps improvements**: Enhance Docker, CI/CD, or deployment

### Finding Issues to Work On

1. **Good First Issues**: Look for issues labeled `good first issue`
2. **Help Wanted**: Check issues labeled `help wanted`
3. **Bug Reports**: Fix reported bugs
4. **Feature Requests**: Implement requested features

### Before You Start

1. **Check existing issues** to avoid duplicate work
2. **Comment on the issue** to let others know you're working on it
3. **Ask questions** if you need clarification
4. **Discuss major changes** before implementing them

## 🔄 Pull Request Process

### 1. Prepare Your Changes

```bash
# Create a new branch
git checkout -b feature/your-feature-name

# Make your changes
# ... code, test, document ...

# Run tests
make test

# Run linting
make lint

# Test your changes
make dev
# Test manually at http://localhost:80
```

### 2. Commit Your Changes

Follow conventional commit format:

```bash
git add .
git commit -m "feat: add user profile caching

- Implement Redis caching for user profiles
- Add cache invalidation on profile updates
- Include cache performance metrics

Closes #123"
```

#### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**
```
feat(auth): add GitHub OAuth integration
fix(api): resolve user profile loading issue
docs(readme): update installation instructions
test(backend): add unit tests for user service
```

### 3. Push and Create Pull Request

```bash
# Push your branch
git push origin feature/your-feature-name

# Create pull request on GitHub
# Include detailed description of changes
```

### 4. Pull Request Requirements

Your pull request should:

- [ ] **Have a clear title and description**
- [ ] **Reference related issues** (e.g., "Closes #123")
- [ ] **Include tests** for new functionality
- [ ] **Update documentation** if needed
- [ ] **Pass all CI checks**
- [ ] **Be reviewed** by at least one maintainer

### 5. Review Process

1. **Automated checks** will run (tests, linting, security scans)
2. **Maintainers will review** your code
3. **Address feedback** by making additional commits
4. **Squash and merge** once approved

## 📝 Coding Standards

### Backend (Node.js/TypeScript)

- **Use TypeScript** for type safety
- **Follow ESLint rules** configured in the project
- **Use Prettier** for code formatting
- **Write JSDoc comments** for public APIs
- **Use async/await** instead of callbacks
- **Handle errors properly** with try-catch blocks

```typescript
/**
 * Retrieves user profile with caching
 * @param userId - The user's unique identifier
 * @returns Promise resolving to user profile data
 */
async function getUserProfile(userId: string): Promise<UserProfile> {
  try {
    const cached = await cache.get(`user:${userId}`);
    if (cached) {
      return cached;
    }
    
    const profile = await userService.findById(userId);
    await cache.set(`user:${userId}`, profile, 3600);
    
    return profile;
  } catch (error) {
    logger.error('Failed to get user profile', { userId, error });
    throw new ProfileError('Unable to retrieve user profile');
  }
}
```

### Frontend (React/TypeScript)

- **Use functional components** with hooks
- **Type all props and state** with TypeScript
- **Use Tailwind CSS** for styling
- **Follow React best practices**
- **Use meaningful component names**

```tsx
interface UserCardProps {
  user: User;
  onEdit?: (user: User) => void;
  className?: string;
}

export const UserCard: FC<UserCardProps> = ({ 
  user, 
  onEdit, 
  className = '' 
}) => {
  const handleEditClick = useCallback(() => {
    onEdit?.(user);
  }, [user, onEdit]);

  return (
    <div className={`p-4 border rounded-lg ${className}`}>
      <h3 className="text-lg font-semibold">{user.name}</h3>
      <p className="text-gray-600">{user.email}</p>
      {onEdit && (
        <button 
          onClick={handleEditClick}
          className="mt-2 px-4 py-2 bg-blue-500 text-white rounded"
        >
          Edit
        </button>
      )}
    </div>
  );
};
```

### Docker

- **Use multi-stage builds** for optimization
- **Minimize image layers**
- **Use specific version tags** (not `latest`)
- **Add health checks**
- **Use non-root users** when possible

```dockerfile
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production=false

COPY . .
RUN npm run build

FROM node:18-alpine AS production

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

COPY --from=builder /app/dist ./dist

USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

CMD ["node", "dist/server.js"]
```

## 🧪 Testing

### Running Tests

```bash
# Run all tests
make test

# Run backend tests only
cd backend && npm test

# Run frontend tests only
cd frontend && npm test

# Run tests with coverage
cd backend && npm run test:coverage
cd frontend && npm run test:coverage
```

### Writing Tests

#### Backend Tests

```typescript
import { describe, it, expect, beforeEach } from '@jest/globals';
import { UserService } from '../services/UserService';

describe('UserService', () => {
  let userService: UserService;

  beforeEach(() => {
    userService = new UserService();
  });

  describe('createUser', () => {
    it('should create a new user successfully', async () => {
      const userData = {
        name: 'John Doe',
        email: 'john@example.com',
        username: 'johndoe'
      };

      const user = await userService.createUser(userData);

      expect(user).toBeDefined();
      expect(user.email).toBe(userData.email);
      expect(user.id).toBeDefined();
    });

    it('should throw error for duplicate email', async () => {
      const userData = {
        name: 'John Doe',
        email: 'existing@example.com',
        username: 'johndoe'
      };

      await expect(userService.createUser(userData))
        .rejects
        .toThrow('Email already exists');
    });
  });
});
```

#### Frontend Tests

```tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { UserCard } from '../UserCard';

describe('UserCard', () => {
  const mockUser = {
    id: '1',
    name: 'John Doe',
    email: 'john@example.com',
    username: 'johndoe'
  };

  it('renders user information correctly', () => {
    render(<UserCard user={mockUser} />);
    
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('john@example.com')).toBeInTheDocument();
  });

  it('calls onEdit when edit button is clicked', () => {
    const onEdit = jest.fn();
    render(<UserCard user={mockUser} onEdit={onEdit} />);
    
    const editButton = screen.getByText('Edit');
    fireEvent.click(editButton);
    
    expect(onEdit).toHaveBeenCalledWith(mockUser);
  });
});
```

## 📚 Documentation

### Code Documentation

- **Write clear comments** for complex logic
- **Document public APIs** with JSDoc
- **Keep README files updated**
- **Add inline documentation** for configuration

### Documentation Updates

When making changes, update relevant documentation:

- **README.md**: For setup or usage changes
- **DOCKER_SETUP_GUIDE.md**: For Docker-related changes
- **API documentation**: For API changes
- **Code comments**: For implementation changes

### Documentation Style

- **Use clear, simple language**
- **Include code examples**
- **Provide step-by-step instructions**
- **Use proper markdown formatting**
- **Add screenshots** for UI changes

## 🎖️ Recognition

Contributors are recognized in several ways:

- **Contributors list** in README.md
- **Release notes** mention significant contributions
- **GitHub contributor statistics**
- **Special mentions** in project announcements

## ❓ Questions and Support

- **GitHub Issues**: For bug reports and feature requests
- **GitHub Discussions**: For questions and general discussion
- **Email**: For private inquiries (if provided)

## 📜 License

By contributing to Docker-Algomate, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to Docker-Algomate! 🚀
