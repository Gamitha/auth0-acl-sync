# 🚀 Quick Reference Card

## Installation & Usage

### No Installation (Recommended) ⭐
```bash
npx api-permissions-sync
```

### Local Development
```bash
npm install
npm start
```

## Configuration

### Method 1: .env File
```bash
# Create .env file
AUTH0_DOMAIN=tenant.auth0.com
AUTH0_CLIENT_ID=your-client-id
AUTH0_CLIENT_SECRET=your-secret
AUTH0_API_IDENTIFIER=https://api.example.com

PERMISSION_SOURCE=swagger
SWAGGER_SOURCE=./swagger.json
```

### Method 2: Environment Variables
```bash
AUTH0_DOMAIN=tenant.auth0.com \
AUTH0_CLIENT_ID=abc123 \
AUTH0_CLIENT_SECRET=secret \
AUTH0_API_IDENTIFIER=https://api.example.com \
PERMISSION_SOURCE=swagger \
SWAGGER_SOURCE=./swagger.json \
npx api-permissions-sync
```

## Permission Sources

### Swagger/OpenAPI (Default)
```bash
PERMISSION_SOURCE=swagger
SWAGGER_SOURCE=https://api.example.com/swagger.json
```
or
```bash
SWAGGER_SOURCE=./local-swagger.json
```

### NestJS Decorators
```bash
PERMISSION_SOURCE=nestjs
NESTJS_PROJECT_PATH=./path/to/nestjs/project
```

## Command-Line Options

| Command | Description |
|---------|-------------|
| `--help`, `-h` | Show help message |
| `--version`, `-v` | Show version |
| _(no flags)_ | Run sync process |

## CI/CD Quick Start

### GitHub Actions
```yaml
- name: Sync Auth0 Permissions
  env:
    AUTH0_DOMAIN: ${{ secrets.AUTH0_DOMAIN }}
    AUTH0_CLIENT_ID: ${{ secrets.AUTH0_CLIENT_ID }}
    AUTH0_CLIENT_SECRET: ${{ secrets.AUTH0_CLIENT_SECRET }}
    AUTH0_API_IDENTIFIER: ${{ secrets.AUTH0_API_IDENTIFIER }}
    PERMISSION_SOURCE: swagger
    SWAGGER_SOURCE: ./swagger.json
  run: npx api-permissions-sync
```

### GitLab CI
```yaml
sync-permissions:
  image: node:18
  script:
    - npx api-permissions-sync
  variables:
    PERMISSION_SOURCE: swagger
    SWAGGER_SOURCE: ./swagger.json
```

### Jenkins
```groovy
sh 'npx api-permissions-sync'
```

### Azure DevOps
```yaml
- script: npx api-permissions-sync
  env:
    AUTH0_DOMAIN: $(AUTH0_DOMAIN)
    AUTH0_CLIENT_ID: $(AUTH0_CLIENT_ID)
    AUTH0_CLIENT_SECRET: $(AUTH0_CLIENT_SECRET)
    AUTH0_API_IDENTIFIER: $(AUTH0_API_IDENTIFIER)
```

## Logging Configuration

```bash
# Console
CONSOLE_LOG_ENABLED=true
CONSOLE_LOG_LEVEL=info          # error, warn, info, debug

# File (with rotation)
FILE_LOG_ENABLED=true
FILE_LOG_LEVEL=info
FILE_LOG_DIR=./logs
FILE_LOG_MAX_SIZE=20m
FILE_LOG_MAX_FILES=14d

# Syslog
SYSLOG_ENABLED=false
SYSLOG_HOST=localhost
SYSLOG_PORT=514
SYSLOG_PROTOCOL=udp             # udp or tcp
```

## Permission Mapping (Swagger)

| HTTP Method | Permission Action | Example |
|------------|-------------------|---------|
| GET | `read` | `GET /api/user` → `user:read` |
| POST | `create` | `POST /api/user` → `user:create` |
| PUT/PATCH | `update` | `PUT /api/user/1` → `user:update` |
| DELETE | `delete` | `DELETE /api/user/1` → `user:delete` |

## NestJS Decorator Format

```typescript
@RequirePermissions('user:read', 'user:update')
@Get(':id')
async getUser(@Param('id') id: string) {
  // ...
}
```

## Auth0 Setup Checklist

- [ ] Create Machine-to-Machine Application
- [ ] Authorize for Auth0 Management API
- [ ] Grant permissions:
  - [ ] `read:resource_servers`
  - [ ] `update:resource_servers`
- [ ] Copy credentials to .env or CI/CD secrets
- [ ] Create API in Auth0 (or use existing)
- [ ] Note the API Identifier

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Missing env vars | Check .env file or CI/CD secrets |
| Auth0 401 error | Verify credentials and M2M app permissions |
| Swagger parse error | Validate spec at editor.swagger.io |
| No permissions found | Check PERMISSION_SOURCE and path |

## Examples

### Swagger from URL
```bash
SWAGGER_SOURCE=https://api.example.com/swagger.json npx api-permissions-sync
```

### Swagger from Local File
```bash
SWAGGER_SOURCE=./swagger.json npx api-permissions-sync
```

### NestJS Project
```bash
PERMISSION_SOURCE=nestjs \
NESTJS_PROJECT_PATH=../my-nestjs-api \
npx api-permissions-sync
```

### Debug Mode
```bash
CONSOLE_LOG_LEVEL=debug \
FILE_LOG_LEVEL=debug \
npx api-permissions-sync
```

## Common Workflows

### Development → Staging → Production
```bash
# 1. Dev: Test with local swagger
SWAGGER_SOURCE=./swagger-dev.json npx api-permissions-sync

# 2. Staging: Test with staging API
SWAGGER_SOURCE=https://staging-api.example.com/swagger.json npx api-permissions-sync

# 3. Production: Automate in CI/CD
# (Use GitHub Actions/GitLab CI examples above)
```

### NestJS Development Workflow
```bash
# 1. Add @RequirePermissions decorators to controllers
@RequirePermissions('user:read')
@Get()
async findAll() { }

# 2. Run sync
PERMISSION_SOURCE=nestjs \
NESTJS_PROJECT_PATH=. \
npx api-permissions-sync

# 3. Permissions automatically created in Auth0
```

## Links

📖 **Full Documentation**: [README.md](README.md)
📦 **npx Guide**: [NPX-GUIDE.md](NPX-GUIDE.md)
📊 **Logging Guide**: [LOGGING.md](LOGGING.md)
🔧 **Implementation**: [NPX-IMPLEMENTATION.md](NPX-IMPLEMENTATION.md)

## One-Liners

```bash
# Quick test with demo swagger
SWAGGER_SOURCE=https://petstore.swagger.io/v2/swagger.json npx api-permissions-sync --dry-run

# Sync from local swagger
npx api-permissions-sync

# Show help
npx api-permissions-sync --help

# Check version
npx api-permissions-sync --version
```

---

**Need Help?** Run `npx api-permissions-sync --help` for detailed usage information.
