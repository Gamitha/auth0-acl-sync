# Azure DevOps Pipeline Setup Guide

## Overview

This guide explains how to set up the Azure DevOps pipeline for `api-permissions-sync` to build, test, and publish to Azure Artifacts.

## Pipeline Stages

### Stage 1: Build and Test
- Install dependencies
- Validate CLI entry point (`--help`, `--version`)
- Validate package structure
- Test CLI execution
- Create build artifacts

### Stage 2: Publish to Azure Artifacts
- Download build artifacts
- Authenticate with Azure Artifacts
- Publish npm package to feed
- Only runs on `main` branch or version tags

### Stage 3: Deploy and Test (Optional)
- Install package from Azure Artifacts
- Run integration tests
- Validate published package works correctly

## Prerequisites

### 1. Azure Artifacts Feed

Create an Azure Artifacts feed to host your npm package:

1. Go to Azure DevOps → Artifacts
2. Click "Create Feed"
3. Configure:
   - **Name**: `api-permissions-sync-feed` (or your preferred name)
   - **Visibility**: Choose organization/team visibility
   - **Upstream sources**: Enable npm upstream (optional)
4. Click "Create"

### 2. Pipeline Variables

Set up the following variables in your Azure Pipeline:

| Variable Name | Value | Secret? | Description |
|--------------|-------|---------|-------------|
| `AzureArtifactsFeedName` | `api-permissions-sync-feed` | No | Your Azure Artifacts feed name |
| `nodeVersion` | `18.x` | No | Node.js version (already in YAML) |

To add variables:
1. Go to Pipelines → Your Pipeline → Edit
2. Click "Variables" (top right)
3. Click "New variable"
4. Add the variables above

### 3. Service Connection (Optional)

If publishing to external npm registry (not Azure Artifacts):

1. Go to Project Settings → Service connections
2. Click "New service connection"
3. Select "npm"
4. Configure with your npm credentials
5. Name it `npm-publish`

## Setup Instructions

### Step 1: Add Pipeline to Repository

1. Copy `azure-pipelines.yml` to your repository root
2. Commit and push:
   ```bash
   git add azure-pipelines.yml
   git commit -m "Add Azure DevOps pipeline"
   git push origin main
   ```

### Step 2: Create Pipeline in Azure DevOps

1. Go to Azure DevOps → Pipelines
2. Click "New pipeline"
3. Select your repository source (GitHub, Azure Repos, etc.)
4. Choose "Existing Azure Pipelines YAML file"
5. Select `azure-pipelines.yml`
6. Click "Continue"
7. Review and click "Run"

### Step 3: Configure Pipeline Permissions

The pipeline needs permission to publish to Azure Artifacts:

1. Go to Project Settings → Permissions
2. Find your pipeline's build service account:
   - Format: `[Project Name] Build Service ([Organization Name])`
3. Grant permissions:
   - Artifacts: **Contributor** or **Owner**

### Step 4: Set Up Branch Policies (Optional)

Protect your main branch:

1. Go to Repos → Branches
2. Click "..." on `main` → Branch policies
3. Enable:
   - ✅ Require a minimum number of reviewers
   - ✅ Check for linked work items
   - ✅ Build validation (select your pipeline)

## Pipeline Triggers

### Manual Triggers Only

This pipeline is configured to run **manually only** - it does not trigger automatically on commits, pull requests, or tags.

To run the pipeline:
1. Go to Pipelines
2. Select your pipeline
3. Click "Run pipeline"
4. Choose branch/tag
5. Click "Run"

## Publishing Workflow

### Manual Execution Workflow

```bash
# 1. Make changes
git checkout -b feature/my-feature
# ... make changes ...

# 2. Commit and push
git add .
git commit -m "Add new feature"
git push origin feature/my-feature

# 3. Create Pull Request and merge to develop
# (No automatic pipeline run)

# 4. Merge to main
# (No automatic pipeline run)

# 5. Manually trigger pipeline from Azure DevOps
# Pipelines → Select pipeline → Run pipeline
# → Pipeline runs Build → Publish → Deploy/Test stages
```

### Release Workflow

```bash
# 1. Update version in package.json
npm version patch  # 1.0.0 → 1.0.1
# or
npm version minor  # 1.0.0 → 1.1.0
# or
npm version major  # 1.0.0 → 2.0.0

# 2. Push with tags
git push origin main --tags

# 3. Manually trigger pipeline from Azure DevOps:
# Pipelines → Select pipeline → Run pipeline → Select branch/tag
# Pipeline will:
# - Build the package
# - Publish to Azure Artifacts
# - Create release artifact
```

## Using Published Package

### Option 1: Install from Azure Artifacts

1. **Configure npm to use Azure Artifacts**:
   ```bash
   # Create/edit .npmrc in your project
   echo "registry=https://pkgs.dev.azure.com/YOUR_ORG/YOUR_PROJECT/_packaging/api-permissions-sync-feed/npm/registry/" > .npmrc
   echo "always-auth=true" >> .npmrc
   ```

2. **Authenticate**:
   ```bash
   # Get Personal Access Token (PAT) from Azure DevOps
   # User Settings → Personal access tokens → New Token
   # Scope: Packaging (Read)
   
   # Configure npm
   npm config set //pkgs.dev.azure.com/YOUR_ORG/YOUR_PROJECT/_packaging/api-permissions-sync-feed/npm/registry/:_authToken YOUR_PAT
   ```

3. **Install and use**:
   ```bash
   npm install api-permissions-sync
   
   # Or use with npx
   npx api-permissions-sync --help
   ```

### Option 2: Use in Another Azure Pipeline

```yaml
steps:
  - task: npmAuthenticate@0
    displayName: 'Authenticate with Azure Artifacts'
    inputs:
      workingFile: '.npmrc'
  
  - script: |
      npx api-permissions-sync
    displayName: 'Sync Auth0 Permissions'
    env:
      AUTH0_DOMAIN: $(AUTH0_DOMAIN)
      AUTH0_CLIENT_ID: $(AUTH0_CLIENT_ID)
      AUTH0_CLIENT_SECRET: $(AUTH0_CLIENT_SECRET)
      AUTH0_API_IDENTIFIER: $(AUTH0_API_IDENTIFIER)
      PERMISSION_SOURCE: swagger
      SWAGGER_SOURCE: ./swagger.json
```

## Pipeline Variables Reference

### Built-in Variables Used

| Variable | Description |
|----------|-------------|
| `Build.SourcesDirectory` | Repository source code location |
| `Build.ArtifactStagingDirectory` | Staging directory for artifacts |
| `Build.SourceBranch` | Current branch (e.g., `refs/heads/main`) |
| `Pipeline.Workspace` | Pipeline workspace directory |
| `System.TeamProject` | Azure DevOps project name |
| `System.AccessToken` | Auto-generated access token |

### Custom Variables (Set These)

| Variable | Example Value | Required? |
|----------|---------------|-----------|
| `AzureArtifactsFeedName` | `api-permissions-sync-feed` | Yes |
| `nodeVersion` | `18.x` | Yes (in YAML) |

## Troubleshooting

### Issue: "Failed to authenticate with Azure Artifacts"

**Solution**:
1. Check build service permissions:
   - Project Settings → Permissions
   - Grant "Contributor" to build service account
2. Verify feed name in variables matches actual feed name
3. Check `.npmrc` configuration in pipeline

### Issue: "Package version already exists"

**Solution**:
1. Update version in `package.json`:
   ```bash
   npm version patch
   ```
2. Commit and push changes
3. Or delete existing version from Azure Artifacts (Artifacts → Feed → Package → Versions)

### Issue: "Cannot find module '../src/index.js'"

**Solution**:
1. Verify `bin/cli.js` has correct import path
2. Check `package.json` files array includes `src/` and `bin/`
3. Ensure `.npmignore` doesn't exclude required files

### Issue: "Build succeeds but publish fails"

**Solution**:
1. Check condition in PublishToArtifacts stage:
   ```yaml
   condition: and(succeeded(), or(eq(variables['Build.SourceBranch'], 'refs/heads/main'), startsWith(variables['Build.SourceBranch'], 'refs/tags/v')))
   ```
2. Verify you're on `main` branch or pushing a version tag
3. Check pipeline logs for specific error messages

### Issue: "CLI tests fail in pipeline"

**Solution**:
1. Ensure `bin/cli.js` has executable permissions (Git should preserve)
2. Check Node.js version matches requirements (18+)
3. Review test output in pipeline logs
4. Test locally with same Node version: `nvm use 18 && node bin/cli.js --help`

## Pipeline Stages Explained

### Stage 1: Build
**Purpose**: Validate code, run tests, create artifacts

**When it runs**: 
- Every push to any branch
- Every pull request

**What it does**:
1. Install Node.js and dependencies
2. Run CLI validation tests
3. Validate package structure
4. Test CLI execution with mock config
5. Copy files to staging directory
6. Publish pipeline artifact for next stage

**Outputs**:
- Artifact: `npm-package` (contains all files for publishing)

### Stage 2: Publish to Azure Artifacts
**Purpose**: Publish npm package to Azure Artifacts feed

**When it runs**:
- Push to `main` branch only
- Push of version tags (`v*`) only
- Only if Build stage succeeded

**What it does**:
1. Download artifact from Build stage
2. Install dependencies
3. Authenticate with Azure Artifacts
4. Configure npm registry
5. Publish package to feed
6. Extract and display package version

**Outputs**:
- Package published to Azure Artifacts
- Variable: `PackageVersion` (for downstream stages)

### Stage 3: Deploy/Test
**Purpose**: Validate published package works correctly

**When it runs**:
- After successful publish
- Only on `main` branch
- Optional validation stage

**What it does**:
1. Install package from Azure Artifacts
2. Test CLI commands (--version, --help)
3. Run integration test with mock config
4. Verify package works end-to-end

**Outputs**:
- Test results
- Validation that published package is functional

## Security Best Practices

### 1. Protect Credentials
- Never commit `.env` files
- Use Azure DevOps secret variables for Auth0 credentials
- Mark sensitive variables as "secret" in pipeline configuration

### 2. Branch Protection
- Require pull request reviews before merging to `main`
- Require successful build before merging
- Protect `main` and `develop` branches

### 3. Access Control
- Limit who can edit pipelines
- Restrict Azure Artifacts feed permissions
- Use least-privilege service accounts

### 4. Audit Logging
- Enable Azure DevOps audit logging
- Monitor package downloads from Artifacts
- Review pipeline run history regularly

## Advanced Configuration

### Multi-Stage Approval

Add manual approval before publish:

```yaml
- stage: PublishToArtifacts
  dependsOn: Build
  jobs:
    - deployment: PublishJob
      environment: 'production'  # Create environment with approvals
      strategy:
        runOnce:
          deploy:
            steps:
              # ... existing steps
```

Then configure approval in Azure DevOps:
1. Environments → Create environment "production"
2. Add approvers

### Parallel Testing

Add matrix testing for multiple Node versions:

```yaml
- job: BuildJob
  strategy:
    matrix:
      Node16:
        nodeVersion: '16.x'
      Node18:
        nodeVersion: '18.x'
      Node20:
        nodeVersion: '20.x'
  steps:
    # ... existing steps
```

### Publish to npm Registry

Add stage to publish to public npm:

```yaml
- stage: PublishToNpm
  dependsOn: PublishToArtifacts
  condition: startsWith(variables['Build.SourceBranch'], 'refs/tags/v')
  jobs:
    - job: PublishNpmJob
      steps:
        - task: Npm@1
          displayName: 'Publish to npm'
          inputs:
            command: 'publish'
            publishRegistry: 'useExternalRegistry'
            publishEndpoint: 'npm-publish'  # Service connection name
```

## Monitoring and Maintenance

### View Pipeline Runs
1. Go to Pipelines
2. Select your pipeline
3. View run history, logs, and artifacts

### Monitor Artifacts
1. Go to Artifacts
2. Select your feed
3. View package versions, downloads, and statistics

### Pipeline Analytics
1. Go to Pipelines → Analytics
2. View success rate, duration trends
3. Identify bottlenecks and failures

## Next Steps

1. ✅ Set up Azure Artifacts feed
2. ✅ Configure pipeline variables
3. ✅ Add `azure-pipelines.yml` to repository
4. ✅ Create pipeline in Azure DevOps
5. ✅ Test with a commit to `main` branch
6. ✅ Verify package published to Azure Artifacts
7. ✅ Test installing package from feed

## Resources

- [Azure Pipelines Documentation](https://docs.microsoft.com/en-us/azure/devops/pipelines/)
- [Azure Artifacts Documentation](https://docs.microsoft.com/en-us/azure/devops/artifacts/)
- [npm Authentication](https://docs.microsoft.com/en-us/azure/devops/artifacts/npm/npmrc)
- [YAML Pipeline Schema](https://docs.microsoft.com/en-us/azure/devops/pipelines/yaml-schema)

---

**Questions or Issues?** Check the Troubleshooting section or Azure DevOps pipeline logs for detailed error messages.
