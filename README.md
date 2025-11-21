# API Permissions Sync

Automatically synchronize API permissions from Swagger/OpenAPI documentation or NestJS decorators to Auth0. This tool parses your API documentation or source code and creates corresponding permissions (scopes) in your Auth0 API, perfect for CI/CD pipelines.

## Features

- 📄 **Parse Swagger/OpenAPI 2.0 and 3.0 specifications**
- 🎯 **Extract from NestJS @RequirePermissions decorators**
- 🔄 Automatic permission generation from endpoints
- 🔐 Sync permissions to Auth0 API resources
- 🎯 Smart permission naming (e.g., `POST /api/user` → `user:create`)
- ♻️ Idempotent - safe to run multiple times
- 🚀 Perfect for deployment pipelines
- 📦 **Run directly with npx** - no installation required
- 📊 **Comprehensive logging** with Winston
  - Console, file, and syslog support
  - Daily log rotation with size limits
  - Multiple log levels (error, warn, info, debug)

## Two Extraction Methods

### Method 1: Swagger/OpenAPI (Automatic)
Extracts API endpoints and automatically generates permissions based on HTTP methods and paths.

| HTTP Method | Action | Example |
|------------|--------|---------|
| GET | read | `GET /api/user` → `user:read` |
| POST | create | `POST /api/user` → `user:create` |
| PUT/PATCH | update | `PUT /api/user/{id}` → `user:update` |
| DELETE | delete | `DELETE /api/user/{id}` → `user:delete` |

### Method 2: NestJS Decorators (Explicit)
Extracts permissions directly from `@RequirePermissions()` decorators in your NestJS controllers.

```typescript
@Post()
@RequirePermissions('users:create', 'users:manage')
async create(@Body() dto: CreateUserDto) {
  // ...
}
```

This method reads **exactly what permissions** developers defined, providing more control and accuracy.

## Permission Naming Convention (Swagger Method)

The tool automatically maps endpoints to permissions following this pattern:

| HTTP Method | Action | Example |
|------------|--------|---------|
| GET | read | `GET /api/user` → `user:read` |
| POST | create | `POST /api/user` → `user:create` |
| PUT/PATCH | update | `PUT /api/user/{id}` → `user:update` |
| DELETE | delete | `DELETE /api/user/{id}` → `user:delete` |

## Prerequisites

- Node.js 18+ (for local development or if not using npx)
- An Auth0 account with an API configured
- A Machine-to-Machine application with Auth0 Management API access
- Your Swagger/OpenAPI documentation (JSON or YAML) OR NestJS project with @RequirePermissions decorators

## Quick Start with npx

No installation required! Just set your environment variables and run:

```bash
AUTH0_DOMAIN=your-domain.auth0.com \
AUTH0_CLIENT_ID=your-client-id \
AUTH0_CLIENT_SECRET=your-client-secret \
AUTH0_API_IDENTIFIER=https://your-api-identifier \
PERMISSION_SOURCE=swagger \
SWAGGER_SOURCE=https://api.example.com/swagger.json \
npx api-permissions-sync
```

## Setup (For Local Development)

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Auth0

#### Create a Machine-to-Machine Application

1. Go to Auth0 Dashboard → Applications → Create Application
2. Choose "Machine to Machine Applications"
3. Authorize it for the **Auth0 Management API**
4. Grant the following permissions:
   - `read:resource_servers`
   - `update:resource_servers`

#### Get Your API Identifier

1. Go to Auth0 Dashboard → Applications → APIs
2. Select your API
3. Copy the **API Identifier** (looks like `https://your-api-identifier`)

### 3. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Edit `.env` with your Auth0 credentials:

```env
# Auth0 Configuration
AUTH0_DOMAIN=your-tenant.auth0.com
AUTH0_CLIENT_ID=your-m2m-client-id
AUTH0_CLIENT_SECRET=your-m2m-client-secret
AUTH0_API_IDENTIFIER=https://your-api-identifier

# Permission Source: Choose 'swagger' or 'nestjs'
PERMISSION_SOURCE=swagger

# Method 1: Swagger/OpenAPI (extracts from API endpoints)
SWAGGER_FILE_PATH=./swagger.json
# Or use a URL
# SWAGGER_URL=https://api.example.com/swagger.json
# Optional: Custom permission naming prefix
# PERMISSION_PREFIX=api

# Method 2: NestJS Decorators (extracts from @RequirePermissions)
# PERMISSION_SOURCE=nestjs
# NESTJS_PROJECT_PATH=../your-nestjs-project

# Logging Configuration
LOG_LEVEL=info
CONSOLE_LOG_LEVEL=info
FILE_LOG_ENABLED=true
FILE_LOG_LEVEL=info
FILE_LOG_DIR=./logs
FILE_LOG_MAX_SIZE=20m
FILE_LOG_MAX_FILES=14d
SYSLOG_ENABLED=false
```

> **📖 See [LOGGING.md](./LOGGING.md) for detailed logging configuration guide**

## Usage

### Using npx (Recommended)

Run directly without installation:

```bash
npx api-permissions-sync
```

Or with environment variables:

```bash
AUTH0_DOMAIN=your-domain.auth0.com \
AUTH0_CLIENT_ID=your-client-id \
AUTH0_CLIENT_SECRET=your-client-secret \
AUTH0_API_IDENTIFIER=https://your-api-identifier \
PERMISSION_SOURCE=swagger \
SWAGGER_SOURCE=https://api.example.com/swagger.json \
npx api-permissions-sync
```

Or using a `.env` file in the current directory:

```bash
# Create .env file first
npx api-permissions-sync
```

### Run Locally (For Development)

```bash
npm start
```

or

```bash
npm run sync
```

### Output Example

```
🚀 Starting API Permissions Sync...
2025-11-18 14:30:45 [info]: Logger initialized with the following configuration:
2025-11-18 14:30:45 [info]:   Console logging: enabled (level: info)
2025-11-18 14:30:45 [info]:   File logging: enabled (level: info)
2025-11-18 14:30:45 [info]:     Directory: ./logs
2025-11-18 14:30:45 [info]:     Max size: 20m
2025-11-18 14:30:45 [info]:     Max files: 14d
2025-11-18 14:30:45 [info]:   Syslog: disabled

✓ Configuration validated
📄 Parsing Swagger documentation...
✓ Found 8 endpoints

🔄 Generating permissions...
✓ Generated 6 unique permissions

📋 Permissions to sync:
   - user:read: GET /api/user
   - user:create: POST /api/user
   - user:update: PUT /api/user/{id}
   - user:delete: DELETE /api/user/{id}
   - orders:read: GET /api/orders
   - orders:create: POST /api/orders

🔐 Syncing with Auth0...
✅ Sync completed successfully!

📊 Summary:
   Total permissions: 6
   ➕ Added: 2
   🔄 Updated: 1
   ➖ Unchanged: 3

   New permissions added:
      - orders:read
      - orders:create
```

## Integration with CI/CD

### GitHub Actions

```yaml
name: Sync Auth0 Permissions

on:
  push:
    branches: [main]
  workflow_dispatch:

jobs:
  sync-permissions:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Sync permissions to Auth0 with npx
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
sync-auth0-permissions:
  stage: deploy
  image: node:18
  script:
    - npx api-permissions-sync
  variables:
    PERMISSION_SOURCE: swagger
    SWAGGER_SOURCE: ./swagger.json
  only:
    - main
```

### Azure DevOps

```yaml
- task: NodeTool@0
  inputs:
    versionSpec: '18.x'

- script: npm install
  displayName: 'Install dependencies'

- script: npm start
  displayName: 'Sync Auth0 permissions'
  env:
    AUTH0_DOMAIN: $(AUTH0_DOMAIN)
    AUTH0_CLIENT_ID: $(AUTH0_CLIENT_ID)
    AUTH0_CLIENT_SECRET: $(AUTH0_CLIENT_SECRET)
    AUTH0_API_IDENTIFIER: $(AUTH0_API_IDENTIFIER)
    SWAGGER_FILE_PATH: ./swagger.json
```

## Project Structure

```
api-permissions-sync/
├── src/
│   ├── index.js              # Main entry point
│   ├── swaggerParser.js      # Swagger/OpenAPI parser
│   ├── permissionMapper.js   # Endpoint to permission mapper
│   ├── auth0Client.js        # Auth0 API client
│   └── logger.js             # Winston logger configuration
├── logs/                     # Log files (auto-created)
├── swagger.json              # Example Swagger file
├── package.json
├── .env.example
├── .gitignore
├── README.md
└── LOGGING.md                # Detailed logging documentation
```

## Advanced Configuration

### Using NestJS Decorators

To extract permissions from your NestJS project decorators:

1. **Create the permission decorator** in your NestJS project:

```typescript
// src/decorators/permissions.decorator.ts
import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permissions';

export const RequirePermissions = (...permissions: string[]) => 
  SetMetadata(PERMISSIONS_KEY, permissions);
```

2. **Use it in your controllers**:

```typescript
import { Controller, Get, Post } from '@nestjs/common';
import { RequirePermissions } from './decorators/permissions.decorator';

@Controller('users')
export class UsersController {
  
  @Get()
  @RequirePermissions('users:read', 'users:list')
  async findAll() {
    return [];
  }

  @Post()
  @RequirePermissions('users:create')
  async create(@Body() dto: CreateUserDto) {
    return {};
  }
}
```

3. **Configure the sync tool**:

```env
PERMISSION_SOURCE=nestjs
NESTJS_PROJECT_PATH=../your-nestjs-project
```

The tool will scan all `*.controller.ts` files and extract permissions from `@RequirePermissions` decorators.

### Custom Permission Naming (Swagger Method)

Set `PERMISSION_PREFIX` to add a prefix to all permissions:

```env
PERMISSION_PREFIX=api
```

Result: `POST /api/user` → `api:user:create`

### Using Swagger URL

Instead of a local file, you can fetch from a URL:

```env
SWAGGER_URL=https://api.example.com/v1/swagger.json
```

### Permission Mapping Logic (Swagger Method)

The tool uses intelligent mapping to generate permission names:

1. **Removes common prefixes**: `/api/`, `/v1/`, `/v2/`
2. **Extracts resources**: `/api/orders/{id}` → `orders`
3. **Handles nested resources**: `/api/orders/{id}/items` → `orders:items`
4. **Maps HTTP methods**: `POST` → `create`, `GET` → `read`, etc.

### Logging Configuration

Configure logging output destinations and levels. See [LOGGING.md](./LOGGING.md) for complete documentation.

**Quick Examples:**

Development (verbose):
```env
LOG_LEVEL=debug
CONSOLE_LOG_LEVEL=debug
FILE_LOG_ENABLED=false
```

Production (with syslog):
```env
LOG_LEVEL=info
FILE_LOG_ENABLED=true
FILE_LOG_DIR=/var/log/api-permissions-sync
SYSLOG_ENABLED=true
SYSLOG_HOST=syslog.example.com
```

**Log Destinations:**
- **Console**: Always enabled, colored output
- **File**: Daily rotating logs with size limits
- **Syslog**: Remote logging (UDP/TCP/Unix socket)

**Log Levels**: `error`, `warn`, `info`, `debug`

## Troubleshooting

### API Not Found Error

```
Error: API with identifier 'https://...' not found in Auth0
```

**Solution**: Verify your `AUTH0_API_IDENTIFIER` matches exactly with your Auth0 API identifier.

### Insufficient Permissions

```
Error: Failed to update Auth0 API scopes
```

**Solution**: Ensure your M2M application has `read:resource_servers` and `update:resource_servers` permissions.

### Swagger Parse Error

```
Error: Failed to parse Swagger documentation
```

**Solution**: Validate your Swagger/OpenAPI file at [Swagger Editor](https://editor.swagger.io/).

## Publishing to npm (For Maintainers)

To make this package available via `npx` globally:

1. **Create npm account** (if you don't have one):
   ```bash
   npm adduser
   ```

2. **Update package.json** with your repository URL and author info

3. **Test locally** before publishing:
   ```bash
   npm link
   api-permissions-sync --help
   ```

4. **Publish to npm**:
   ```bash
   npm publish
   ```

5. **Test with npx**:
   ```bash
   npx api-permissions-sync --help
   ```

The `bin/cli.js` entry point and `bin` field in `package.json` enable npx compatibility.

## Security Notes

- Never commit `.env` file to version control
- Store Auth0 credentials as secrets in your CI/CD platform
- Use least-privilege principle for M2M application permissions
- Rotate credentials regularly

## License

MIT

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.
