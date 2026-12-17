export function processProductsAndDiscounts(transformed: any) {
  if (!transformed.components?.schemas) return;
  const schemas = transformed.components.schemas;

  // Set exact schema description for Product
  if (schemas.ProductResponseDto) {
    schemas.ProductResponseDto.description =
      'Represents a product item created under your business, containing core pricing, status, license behavior, subscription settings, and metadata details.';
  }

  // Set exact schema description for Discount
  if (schemas.DiscountResponseDto) {
    schemas.DiscountResponseDto.description =
      'Represents a discount code created under your business, containing type, amount, usage limits, and expiration details.';
  }

  // Set exact schema description for License
  if (schemas.LicenseResponseDto) {
    schemas.LicenseResponseDto.description =
      'Represents a cryptographically secure software license key issued to a customer upon purchase or manual issuance.';
  }

  // Set exact schema description for Instance
  if (schemas.InstanceResponseDto) {
    schemas.InstanceResponseDto.description =
      'Represents an active device or software instance that has been activated against a license key.';
  }

  // Inline responses for Products
  if (transformed.paths['/v1/products']?.get) {
    transformed.paths['/v1/products'].get.responses['200'] = {
      description: 'Successfully retrieved products list.',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['items', 'pagination'],
            properties: {
              items: {
                type: 'array',
                items: {
                  $ref: '#/components/schemas/Product',
                },
              },
              pagination: {
                type: 'object',
                required: ['total_count', 'max_page'],
                properties: {
                  total_count: {
                    type: 'integer',
                    description: 'Total number of items matching filters.',
                  },
                  max_page: {
                    type: 'integer',
                    description:
                      'Maximum page index available based on current page size.',
                  },
                },
              },
            },
          },
        },
      },
    };
  }

  if (transformed.paths['/v1/products/{id}']?.delete) {
    transformed.paths['/v1/products/{id}'].delete.responses['200'] = {
      description: 'Product archived successfully.',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              message: {
                type: 'string',
                example: 'Product archived successfully',
              },
            },
          },
        },
      },
    };
  }

  if (transformed.paths['/v1/products/{id}/unarchive']?.post) {
    transformed.paths['/v1/products/{id}/unarchive'].post.responses['200'] = {
      description: 'Product unarchived successfully.',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              message: {
                type: 'string',
                example: 'Product unarchived successfully',
              },
            },
          },
        },
      },
    };
  }

  // Inline responses for Discounts
  if (transformed.paths['/v1/discounts']?.get) {
    transformed.paths['/v1/discounts'].get.responses['200'] = {
      description: 'Successfully retrieved discounts list.',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['items', 'total', 'total_count', 'pagination'],
            properties: {
              items: {
                type: 'array',
                items: {
                  $ref: '#/components/schemas/Discount',
                },
              },
              total: {
                type: 'integer',
                description: 'Total number of items matching filters.',
              },
              total_count: {
                type: 'integer',
                description: 'Total number of items matching filters (alias).',
              },
              pagination: {
                type: 'object',
                required: ['total', 'total_count', 'max_page'],
                properties: {
                  total: {
                    type: 'integer',
                    description: 'Total number of items matching filters.',
                  },
                  total_count: {
                    type: 'integer',
                    description:
                      'Total number of items matching filters (alias).',
                  },
                  max_page: {
                    type: 'integer',
                    description:
                      'Maximum page index available based on current page size.',
                  },
                },
              },
            },
          },
        },
      },
    };
  }

  if (transformed.paths['/v1/discounts/{id}']?.delete) {
    transformed.paths['/v1/discounts/{id}'].delete.responses['200'] = {
      description: 'Discount deleted successfully.',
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

  // Helper function to update references recursively
  const updateRefs = (val: any) => {
    if (!val || typeof val !== 'object') return;
    for (const key of Object.keys(val)) {
      if (key === '$ref' && typeof val[key] === 'string') {
        val[key] = val[key]
          .replace(
            /#\/components\/schemas\/ProductResponseDto$/,
            '#/components/schemas/Product',
          )
          .replace(
            /#\/components\/schemas\/CreateProductDto$/,
            '#/components/schemas/ProductCreate',
          )
          .replace(
            /#\/components\/schemas\/UpdateProductDto$/,
            '#/components/schemas/ProductUpdate',
          )
          .replace(
            /#\/components\/schemas\/DiscountResponseDto$/,
            '#/components/schemas/Discount',
          )
          .replace(
            /#\/components\/schemas\/CreateDiscountDto$/,
            '#/components/schemas/DiscountCreate',
          )
          .replace(
            /#\/components\/schemas\/UpdateDiscountDto$/,
            '#/components/schemas/DiscountUpdate',
          )
          .replace(
            /#\/components\/schemas\/LicenseResponseDto$/,
            '#/components/schemas/License',
          )
          .replace(
            /#\/components\/schemas\/InstanceResponseDto$/,
            '#/components/schemas/Instance',
          )
          .replace(
            /#\/components\/schemas\/LicenseValidationResponseDto$/,
            '#/components/schemas/LicenseValidationResponse',
          )
          .replace(
            /#\/components\/schemas\/AddonResponseDto$/,
            '#/components/schemas/Addon',
          )
          .replace(
            /#\/components\/schemas\/CreateAddonDto$/,
            '#/components/schemas/AddonCreate',
          )
          .replace(
            /#\/components\/schemas\/UpdateAddonDto$/,
            '#/components/schemas/AddonUpdate',
          );
      } else {
        updateRefs(val[key]);
      }
    }
  };

  // Run reference update on paths and components
  updateRefs(transformed.paths);
  updateRefs(transformed.components);

  // Rename schema definitions
  if (schemas.ProductResponseDto) {
    schemas.Product = schemas.ProductResponseDto;
    delete schemas.ProductResponseDto;
  }
  if (schemas.CreateProductDto) {
    schemas.ProductCreate = schemas.CreateProductDto;
    delete schemas.CreateProductDto;
  }
  if (schemas.UpdateProductDto) {
    schemas.ProductUpdate = schemas.UpdateProductDto;
    delete schemas.UpdateProductDto;
  }

  if (schemas.DiscountResponseDto) {
    schemas.Discount = schemas.DiscountResponseDto;
    delete schemas.DiscountResponseDto;
  }
  if (schemas.CreateDiscountDto) {
    schemas.DiscountCreate = schemas.CreateDiscountDto;
    delete schemas.CreateDiscountDto;
  }
  if (schemas.UpdateDiscountDto) {
    schemas.DiscountUpdate = schemas.UpdateDiscountDto;
    delete schemas.UpdateDiscountDto;
  }

  if (schemas.LicenseResponseDto) {
    schemas.License = schemas.LicenseResponseDto;
    delete schemas.LicenseResponseDto;
  }
  if (schemas.InstanceResponseDto) {
    schemas.Instance = schemas.InstanceResponseDto;
    delete schemas.InstanceResponseDto;
  }
  if (schemas.LicenseValidationResponseDto) {
    schemas.LicenseValidationResponse = schemas.LicenseValidationResponseDto;
    delete schemas.LicenseValidationResponseDto;
  }

  if (schemas.AddonResponseDto) {
    schemas.Addon = schemas.AddonResponseDto;
    delete schemas.AddonResponseDto;
  }
  if (schemas.CreateAddonDto) {
    schemas.AddonCreate = schemas.CreateAddonDto;
    delete schemas.CreateAddonDto;
  }
  if (schemas.UpdateAddonDto) {
    schemas.AddonUpdate = schemas.UpdateAddonDto;
    delete schemas.UpdateAddonDto;
  }

  // Delete unneeded wrapper schemas
  delete schemas.ProductListResponseDto;
  // delete schemas.ProductMessageResponseDto;
  delete schemas.PaginationDto;
  delete schemas.CreateLicenseDto;
  delete schemas.UpdateLicenseDto;
  delete schemas.ActivateLicenseDto;
  delete schemas.ValidateLicenseDto;
  delete schemas.VerifyLicenseDto;
  delete schemas.ClientVerifyDto;
  delete schemas.ClientActivateDto;
  delete schemas.ClientDeactivateDto;
  delete schemas.ClientDeactivateInstanceDto;
}
