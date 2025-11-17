#  SECURITY.md

## Vulnerability Reporting

If you find a security vulnerability, please DO NOT publish it in a public issue. Instead, send a private email to the project maintainer.

## Implemented Security Practices

### 1. Credentials Management

**Environment Variables**: All sensitive credentials are stored in `.env` files
**Git Ignore**: `.env` files are excluded from version control
**Templates**: `.env.example` is provided without sensitive data

### 2. Pre-Commit Validation

Before committing, verify:

```bash
# Make sure .env does NOT appear in the list
git status

# Check the content you're about to upload
git diff

# If you see credentials, DO NOT commit
```

### 3. What to NEVER Upload to Git

 `.env` files with real credentials
 , API Tokens
 , Client Secrets
 , Passwords
 , Private keys
 , Configuration files with sensitive data

### 4. If You Accidentally Uploaded Credentials

**IMMEDIATE ACTION REQUIRED:**

1. **Regenerate ALL compromised credentials**
   - Spotify: Regenerate Client Secret in the Dashboard
   - Hugging Face: Revoke and create new token

2. **Clean up Git history:**
   ```bash
   # Option 1: BFG Repo-Cleaner (recommended)
   bfg --delete-files .env
   
   # Option 2: git filter-branch
   git filter-branch --force --index-filter \
     "git rm --cached --ignore-unmatch backend/.env" \
     --prune-empty --tag-name-filter cat -- --all
   
   # Force push (careful, rewrites history)
   git push origin --force --all
   ```

3. **Notify collaborators** to do `git pull --rebase`

### 5. CORS Configuration

The backend has CORS configured for specific origins:

```python
allow_origins=["http://localhost:5173", "http://192.168.0.10:5173"]
```

**In production**: Update these origins to your real domain.

### 6. Rate Limiting

Consider adding rate limiting to protect the APIs:

```bash
pip install slowapi
```

### 7. HTTPS in Production

⚠️ **IMPORTANT**: In production, ALWAYS use HTTPS to:
- Protect communications
- Avoid man-in-the-middle attacks
- Comply with API terms of service

### 8. Dependencies

Keep dependencies updated:

```bash
# Backend
pip list --outdated

# Frontend
npm outdated
```

### 9. Logs

The current code prints debug information to console. **In production**:
- Use an appropriate logging system
- DO NOT log credentials
- Filter sensitive information

### 10. Security Checklist

Before deploying to production:

- [ ] All credentials are in environment variables
- [ ] `.env` is in `.gitignore`
- [ ] HTTPS is enabled
- [ ] CORS is configured for specific domains
- [ ] Rate limiting is implemented
- [ ] Logs don't contain sensitive information
- [ ] Dependencies are updated
- [ ] API policies have been reviewed

## Third-Party API Policies

### Spotify API
- Read: [Spotify Developer Terms](https://developer.spotify.com/terms)
- Limits: ~180 requests/minute

### Hugging Face
- Read: [HuggingFace Terms](https://huggingface.co/terms-of-service)
- Consider rate limiting based on your plan

## Maintenance

Review this document regularly and update security practices as needed.

---

**Last updated**: November 2025

