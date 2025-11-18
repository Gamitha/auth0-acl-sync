import fs from 'fs';
import path from 'path';
import { logger } from './logger.js';

/**
 * Parse NestJS TypeScript files to extract @RequirePermissions decorator values
 */
export class NestJSPermissionParser {
  constructor(projectPath) {
    this.projectPath = projectPath;
  }

  /**
   * Find all TypeScript controller files in the project
   * @returns {Array} Array of file paths
   */
  findControllerFiles() {
    const controllers = [];
    
    const searchDir = (dir) => {
      if (!fs.existsSync(dir)) {
        return;
      }

      const items = fs.readdirSync(dir, { withFileTypes: true });
      
      for (const item of items) {
        const fullPath = path.join(dir, item.name);
        
        if (item.isDirectory()) {
          // Skip node_modules and dist
          if (!['node_modules', 'dist', 'build', '.git'].includes(item.name)) {
            searchDir(fullPath);
          }
        } else if (item.isFile() && item.name.endsWith('.controller.ts')) {
          controllers.push(fullPath);
        }
      }
    };

    searchDir(this.projectPath);
    return controllers;
  }

  /**
   * Extract permissions from a TypeScript file
   * @param {string} filePath - Path to the TypeScript file
   * @returns {Array} Array of permission objects
   */
  extractPermissionsFromFile(filePath) {
    const permissions = [];
    
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      const fileName = path.basename(filePath);
      
      // Regex to match @RequirePermissions decorator
      // Matches: @RequirePermissions('perm1', 'perm2') or @RequirePermissions('perm1')
      const decoratorRegex = /@RequirePermissions\s*\(([\s\S]*?)\)/g;
      
      // Also extract route information for context
      const routeRegex = /@(Get|Post|Put|Patch|Delete|Options|Head)\s*\(\s*['"`]([^'"`]*?)['"`]?\s*\)/gi;
      
      let match;
      let lineNumber = 0;
      
      // Split content into lines for better context
      const lines = content.split('\n');
      
      // Find all @RequirePermissions decorators
      while ((match = decoratorRegex.exec(content)) !== null) {
        const decoratorMatch = match[0];
        const paramsString = match[1];
        
        // Find the line number
        const position = match.index;
        lineNumber = content.substring(0, position).split('\n').length;
        
        // Extract individual permission strings
        const permRegex = /['"`]([^'"`]+)['"`]/g;
        let permMatch;
        const extractedPerms = [];
        
        while ((permMatch = permRegex.exec(paramsString)) !== null) {
          extractedPerms.push(permMatch[1]);
        }
        
        if (extractedPerms.length > 0) {
          // Try to find the associated route decorator
          let route = null;
          let method = null;
          
          // Look in the lines around the decorator
          for (let i = Math.max(0, lineNumber - 1); i < Math.min(lines.length, lineNumber + 5); i++) {
            const routeMatch = routeRegex.exec(lines[i]);
            if (routeMatch) {
              method = routeMatch[1].toUpperCase();
              route = routeMatch[2] || '/';
              break;
            }
          }
          
          // Reset regex lastIndex
          routeRegex.lastIndex = 0;
          
          permissions.push({
            permissions: extractedPerms,
            file: fileName,
            filePath: filePath,
            line: lineNumber,
            method: method,
            route: route
          });
          
          logger.debug(`Found permissions in ${fileName}:${lineNumber}: [${extractedPerms.join(', ')}]`);
        }
      }
    } catch (error) {
      logger.error(`Failed to parse file ${filePath}: ${error.message}`);
    }
    
    return permissions;
  }

  /**
   * Get all permissions from the NestJS project
   * @returns {Promise<Object>} Object containing permissions array and statistics
   */
  async getPermissions() {
    logger.info('🔍 Scanning NestJS project for @RequirePermissions decorators...');
    logger.debug(`Project path: ${this.projectPath}`);
    
    // Find all controller files
    const controllerFiles = this.findControllerFiles();
    logger.info(`Found ${controllerFiles.length} controller files`);
    
    if (controllerFiles.length === 0) {
      logger.warn('No controller files found. Make sure the project path is correct.');
      return {
        permissions: [],
        files: [],
        totalPermissions: 0
      };
    }
    
    // Extract permissions from each file
    const allPermissions = [];
    const filesWithPermissions = [];
    
    for (const file of controllerFiles) {
      const perms = this.extractPermissionsFromFile(file);
      if (perms.length > 0) {
        allPermissions.push(...perms);
        filesWithPermissions.push(file);
      }
    }
    
    // Get unique permission values
    const uniquePermissions = new Set();
    allPermissions.forEach(p => {
      p.permissions.forEach(perm => uniquePermissions.add(perm));
    });
    
    logger.info(`✓ Found ${uniquePermissions.size} unique permissions in ${filesWithPermissions.length} files`);
    
    return {
      permissions: Array.from(uniquePermissions).map(perm => ({
        value: perm,
        description: `Permission: ${perm}`
      })),
      allOccurrences: allPermissions,
      files: filesWithPermissions,
      totalPermissions: uniquePermissions.size,
      totalOccurrences: allPermissions.length
    };
  }
}
