import dotenv from 'dotenv';
import { SwaggerParser } from './swaggerParser.js';
import { NestJSPermissionParser } from './nestjsPermissionParser.js';
import { PermissionMapper } from './permissionMapper.js';
import { Auth0Client } from './auth0Client.js';
import { logger, logStartupConfig } from './logger.js';

// Load environment variables
dotenv.config();

/**
 * Main function to sync API permissions
 */
async function syncApiPermissions() {
  logger.info('🚀 Starting API Permissions Sync...');
  logStartupConfig();
  logger.info('');

  try {
    // 1. Validate configuration
    const config = validateConfig();
    logger.info('✓ Configuration validated');

    // 2. Extract permissions based on configured source
    let permissions;
    const source = process.env.PERMISSION_SOURCE || 'swagger';
    
    if (source === 'nestjs') {
      // Extract from NestJS @RequirePermissions decorators
      logger.info('📁 Extracting permissions from NestJS decorators...');
      const projectPath = process.env.NESTJS_PROJECT_PATH;
      
      if (!projectPath) {
        throw new Error('NESTJS_PROJECT_PATH is required when PERMISSION_SOURCE=nestjs');
      }
      
      const nestjsParser = new NestJSPermissionParser(projectPath);
      const result = await nestjsParser.getPermissions();
      
      permissions = result.permissions;
      logger.info(`✓ Found ${result.totalPermissions} unique permissions (${result.totalOccurrences} total occurrences)`);
      logger.info('');
      
      if (permissions.length === 0) {
        logger.warn('⚠️  No @RequirePermissions decorators found in the project');
        return;
      }
      
    } else {
      // Extract from Swagger documentation (default)
      logger.info('📄 Parsing Swagger documentation...');
      const swaggerSource = process.env.SWAGGER_URL || process.env.SWAGGER_FILE_PATH;
      logger.debug(`Swagger source: ${swaggerSource}`);
      const parser = new SwaggerParser(swaggerSource);
      const endpoints = await parser.getEndpoints();
      logger.info(`✓ Found ${endpoints.length} endpoints`);
      logger.info('');

      if (endpoints.length === 0) {
        logger.warn('⚠️  No endpoints found in Swagger documentation');
        return;
      }

      // 3. Generate permissions from endpoints
      logger.info('🔄 Generating permissions...');
      const mapper = new PermissionMapper({ 
        prefix: process.env.PERMISSION_PREFIX || '' 
      });
      permissions = mapper.generatePermissions(endpoints);
      logger.info(`✓ Generated ${permissions.length} unique permissions`);
      logger.info('');
    }

    // Display generated/extracted permissions
    logger.info('📋 Permissions to sync:');
    permissions.forEach(perm => {
      if (perm.endpoint) {
        logger.info(`   - ${perm.value}: ${perm.endpoint.method} ${perm.endpoint.path}`);
      } else {
        logger.info(`   - ${perm.value}`);
      }
    });

    // 4. Sync with Auth0
    logger.info('🔐 Syncing with Auth0...');
    const auth0Client = new Auth0Client({
      domain: config.auth0Domain,
      clientId: config.auth0ClientId,
      clientSecret: config.auth0ClientSecret,
      apiIdentifier: config.auth0ApiIdentifier
    });

    const result = await auth0Client.syncPermissions(permissions);

    if (result.success) {
      logger.info('✅ Sync completed successfully!');
      logger.info('');
      logger.info('📊 Summary:');
      logger.info(`   Total permissions: ${result.total}`);
      logger.info(`   ➕ Added: ${result.added}`);
      logger.info(`   🔄 Updated: ${result.updated}`);
      logger.info(`   ➖ Unchanged: ${result.unchanged}`);
      logger.info('');

      if (result.added > 0) {
        logger.info('   New permissions added:');
        result.details.added.forEach(perm => logger.info(`      - ${perm}`));
        logger.info('');
      }

      if (result.updated > 0) {
        logger.info('   Permissions updated:');
        result.details.updated.forEach(perm => logger.info(`      - ${perm}`));
        logger.info('');
      }
    } else {
      logger.error('❌ Sync failed:', result.error);
      process.exit(1);
    }

  } catch (error) {
    logger.error('❌ Error:', error.message, { stack: error.stack });
    process.exit(1);
  }
}

/**
 * Validate required configuration
 */
function validateConfig() {
  const required = [
    'AUTH0_DOMAIN',
    'AUTH0_CLIENT_ID',
    'AUTH0_CLIENT_SECRET',
    'AUTH0_API_IDENTIFIER'
  ];

  const missing = required.filter(key => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  const source = process.env.PERMISSION_SOURCE || 'swagger';
  
  if (source === 'nestjs') {
    if (!process.env.NESTJS_PROJECT_PATH) {
      throw new Error('NESTJS_PROJECT_PATH is required when PERMISSION_SOURCE=nestjs');
    }
  } else {
    if (!process.env.SWAGGER_FILE_PATH && !process.env.SWAGGER_URL) {
      throw new Error('Either SWAGGER_FILE_PATH or SWAGGER_URL must be provided when PERMISSION_SOURCE=swagger');
    }
  }

  return {
    auth0Domain: process.env.AUTH0_DOMAIN,
    auth0ClientId: process.env.AUTH0_CLIENT_ID,
    auth0ClientSecret: process.env.AUTH0_CLIENT_SECRET,
    auth0ApiIdentifier: process.env.AUTH0_API_IDENTIFIER
  };
}

// Run the sync
syncApiPermissions();
