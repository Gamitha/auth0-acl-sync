# Testing Guide for npx Compatibility

## Pre-Publishing Tests (Local)

### 1. Test CLI Entry Point
```bash
# Test basic execution
node bin/cli.js

# Test help flags
node bin/cli.js --help
node bin/cli.js -h

# Test version flags
node bin/cli.js --version
node bin/cli.js -v
```

**Expected Results:**
- ✅ `--help`: Shows comprehensive help message
- ✅ `-h`: Same as --help
- ✅ `--version`: Shows "api-permissions-sync v1.0.0"
- ✅ `-v`: Same as --version
- ✅ No flags: Executes sync with .env configuration

### 2. Test with npm link
```bash
# Link package locally
npm link

# Test as if installed globally
api-permissions-sync --help
api-permissions-sync --version

# Test execution
api-permissions-sync

# Unlink when done
npm unlink -g api-permissions-sync
```

**Expected Results:**
- ✅ Command available globally as `api-permissions-sync`
- ✅ All flags work correctly
- ✅ Execution works with .env or environment variables

### 3. Test Package Contents
```bash
# Check what will be published
npm pack --dry-run

# Or actually create tarball for inspection
npm pack
tar -tzf api-permissions-sync-1.0.0.tgz

# Clean up
rm api-permissions-sync-1.0.0.tgz
```

**Expected Contents:**
```
package/
├── bin/
│   └── cli.js
├── src/
│   ├── index.js
│   ├── swaggerParser.js
│   ├── nestjsPermissionParser.js
│   ├── permissionMapper.js
│   ├── auth0Client.js
│   └── logger.js
├── package.json
├── README.md
├── LOGGING.md
├── NPX-GUIDE.md
├── QUICK-REFERENCE.md
└── LICENSE (if exists)
```

### 4. Test with Different Configurations

#### Test Swagger Source
```bash
# URL source
SWAGGER_SOURCE=https://petstore.swagger.io/v2/swagger.json \
AUTH0_DOMAIN=test.auth0.com \
AUTH0_CLIENT_ID=test \
AUTH0_CLIENT_SECRET=test \
AUTH0_API_IDENTIFIER=https://test-api \
node bin/cli.js

# File source
SWAGGER_SOURCE=./swagger.json \
AUTH0_DOMAIN=test.auth0.com \
AUTH0_CLIENT_ID=test \
AUTH0_CLIENT_SECRET=test \
AUTH0_API_IDENTIFIER=https://test-api \
node bin/cli.js
```

#### Test NestJS Source
```bash
PERMISSION_SOURCE=nestjs \
NESTJS_PROJECT_PATH=./test-nestjs-project \
AUTH0_DOMAIN=test.auth0.com \
AUTH0_CLIENT_ID=test \
AUTH0_CLIENT_SECRET=test \
AUTH0_API_IDENTIFIER=https://test-api \
node bin/cli.js
```

### 5. Test Error Handling

#### Missing Required Variables
```bash
# Should fail with clear error message
node bin/cli.js
# Expected: Error about missing AUTH0_DOMAIN, etc.
```

#### Invalid Swagger Source
```bash
SWAGGER_SOURCE=https://invalid-url.com/swagger.json \
AUTH0_DOMAIN=test.auth0.com \
AUTH0_CLIENT_ID=test \
AUTH0_CLIENT_SECRET=test \
AUTH0_API_IDENTIFIER=https://test-api \
node bin/cli.js
# Expected: Error about unable to fetch swagger
```

#### Invalid NestJS Path
```bash
PERMISSION_SOURCE=nestjs \
NESTJS_PROJECT_PATH=./nonexistent-path \
AUTH0_DOMAIN=test.auth0.com \
AUTH0_CLIENT_ID=test \
AUTH0_CLIENT_SECRET=test \
AUTH0_API_IDENTIFIER=https://test-api \
node bin/cli.js
# Expected: Warning about no controllers found
```

## Post-Publishing Tests (npm Registry)

### 1. Test npx Execution
```bash
# First run (should download)
npx api-permissions-sync --help

# Check version
npx api-permissions-sync --version

# Test with specific version
npx api-permissions-sync@1.0.0 --help

# Test with latest
npx api-permissions-sync@latest --help
```

### 2. Test in Fresh Environment
```bash
# Create temporary directory
mkdir /tmp/test-npx
cd /tmp/test-npx

# Create test .env
cat > .env << EOF
AUTH0_DOMAIN=test.auth0.com
AUTH0_CLIENT_ID=test
AUTH0_CLIENT_SECRET=test
AUTH0_API_IDENTIFIER=https://test-api
PERMISSION_SOURCE=swagger
SWAGGER_SOURCE=https://petstore.swagger.io/v2/swagger.json
EOF

# Run with npx (no package.json needed)
npx api-permissions-sync

# Clean up
cd -
rm -rf /tmp/test-npx
```

### 3. Test with Environment Variables
```bash
AUTH0_DOMAIN=test.auth0.com \
AUTH0_CLIENT_ID=test \
AUTH0_CLIENT_SECRET=test \
AUTH0_API_IDENTIFIER=https://test-api \
PERMISSION_SOURCE=swagger \
SWAGGER_SOURCE=https://petstore.swagger.io/v2/swagger.json \
npx api-permissions-sync
```

### 4. Test Cache Behavior
```bash
# First run (downloads)
time npx api-permissions-sync --version

# Second run (uses cache, should be faster)
time npx api-permissions-sync --version

# Clear cache and test again
npm cache clean --force
time npx api-permissions-sync --version
```

## CI/CD Testing

### GitHub Actions Test
Create `.github/workflows/test-npx.yml`:
```yaml
name: Test npx Compatibility

on: [push, pull_request]

jobs:
  test-npx:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Test help command
        run: npx api-permissions-sync --help
      
      - name: Test version command
        run: npx api-permissions-sync --version
      
      - name: Test with mock config
        env:
          AUTH0_DOMAIN: test.auth0.com
          AUTH0_CLIENT_ID: test-id
          AUTH0_CLIENT_SECRET: test-secret
          AUTH0_API_IDENTIFIER: https://test-api
          PERMISSION_SOURCE: swagger
          SWAGGER_SOURCE: https://petstore.swagger.io/v2/swagger.json
        run: npx api-permissions-sync || true
```

### GitLab CI Test
Create `.gitlab-ci.yml`:
```yaml
test-npx:
  image: node:18
  script:
    - npx api-permissions-sync --help
    - npx api-permissions-sync --version
```

## Manual Testing Checklist

### Pre-Publishing
- [ ] `node bin/cli.js --help` works
- [ ] `node bin/cli.js --version` works
- [ ] `npm link` works
- [ ] `api-permissions-sync --help` works after linking
- [ ] `npm pack --dry-run` shows correct files
- [ ] .env configuration works
- [ ] Environment variables override works
- [ ] Swagger URL source works
- [ ] Swagger file source works
- [ ] NestJS source works
- [ ] Error handling works correctly
- [ ] Logging outputs correctly

### Post-Publishing
- [ ] `npx api-permissions-sync --help` works
- [ ] `npx api-permissions-sync --version` works
- [ ] Fresh directory test works
- [ ] Environment variables work
- [ ] Cache behavior is correct
- [ ] Specific version works: `npx api-permissions-sync@1.0.0`
- [ ] CI/CD integration works
- [ ] Documentation is accurate

## Automated Test Script

Create `test-npx-compatibility.sh`:
```bash
#!/bin/bash

echo "🧪 Testing npx Compatibility..."
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

TESTS_PASSED=0
TESTS_FAILED=0

# Test function
test_command() {
  local desc="$1"
  local cmd="$2"
  
  echo -n "Testing: $desc... "
  if eval "$cmd" > /dev/null 2>&1; then
    echo -e "${GREEN}✓ PASS${NC}"
    ((TESTS_PASSED++))
  else
    echo -e "${RED}✗ FAIL${NC}"
    ((TESTS_FAILED++))
  fi
}

# Run tests
test_command "CLI help flag" "node bin/cli.js --help"
test_command "CLI short help flag" "node bin/cli.js -h"
test_command "CLI version flag" "node bin/cli.js --version"
test_command "CLI short version flag" "node bin/cli.js -v"
test_command "Package validation" "npm pack --dry-run"

echo ""
echo "Results: $TESTS_PASSED passed, $TESTS_FAILED failed"

if [ $TESTS_FAILED -eq 0 ]; then
  echo -e "${GREEN}✓ All tests passed!${NC}"
  exit 0
else
  echo -e "${RED}✗ Some tests failed!${NC}"
  exit 1
fi
```

Make it executable and run:
```bash
chmod +x test-npx-compatibility.sh
./test-npx-compatibility.sh
```

## PowerShell Test Script (Windows)

Create `test-npx-compatibility.ps1`:
```powershell
Write-Host "🧪 Testing npx Compatibility..." -ForegroundColor Cyan
Write-Host ""

$TestsPassed = 0
$TestsFailed = 0

function Test-Command {
    param (
        [string]$Description,
        [scriptblock]$Command
    )
    
    Write-Host "Testing: $Description... " -NoNewline
    try {
        & $Command | Out-Null
        Write-Host "✓ PASS" -ForegroundColor Green
        $script:TestsPassed++
    }
    catch {
        Write-Host "✗ FAIL" -ForegroundColor Red
        $script:TestsFailed++
    }
}

# Run tests
Test-Command "CLI help flag" { node bin/cli.js --help }
Test-Command "CLI short help flag" { node bin/cli.js -h }
Test-Command "CLI version flag" { node bin/cli.js --version }
Test-Command "CLI short version flag" { node bin/cli.js -v }

Write-Host ""
Write-Host "Results: $TestsPassed passed, $TestsFailed failed"

if ($TestsFailed -eq 0) {
    Write-Host "✓ All tests passed!" -ForegroundColor Green
    exit 0
} else {
    Write-Host "✗ Some tests failed!" -ForegroundColor Red
    exit 1
}
```

Run:
```powershell
.\test-npx-compatibility.ps1
```

## Performance Testing

### Measure Execution Time
```bash
# Local execution
time node bin/cli.js --version

# npx first run (downloads)
time npx api-permissions-sync --version

# npx cached run
time npx api-permissions-sync --version
```

### Measure Package Size
```bash
# Check unpacked size
du -sh src/ bin/

# Check packed size
npm pack
ls -lh api-permissions-sync-1.0.0.tgz
rm api-permissions-sync-1.0.0.tgz
```

## Troubleshooting Test Failures

### "Cannot find module '../src/index.js'"
**Issue**: Import path incorrect in bin/cli.js
**Fix**: Ensure path is `'../src/index.js'` (relative to bin/)

### "Permission denied" (Unix/Linux)
**Issue**: bin/cli.js not executable
**Fix**: `chmod +x bin/cli.js`

### npm link fails
**Issue**: Package name conflict
**Fix**: 
1. Check global packages: `npm list -g --depth=0`
2. Unlink if exists: `npm unlink -g api-permissions-sync`
3. Try link again: `npm link`

### npx doesn't find package
**Issue**: Package not published or wrong name
**Fix**:
1. Verify package.json "name" field
2. Check npm registry: `npm view api-permissions-sync`
3. Ensure you've published: `npm publish`

## Success Criteria

✅ **All CLI flags work correctly**
✅ **npm link succeeds**
✅ **Package contents are correct**
✅ **Both configuration methods work**
✅ **Error handling is clear**
✅ **Performance is acceptable**
✅ **Documentation is accurate**
✅ **CI/CD integration works**

Once all tests pass, the package is ready for npm publishing! 🚀
