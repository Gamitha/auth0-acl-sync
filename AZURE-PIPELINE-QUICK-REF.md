# Azure Pipeline Quick Reference

## Pipeline Overview

```
┌─────────────────────────────────────────────────────────────┐
│ STAGE 1: Build & Test                                       │
│ ├── Install Node.js 18.x                                    │
│ ├── npm install                                             │
│ ├── Validate CLI (--help, --version)                        │
│ ├── Validate package structure                              │
│ ├── Test CLI execution                                      │
│ └── Publish artifact: npm-package                           │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│ STAGE 2: Publish to Azure Artifacts (main/tags only)       │
│ ├── Download artifact                                       │
│ ├── Authenticate with Azure Artifacts                       │
│ ├── Configure npm registry                                  │
│ ├── npm publish to feed                                     │
│ └── Extract package version                                 │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│ STAGE 3: Deploy & Test (main only, optional)               │
│ ├── Install package from Artifacts                          │
│ ├── Test CLI commands                                       │
│ ├── Integration test                                        │
│ └── Validate functionality                                  │
└─────────────────────────────────────────────────────────────┘
```

## Quick Setup

### 1. Create Azure Artifacts Feed
```
Azure DevOps → Artifacts → Create Feed
Name: api-permissions-sync-feed
```

### 2. Add Pipeline Variable
```
Pipelines → Edit → Variables → New variable
Name: AzureArtifactsFeedName
Value: api-permissions-sync-feed
```

### 3. Add Pipeline File
```bash
git add azure-pipelines.yml
git commit -m "Add Azure pipeline"
git push origin main
```

### 4. Create Pipeline
```
Pipelines → New pipeline → Existing YAML file
Select: azure-pipelines.yml
```

## Triggers

**Manual Trigger Only** - Pipeline must be run manually from Azure DevOps.

To run:
```
Pipelines → Select pipeline → Run pipeline → Choose branch → Run
```

Stages that run based on branch:
| Branch | Stages Run |
|--------|------------|
| `main` | Build → Publish → Deploy/Test |
| `develop` or others | Build only |
| Tags (`v*`) | Build → Publish |

## Variables

| Variable | Value | Where to Set |
|----------|-------|--------------|
| `AzureArtifactsFeedName` | `api-permissions-sync-feed` | Pipeline Variables |
| `nodeVersion` | `18.x` | YAML file |

## Required Permissions

```
Project Settings → Permissions
Build Service Account → Artifacts: Contributor
```

## Usage After Publishing

### Install from Azure Artifacts
```bash
# Create .npmrc
echo "registry=https://pkgs.dev.azure.com/ORG/PROJECT/_packaging/FEED/npm/registry/" > .npmrc
echo "always-auth=true" >> .npmrc

# Install
npm install api-permissions-sync

# Or use with npx
npx api-permissions-sync
```

### Use in Another Pipeline
```yaml
steps:
  - task: npmAuthenticate@0
    inputs:
      workingFile: '.npmrc'
  
  - script: npx api-permissions-sync
    env:
      AUTH0_DOMAIN: $(AUTH0_DOMAIN)
      AUTH0_CLIENT_ID: $(AUTH0_CLIENT_ID)
      AUTH0_CLIENT_SECRET: $(AUTH0_CLIENT_SECRET)
      AUTH0_API_IDENTIFIER: $(AUTH0_API_IDENTIFIER)
      PERMISSION_SOURCE: swagger
      SWAGGER_SOURCE: ./swagger.json
```

## Release Workflow

```bash
# 1. Update version
npm version patch  # or minor/major

# 2. Push with tags
git push origin main --tags

# 3. Manually run pipeline from Azure DevOps
# Pipelines → Run pipeline → Select branch/tag → Run
```

## Common Issues

| Issue | Solution |
|-------|----------|
| Auth fails | Check build service permissions |
| Version exists | Update version in package.json |
| Publish skipped | Only runs on main branch or tags |
| CLI test fails | Check Node.js version (18+) |

## Stage Conditions

```yaml
# Build: Always runs
condition: succeeded()

# Publish: Only on main or version tags
condition: and(succeeded(), or(eq(variables['Build.SourceBranch'], 'refs/heads/main'), startsWith(variables['Build.SourceBranch'], 'refs/tags/v')))

# Deploy/Test: Only on main
condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
```

## Monitoring

```
View Runs: Pipelines → Select pipeline → Runs
View Packages: Artifacts → Select feed → Packages
View Logs: Pipeline run → Stage → Job → Step logs
```

## Next Steps

1. ✅ Create Azure Artifacts feed
2. ✅ Set pipeline variables
3. ✅ Add azure-pipelines.yml
4. ✅ Create pipeline in Azure DevOps
5. ✅ Push to main to test
6. ✅ Verify package in Artifacts

---

**Full Guide**: [AZURE-PIPELINE-SETUP.md](AZURE-PIPELINE-SETUP.md)
