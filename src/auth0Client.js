import axios from 'axios';
import { logger } from './logger.js';

/**
 * Auth0 API Client for managing permissions/scopes
 */
export class Auth0Client {
  constructor(config) {
    this.domain = config.domain;
    this.clientId = config.clientId;
    this.clientSecret = config.clientSecret;
    this.apiIdentifier = config.apiIdentifier;
    this.accessToken = null;
  }

  /**
   * Get Management API access token
   * @returns {Promise<string>} Access token
   */
  async getAccessToken() {
    if (this.accessToken) {
      logger.debug('Using cached Auth0 access token');
      return this.accessToken;
    }

    try {
      logger.debug('Requesting Auth0 Management API access token');
      const response = await axios.post(
        `https://${this.domain}/oauth/token`,
        {
          grant_type: 'client_credentials',
          client_id: this.clientId,
          client_secret: this.clientSecret,
          audience: `https://${this.domain}/api/v2/`
        },
        {
          headers: { 'Content-Type': 'application/json' }
        }
      );

      this.accessToken = response.data.access_token;
      logger.debug('Successfully obtained Auth0 access token');
      return this.accessToken;
    } catch (error) {
      logger.error(`Failed to get Auth0 access token: ${error.message}`);
      throw new Error(`Failed to get Auth0 access token: ${error.message}`);
    }
  }

  /**
   * Get the Auth0 API resource
   * @returns {Promise<Object>} API resource details
   */
  async getApi() {
    const token = await this.getAccessToken();

    try {
      // Encode the API identifier for URL
      const encodedIdentifier = encodeURIComponent(this.apiIdentifier);
      
      logger.debug(`Fetching Auth0 API resource: ${this.apiIdentifier}`);
      const response = await axios.get(
        `https://${this.domain}/api/v2/resource-servers/${encodedIdentifier}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      logger.debug(`Successfully retrieved API resource (${response.data.scopes?.length || 0} existing scopes)`);
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        logger.error(`API with identifier '${this.apiIdentifier}' not found in Auth0`);
        throw new Error(`API with identifier '${this.apiIdentifier}' not found in Auth0`);
      }
      logger.error(`Failed to get Auth0 API: ${error.message}`);
      throw new Error(`Failed to get Auth0 API: ${error.message}`);
    }
  }

  /**
   * Get existing scopes/permissions for the API
   * @returns {Promise<Array>} Array of existing scopes
   */
  async getExistingScopes() {
    const api = await this.getApi();
    return api.scopes || [];
  }

  /**
   * Update API with new scopes/permissions
   * @param {Array} scopes - Array of scope objects with value and description
   * @returns {Promise<Object>} Updated API resource
   */
  async updateScopes(scopes) {
    const token = await this.getAccessToken();

    try {
      const encodedIdentifier = encodeURIComponent(this.apiIdentifier);
      
      logger.debug(`Updating Auth0 API with ${scopes.length} scopes`);
      const response = await axios.patch(
        `https://${this.domain}/api/v2/resource-servers/${encodedIdentifier}`,
        {
          scopes: scopes
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      logger.info(`Successfully updated Auth0 API with ${scopes.length} scopes`);
      return response.data;
    } catch (error) {
      logger.error(`Failed to update Auth0 API scopes: ${error.response?.data?.message || error.message}`);
      throw new Error(`Failed to update Auth0 API scopes: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Sync permissions with Auth0 API
   * Merges new permissions with existing ones
   * @param {Array} newPermissions - Array of new permission objects
   * @returns {Promise<Object>} Sync result with statistics
   */
  async syncPermissions(newPermissions) {
    try {
      logger.debug(`Starting permission sync with ${newPermissions.length} new permissions`);
      // Get existing scopes
      const existingScopes = await this.getExistingScopes();
      logger.debug(`Found ${existingScopes.length} existing scopes in Auth0`);
      
      // Create a map of existing scopes for quick lookup
      const existingScopesMap = new Map(
        existingScopes.map(scope => [scope.value, scope])
      );

      // Track changes
      const added = [];
      const updated = [];
      const unchanged = [];

      // Merge new permissions with existing ones
      const mergedScopes = [...existingScopes];

      for (const permission of newPermissions) {
        if (existingScopesMap.has(permission.value)) {
          // Permission already exists, check if description changed
          const existing = existingScopesMap.get(permission.value);
          if (existing.description !== permission.description) {
            // Update description
            existing.description = permission.description;
            updated.push(permission.value);
          } else {
            unchanged.push(permission.value);
          }
        } else {
          // New permission
          mergedScopes.push({
            value: permission.value,
            description: permission.description
          });
          added.push(permission.value);
        }
      }

      // Update Auth0 API with merged scopes
      await this.updateScopes(mergedScopes);

      logger.info(`Permission sync completed: ${added.length} added, ${updated.length} updated, ${unchanged.length} unchanged`);
      return {
        success: true,
        total: mergedScopes.length,
        added: added.length,
        updated: updated.length,
        unchanged: unchanged.length,
        details: {
          added,
          updated,
          unchanged
        }
      };
    } catch (error) {
      logger.error(`Permission sync failed: ${error.message}`);
      return {
        success: false,
        error: error.message
      };
    }
  }
}
