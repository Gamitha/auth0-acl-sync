import SwaggerParserLib from 'swagger-parser';
import fs from 'fs';
import { logger } from './logger.js';

/**
 * Parse Swagger/OpenAPI documentation and extract endpoints
 */
export class SwaggerParser {
  constructor(swaggerSource) {
    this.swaggerSource = swaggerSource;
  }

  /**
   * Parse the Swagger documentation
   * @returns {Promise<Object>} Parsed API specification
   */
  async parse() {
    try {
      // Check if source is a URL or file path
      const isUrl = this.swaggerSource.startsWith('http://') || 
                    this.swaggerSource.startsWith('https://');
      
      if (!isUrl && !fs.existsSync(this.swaggerSource)) {
        logger.error(`Swagger file not found: ${this.swaggerSource}`);
        throw new Error(`Swagger file not found: ${this.swaggerSource}`);
      }

      logger.debug(`Parsing Swagger from ${isUrl ? 'URL' : 'file'}: ${this.swaggerSource}`);
      
      // Use dereference instead of validate to skip strict validation
      // This allows us to parse incomplete/invalid swagger files
      const api = await SwaggerParserLib.dereference(this.swaggerSource, {
        dereference: {
          circular: 'ignore'
        }
      });
      
      logger.debug(`Successfully parsed Swagger specification (version: ${api.openapi || api.swagger})`);
      logger.info(`Loaded ${Object.keys(api.paths || {}).length} paths from Swagger`);
      return api;
    } catch (error) {
      logger.error(`Failed to parse Swagger documentation: ${error.message}`);
      throw new Error(`Failed to parse Swagger documentation: ${error.message}`);
    }
  }

  /**
   * Extract all endpoints from the parsed Swagger spec
   * @param {Object} api - Parsed API specification
   * @returns {Array} Array of endpoint objects with method, path, and metadata
   */
  extractEndpoints(api) {
    const endpoints = [];

    if (!api.paths) {
      logger.warn('No paths found in Swagger specification');
      return endpoints;
    }

    // Iterate through all paths
    for (const [path, pathItem] of Object.entries(api.paths)) {
      // Iterate through all HTTP methods for this path
      const methods = ['get', 'post', 'put', 'patch', 'delete', 'options', 'head'];
      
      for (const method of methods) {
        if (pathItem[method]) {
          const operation = pathItem[method];
          
          endpoints.push({
            method: method.toUpperCase(),
            path: path,
            operationId: operation.operationId || null,
            summary: operation.summary || null,
            description: operation.description || null,
            tags: operation.tags || []
          });
        }
      }
    }

    logger.debug(`Extracted ${endpoints.length} endpoints from Swagger specification`);
    return endpoints;
  }

  /**
   * Parse Swagger and extract all endpoints
   * @returns {Promise<Array>} Array of endpoints
   */
  async getEndpoints() {
    const api = await this.parse();
    return this.extractEndpoints(api);
  }
}
