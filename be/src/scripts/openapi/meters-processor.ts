export function processMeters(transformed: any) {
  if (!transformed.components?.schemas || !transformed.paths) return;

  const schemas = transformed.components.schemas;

  if (schemas.MeterResponseDto) {
    schemas.MeterResponseDto.description =
      'Represents a usage meter configured for event-based billing, including the tracked event name, aggregation strategy, optional filters, and archive status.';
  }

  if (schemas.MeterDetailResponseDto) {
    schemas.MeterDetailResponseDto.description =
      'Represents a usage meter with its most recent usage events and total usage event count.';
  }

  if (schemas.MeterEventsResponseDto) {
    schemas.MeterEventsResponseDto.description =
      'Represents a paginated-like response containing recent usage events recorded for a meter.';
  }

  if (schemas.MeterQuantitiesResponseDto) {
    schemas.MeterQuantitiesResponseDto.description =
      'Represents aggregated usage quantities and calculated product costs for a meter within a selected date range.';
  }

  const duplicateTrailingSlashPaths = [
    '/v1/meters',
    '/v1/meters/{id}',
    '/v1/meters/{id}/events',
    '/v1/meters/{id}/quantities',
  ];

  // Disabled duplicate trailing slash paths for Speakeasy compatibility
  /*
  for (const pathKey of duplicateTrailingSlashPaths) {
    const slashPathKey = `${pathKey}/`;
    if (transformed.paths[pathKey] && !transformed.paths[slashPathKey]) {
      transformed.paths[slashPathKey] = JSON.parse(
        JSON.stringify(transformed.paths[pathKey]),
      );
    }
  }
  */

  const updateResponseSchema = (
    pathKey: string,
    method: 'get' | 'post' | 'patch' | 'delete',
    status: string,
    schema: any,
    description: string,
  ) => {
    const operation = transformed.paths[pathKey]?.[method];
    if (!operation) return;

    operation.responses = operation.responses || {};
    operation.responses[status] = {
      description,
      content: {
        'application/json': {
          schema,
        },
      },
    };
  };

  for (const pathKey of ['/v1/meters', '/v1/meters/']) {
    updateResponseSchema(
      pathKey,
      'get',
      '200',
      {
        type: 'array',
        items: { $ref: '#/components/schemas/MeterResponseDto' },
      },
      'Meters retrieved successfully.',
    );
    updateResponseSchema(
      pathKey,
      'post',
      '201',
      { $ref: '#/components/schemas/MeterResponseDto' },
      'Meter created successfully.',
    );
  }

  for (const pathKey of ['/v1/meters/{id}', '/v1/meters/{id}/']) {
    updateResponseSchema(
      pathKey,
      'get',
      '200',
      { $ref: '#/components/schemas/MeterDetailResponseDto' },
      'Meter retrieved successfully.',
    );
    updateResponseSchema(
      pathKey,
      'patch',
      '200',
      { $ref: '#/components/schemas/MeterResponseDto' },
      'Meter updated successfully.',
    );
  }

  for (const pathKey of ['/v1/meters/{id}/events', '/v1/meters/{id}/events/']) {
    updateResponseSchema(
      pathKey,
      'get',
      '200',
      { $ref: '#/components/schemas/MeterEventsResponseDto' },
      'Meter events retrieved successfully.',
    );
  }

  for (const pathKey of [
    '/v1/meters/{id}/quantities',
    '/v1/meters/{id}/quantities/',
  ]) {
    updateResponseSchema(
      pathKey,
      'get',
      '200',
      { $ref: '#/components/schemas/MeterQuantitiesResponseDto' },
      'Meter quantities retrieved successfully.',
    );
  }
}
