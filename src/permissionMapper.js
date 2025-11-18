import { logger } from './logger.js';

/**
 * Map API endpoints to Auth0 permission names
 * Follows the pattern: [METHOD] /api/resource => resource:action
 */
export class PermissionMapper {
  constructor(options = {}) {
    this.prefix = options.prefix || '';
  }

  /**
   * Map HTTP method to CRUD action
   * @param {string} method - HTTP method (GET, POST, PUT, etc.)
   * @returns {string} Action name (read, create, update, delete)
   */
  mapMethodToAction(method) {
    const methodMap = {
      'GET': 'read',
      'POST': 'create',
      'PUT': 'update',
      'PATCH': 'update',
      'DELETE': 'delete',
      'OPTIONS': 'options',
      'HEAD': 'read'
    };

    return methodMap[method.toUpperCase()] || method.toLowerCase();
  }

  /**
   * Extract resource name from API path
   * Examples:
   *   /api/user => user
   *   /api/users => users
   *   /api/users/{id} => users
   *   /api/v1/orders/{orderId}/items => orders:items
   * @param {string} path - API path
   * @returns {string} Resource name
   */
  extractResourceName(path) {
    // Remove leading/trailing slashes
    let cleanPath = path.replace(/^\/|\/$/g, '');
    
    // Remove common prefixes like 'api', 'v1', 'v2', etc.
    cleanPath = cleanPath.replace(/^(api|v\d+)\//i, '');
    
    // Split by slashes
    const segments = cleanPath.split('/');
    
    // Filter out path parameters (e.g., {id}, {userId})
    const resources = segments.filter(segment => 
      !segment.startsWith('{') && !segment.endsWith('}')
    );

    if (resources.length === 0) {
      return 'unknown';
    }

    // For simple paths, return the first resource
    if (resources.length === 1) {
      return resources[0].toLowerCase();
    }

    // For nested resources, combine with colon
    // e.g., orders/items => orders:items
    return resources.slice(0, 2).join(':').toLowerCase();
  }

  /**
   * Generate permission name from endpoint
   * @param {Object} endpoint - Endpoint object with method and path
   * @returns {Object} Permission object with name and description
   */
  generatePermission(endpoint) {
    const resource = this.extractResourceName(endpoint.path);
    const action = this.mapMethodToAction(endpoint.method);
    
    let permissionName = `${resource}:${action}`;
    
    // Add prefix if specified
    if (this.prefix) {
      permissionName = `${this.prefix}:${permissionName}`;
    }

    const description = endpoint.summary || 
                       endpoint.description || 
                       `${action} ${resource} - [${endpoint.method}] ${endpoint.path}`;

    return {
      value: permissionName,
      description: description.substring(0, 255), // Auth0 has a 255 char limit
      endpoint: {
        method: endpoint.method,
        path: endpoint.path
      }
    };
  }

  /**
   * Generate permissions for multiple endpoints
   * @param {Array} endpoints - Array of endpoint objects
   * @returns {Array} Array of permission objects
   */
  generatePermissions(endpoints) {
    const permissionsMap = new Map();

    logger.debug(`Generating permissions for ${endpoints.length} endpoints`);
    for (const endpoint of endpoints) {
      const permission = this.generatePermission(endpoint);
      
      // Use permission value as key to avoid duplicates
      // If multiple endpoints map to same permission, keep the first one
      if (!permissionsMap.has(permission.value)) {
        permissionsMap.set(permission.value, permission);
        logger.debug(`Generated permission: ${permission.value} for ${endpoint.method} ${endpoint.path}`);
      } else {
        logger.debug(`Skipping duplicate permission: ${permission.value} for ${endpoint.method} ${endpoint.path}`);
      }
    }

    const uniquePermissions = Array.from(permissionsMap.values());
    logger.debug(`Generated ${uniquePermissions.length} unique permissions from ${endpoints.length} endpoints`);
    return uniquePermissions;
  }
}
