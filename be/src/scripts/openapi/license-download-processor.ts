export function processLicensesAndDownloads(transformed: any) {
  // A. Duplicate PATCH /v1/licenses/{id}/instances/{instanceId} to POST version
  const instancePath = '/v1/licenses/{id}/instances/{instanceId}';
  if (transformed.paths[instancePath]?.patch) {
    transformed.paths[instancePath].post = JSON.parse(
      JSON.stringify(transformed.paths[instancePath].patch),
    );
    transformed.paths[instancePath].post.summary =
      'Update License Key Instance (POST)';
    transformed.paths[instancePath].post.description =
      'Alternative POST endpoint to update administrative details (like friendly display name or custom IP) of an active license device instance.';
    transformed.paths[instancePath].post.operationId =
      'licenses:updateInstancePost';
  }

  // B. Standardize POST /v1/licenses (Create License Key)
  if (transformed.paths['/v1/licenses']?.post) {
    transformed.paths['/v1/licenses'].post.requestBody = {
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['productId', 'customerId'],
            properties: {
              productId: {
                type: 'string',
                format: 'uuid',
                description:
                  'The unique product identifier (internal product ID or ID) for which the license key will be issued.',
              },
              customerId: {
                type: 'string',
                description:
                  'The unique customer identifier (internal customer ID or ID) who will own this license key.',
              },
              activationLimit: {
                type: 'integer',
                description:
                  'The maximum number of concurrent device or server activations allowed for this license key.',
              },
              expiryHours: {
                type: 'integer',
                description:
                  'Relative validity period of the license in hours starting from the time of creation.',
              },
              key: {
                type: 'string',
                description:
                  'Optional custom license key string. If not provided, a random uppercase cryptographic serial key (e.g., ABCD-EFGH) will be generated automatically.',
              },
            },
          },
        },
      },
    };
    transformed.paths['/v1/licenses'].post.responses['200'] = {
      description: 'Successfully created license.',
      content: {
        'application/json': {
          schema: {
            $ref: '#/components/schemas/License',
          },
        },
      },
    };
    delete transformed.paths['/v1/licenses'].post.responses['201'];
  }

  // C. Standardize PATCH /v1/licenses/{id} (Update License Key)
  if (transformed.paths['/v1/licenses/{id}']?.patch) {
    transformed.paths['/v1/licenses/{id}'].patch.requestBody = {
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              status: {
                type: 'string',
                enum: ['ACTIVE', 'DISABLED'],
              },
              activationLimit: {
                type: 'integer',
              },
              expiresAt: {
                type: 'string',
                format: 'date-time',
              },
            },
          },
        },
      },
    };
    transformed.paths['/v1/licenses/{id}'].patch.responses['200'] = {
      description: 'Successfully updated license.',
      content: {
        'application/json': {
          schema: {
            $ref: '#/components/schemas/License',
          },
        },
      },
    };
  }

  // D. Standardize PATCH and POST /v1/licenses/{id}/instances/{instanceId} (Update License Key Instance)
  for (const method of ['patch', 'post']) {
    if (transformed.paths[instancePath]?.[method]) {
      transformed.paths[instancePath][method].requestBody = {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                instanceName: {
                  type: 'string',
                  description:
                    'A new human-readable display name for this instance.',
                  example: 'MacBook Pro 16"',
                },
                ipAddress: {
                  type: 'string',
                  description: 'A new IP address to record for this instance.',
                  example: '203.0.113.42',
                },
              },
            },
          },
        },
      };
      transformed.paths[instancePath][method].responses['200'] = {
        description: 'Successfully updated instance.',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/Instance',
            },
          },
        },
      };
    }
  }

  // E. Standardize POST /v1/licenses/verify (Validate License Key)
  if (transformed.paths['/v1/licenses/verify']?.post) {
    transformed.paths['/v1/licenses/verify'].post.requestBody = {
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['key', 'productId'],
            properties: {
              key: {
                type: 'string',
                description: 'The license key to validate.',
              },
              productId: {
                type: 'string',
                format: 'uuid',
                description: 'The product ID associated with the license.',
              },
            },
          },
        },
      },
    };
    transformed.paths['/v1/licenses/verify'].post.responses['200'] = {
      description: 'License is valid.',
      content: {
        'application/json': {
          schema: {
            $ref: '#/components/schemas/LicenseValidationResponse',
          },
        },
      },
    };
  }

  // F. Standardize POST /v1/licenses/activate (Activate License Key)
  if (transformed.paths['/v1/licenses/activate']?.post) {
    transformed.paths['/v1/licenses/activate'].post.requestBody = {
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['key', 'deviceIdentifier', 'name'],
            properties: {
              key: {
                type: 'string',
                description: 'The license key.',
              },
              deviceIdentifier: {
                type: 'string',
                description:
                  'Unique identifier of the device/machine being activated.',
              },
              name: {
                type: 'string',
                description: 'A user-friendly label/name for the instance.',
              },
            },
          },
        },
      },
    };
    transformed.paths['/v1/licenses/activate'].post.responses['200'] = {
      description: 'Activation successful.',
      content: {
        'application/json': {
          schema: {
            $ref: '#/components/schemas/Instance',
          },
        },
      },
    };
  }

  // G. Standardize POST /v1/licenses/deactivate/{instanceId} (Deactivate Instance)
  if (transformed.paths['/v1/licenses/deactivate/{instanceId}']?.post) {
    transformed.paths['/v1/licenses/deactivate/{instanceId}'].post.requestBody =
      {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['key'],
              properties: {
                key: {
                  type: 'string',
                  description: 'The license key.',
                },
              },
            },
          },
        },
      };
    transformed.paths['/v1/licenses/deactivate/{instanceId}'].post.responses[
      '200'
    ] = {
      description: 'Instance deactivated successfully.',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              success: {
                type: 'boolean',
              },
            },
          },
        },
      },
    };
  }

  // K. Standardize path parameter descriptions
  if (transformed.paths['/v1/licenses/{id}']) {
    const item = transformed.paths['/v1/licenses/{id}'];
    for (const method of ['get', 'patch', 'delete']) {
      if (item[method]?.parameters) {
        for (const param of item[method].parameters) {
          if (param.name === 'id') {
            param.description = 'The unique license key ID.';
            param.schema = { type: 'string', format: 'uuid' };
          }
        }
      }
    }
  }

  if (transformed.paths['/v1/licenses/{id}/instances/{instanceId}']) {
    const item = transformed.paths['/v1/licenses/{id}/instances/{instanceId}'];
    for (const method of ['get', 'patch', 'post']) {
      if (item[method]?.parameters) {
        for (const param of item[method].parameters) {
          if (param.name === 'id') {
            param.description =
              'The unique administrative identifier (ID) of the parent license key.';
            param.schema = { type: 'string', format: 'uuid' };
          } else if (param.name === 'instanceId') {
            param.description =
              'The client-generated instance ID (hardware hash) or the internal database ID of the instance.';
          }
        }
      }
    }
  }

  // L. Remove x-business-id parameter from List License Keys parameter list
  if (transformed.paths['/v1/licenses']?.get?.parameters) {
    transformed.paths['/v1/licenses'].get.parameters = transformed.paths[
      '/v1/licenses'
    ].get.parameters.filter((p: any) => p.name !== 'x-business-id');
  }
}
export function replaceUUIDWithID(val: any) {
  if (!val || typeof val !== 'object') return;
  for (const key of Object.keys(val)) {
    if (key === 'format' && val[key] === 'uuid') {
      continue;
    }
    if (typeof val[key] === 'string') {
      val[key] = val[key]
        .replace(/\bUUID\b/g, 'ID')
        .replace(/\buuid\b/g, 'ID')
        .replace(/\bUUIDs\b/g, 'IDs')
        .replace(/\buuids\b/g, 'IDs')
        .replace(/UUID-formatted/gi, 'ID-formatted')
        .replace(/UUID string/gi, 'ID string');
    } else {
      replaceUUIDWithID(val[key]);
    }
  }
}
