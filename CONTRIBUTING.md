# Contributing Guide

Thank you for your interest in contributing to RITHMA! This document will guide you through the process.

## Before You Start

1. Read the [README.md](README.md)
2. Review the [SECURITY.md](SECURITY.md)
3. Familiarize yourself with the code of conduct

## Development Environment Setup

### 1. Fork and Clone

```bash
# Fork the repository on GitHub
git clone https://github.com/Chillipeeper1/RITHMA.git
cd RITHMA
```

### 2. Configure Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
cp .env.example .env
# Edit .env with your credentials
```

### 3. Configure Frontend

```bash
cd frontend
npm install
```

## Git Workflow

### Create a Branch

```bash
# Update main
git checkout main
git pull origin main

# Create your branch
git checkout -b feature/descriptive-name
# or
git checkout -b fix/bug-description
```

### Make Commits

```bash
# Add files
git add .

# Commit with descriptive message
git commit -m "feat: Clear description of the change"
```

**Commit message convention:**
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `style:` Formatting, missing semicolons, etc.
- `refactor:` Code refactoring
- `test:` Add or fix tests
- `chore:` Maintenance tasks

### ⚠️ IMPORTANT: Security

**BEFORE committing:**

```bash
# Check what files you're about to upload
git status

# NEVER should appear:
# - backend/.env
# - Files with credentials

# Review the content
git diff
```

## Code Standards

### Python (Backend)

- Follow [PEP 8](https://pep8.org/)
- Use descriptive names
- Add docstrings to functions
- Handle errors appropriately

```python
def example_function(parameter: str) -> dict:
    """
    Brief description of the function.
    
    Args:
        parameter (str): Parameter description
        
    Returns:
        dict: Return description
    """
    pass
```

### TypeScript/React (Frontend)

- Use strict TypeScript
- Functional components with hooks
- Component names in PascalCase
- Typed props

```typescript
interface ComponentProps {
  prop1: string;
  prop2: number;
}

const Component: React.FC<ComponentProps> = ({ prop1, prop2 }) => {
  return <div>{prop1}</div>;
};
```

## Testing (Future)

Currently the project doesn't have tests, but testing contributions are welcome!

## Pull Request

### 1. Push to Your Fork

```bash
git push origin feature/your-branch
```

### 2. Create PR on GitHub

- Go to your fork on GitHub
- Click on "Compare & pull request"
- Fill out the template:

```markdown
## Description
Brief description of the changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation

## Checklist
- [ ] Code follows project standards
- [ ] I have reviewed my own code
- [ ] I have updated documentation if necessary
- [ ] I haven't included credentials or sensitive information
- [ ] Changes don't break existing functionality
```

### 3. Review

- Respond to review comments
- Update your PR as needed
- Once approved, it will be merged

## Security

**NEVER include:**
- ❌ API credentials
- ❌ Access tokens
- ❌ Passwords
- ❌ Private keys
- ❌ `.env` files

**If you accidentally committed credentials:**
1. ⚠️ Regenerate ALL credentials immediately
2. Notify the maintainer
3. Clean up Git history

## Ideas to Contribute

- Report and fix bugs
- Add new features
- Improve documentation
- Add tests
- Improve UI/UX
- Translations
- Performance optimizations

## ❓ Questions

If you have questions:
1. Review the README.md
2. Search in existing issues
3. Open a new issue with the "question" label

## Contact

For contribution questions, open an issue on GitHub.

---

Thank you for contributing to RITHMA! 

