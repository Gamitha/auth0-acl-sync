# NPX Usage Guide

This tool is designed to be run directly with `npx` without any installation required.

## Quick Start

### Option 1: Using .env file

1. Create a `.env` file in your project:
```bash
AUTH0_DOMAIN=your-tenant.auth0.com
AUTH0_CLIENT_ID=your-client-id
AUTH0_CLIENT_SECRET=your-client-secret
AUTH0_API_IDENTIFIER=https://your-api-identifier

# Choose your source
PERMISSION_SOURCE=swagger

# For Swagger source
SWAGGER_SOURCE=https://api.example.com/swagger.json

# OR for NestJS source
# PERMISSION_SOURCE=nestjs
# NESTJS_PROJECT_PATH=./path/to/nestjs/project
```

2. Run with npx:
```bash
npx api-permissions-sync
```

### Option 2: Using environment variables

Run directly with environment variables:

```bash
AUTH0_DOMAIN=your-tenant.auth0.com \
AUTH0_CLIENT_ID=your-client-id \
AUTH0_CLIENT_SECRET=your-client-secret \
AUTH0_API_IDENTIFIER=https://your-api-identifier \
PERMISSION_SOURCE=swagger \
SWAGGER_SOURCE=https://api.example.com/swagger.json \
npx api-permissions-sync
```

## CI/CD Examples

### GitHub Actions

```yaml
- name: Sync permissions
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
  stage: deploy
  image: node:18
  script:
    - npx api-permissions-sync
  variables:
    PERMISSION_SOURCE: swagger
    SWAGGER_SOURCE: ./swagger.json
```

### Jenkins Pipeline

```groovy
stage('Sync Auth0 Permissions') {
  steps {
    withCredentials([
      string(credentialsId: 'auth0-domain', variable: 'AUTH0_DOMAIN'),
      string(credentialsId: 'auth0-client-id', variable: 'AUTH0_CLIENT_ID'),
      string(credentialsId: 'auth0-client-secret', variable: 'AUTH0_CLIENT_SECRET'),
      string(credentialsId: 'auth0-api-identifier', variable: 'AUTH0_API_IDENTIFIER')
    ]) {
      sh '''
        export PERMISSION_SOURCE=swagger
        export SWAGGER_SOURCE=./swagger.json
        npx api-permissions-sync
      '''
    }
  }
}
```

## Command-Line Options

```bash
# Show help
npx api-permissions-sync --help

# Show version
npx api-permissions-sync --version
```

## Advantages of npx

✅ **No Installation Required**: Run immediately without `npm install`

✅ **Always Latest Version**: npx fetches the latest published version (or specify version with `npx api-permissions-sync@1.0.0`)

✅ **No Global Pollution**: Doesn't install packages globally

✅ **Perfect for CI/CD**: Clean, repeatable builds

✅ **Easy Updates**: Just run again to get the latest version

## Local Development vs npx

### Local Development (with npm install)
```bash
git clone <repo>
npm install
npm start
```

### Production/CI (with npx)
```bash
npx api-permissions-sync
```

## Troubleshooting

### Issue: "command not found"
**Solution**: Ensure Node.js 18+ is installed: `node --version`

### Issue: "Missing required environment variables"
**Solution**: Check that all required Auth0 variables are set:
```bash
echo $AUTH0_DOMAIN
echo $AUTH0_CLIENT_ID
# etc.
```

### Issue: "Cannot find module"
**Solution**: npx automatically installs dependencies. If it fails, check your internet connection or npm registry settings.

## Package Publishing Status

**Current Status**: This package is ready for npm publishing.

To publish (for maintainers):
```bash
npm login
npm publish
```

To test locally before publishing:
```bash
npm link
api-permissions-sync --help
```

## What Happens Under the Hood

When you run `npx api-permissions-sync`:

1. npx checks if the package exists in npm registry
2. Downloads the package and its dependencies to a temporary cache
3. Executes `bin/cli.js` with the shebang `#!/usr/bin/env node`
4. The CLI loads your `.env` or environment variables
5. Runs the sync process
6. Cleans up the temporary cache (unless you used `--yes` flag)

## Best Practices

✅ **Use environment variables in CI/CD** instead of .env files

✅ **Store credentials as secrets** in your CI/CD platform

✅ **Pin version in production** if you need reproducible builds:
```bash
npx api-permissions-sync@1.0.0
```

✅ **Test in staging first** before syncing production permissions

✅ **Enable logging** to troubleshoot issues:
```bash
LOG_LEVEL=debug npx api-permissions-sync
```
