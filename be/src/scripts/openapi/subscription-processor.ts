export function processSubscriptions(transformed: any) {
  if (!transformed.components?.schemas || !transformed.paths) return;

  const schemas = transformed.components.schemas;

  // Set exact schema descriptions
  if (schemas.CustomerSubscriptionResponseDto) {
    schemas.CustomerSubscriptionResponseDto.description =
      'Represents a customer subscription membership resource, containing current billing terms, plan, status, and metadata.';
  }

  if (schemas.SubscriptionDetailResponseDto) {
    schemas.SubscriptionDetailResponseDto.description =
      'Represents detailed information about a customer subscription including active base product configuration, billing and payment history, and purchased add-ons.';
  }

  if (schemas.SubscriptionSeatAdjustmentResponseDto) {
    schemas.SubscriptionSeatAdjustmentResponseDto.description =
      'Represents the detailed cost and billing impact of adjusting subscription seat add-on quantities.';
  }

  // Duplicate trailing slash for paths
  const subscriptionPaths = [
    '/v1/subscriptions',
    '/v1/subscriptions/{id}',
    '/v1/subscriptions/{subscriptionId}/{action}',
  ];

  // Disabled duplicate trailing slash paths for Speakeasy compatibility
  /*
  for (const pathKey of subscriptionPaths) {
    const slashPathKey = `${pathKey}/`;
    if (transformed.paths[pathKey] && !transformed.paths[slashPathKey]) {
      transformed.paths[slashPathKey] = JSON.parse(
        JSON.stringify(transformed.paths[pathKey]),
      );
    }
  }
  */

  // Helper function to update references recursively
  const updateRefs = (val: any) => {
    if (!val || typeof val !== 'object') return;
    for (const key of Object.keys(val)) {
      if (key === '$ref' && typeof val[key] === 'string') {
        val[key] = val[key]
          .replace(
            /#\/components\/schemas\/CustomerSubscriptionResponseDto$/,
            '#/components/schemas/Subscription',
          )
          .replace(
            /#\/components\/schemas\/SubscriptionDetailResponseDto$/,
            '#/components/schemas/SubscriptionDetail',
          )
          .replace(
            /#\/components\/schemas\/SubscriptionSeatAdjustmentResponseDto$/,
            '#/components/schemas/SubscriptionSeatAdjustment',
          )
          .replace(
            /#\/components\/schemas\/SubscriptionActionDto$/,
            '#/components/schemas/SubscriptionAction',
          )
          .replace(
            /#\/components\/schemas\/ResolvedAddonDto$/,
            '#/components/schemas/ResolvedAddon',
          )
          .replace(
            /#\/components\/schemas\/SubscriptionDetailProductDto$/,
            '#/components/schemas/SubscriptionDetailProduct',
          )
          .replace(
            /#\/components\/schemas\/CustomerSubscriptionsListResponseDto$/,
            '#/components/schemas/SubscriptionList',
          );
      } else {
        updateRefs(val[key]);
      }
    }
  };

  // Run reference update on paths and components
  updateRefs(transformed.paths);
  updateRefs(transformed.components);

  // Set the response for subscriptions action endpoint
  for (const pathKey of [
    '/v1/subscriptions/{subscriptionId}/{action}',
    '/v1/subscriptions/{subscriptionId}/{action}/',
  ]) {
    const actionPath = transformed.paths[pathKey];
    if (actionPath?.post) {
      actionPath.post.responses['201'] = {
        description: 'Subscription action processed successfully.',
        content: {
          'application/json': {
            schema: {
              oneOf: [
                { $ref: '#/components/schemas/Subscription' },
                { $ref: '#/components/schemas/SubscriptionSeatAdjustment' },
              ],
            },
          },
        },
      };
    }
  }

  // Rename schema definitions to keep them clean
  if (schemas.CustomerSubscriptionResponseDto) {
    schemas.Subscription = schemas.CustomerSubscriptionResponseDto;
    delete schemas.CustomerSubscriptionResponseDto;
  }
  if (schemas.SubscriptionDetailResponseDto) {
    schemas.SubscriptionDetail = schemas.SubscriptionDetailResponseDto;
    delete schemas.SubscriptionDetailResponseDto;
  }
  if (schemas.SubscriptionSeatAdjustmentResponseDto) {
    schemas.SubscriptionSeatAdjustment = schemas.SubscriptionSeatAdjustmentResponseDto;
    delete schemas.SubscriptionSeatAdjustmentResponseDto;
  }
  if (schemas.SubscriptionActionDto) {
    schemas.SubscriptionAction = schemas.SubscriptionActionDto;
    delete schemas.SubscriptionActionDto;
  }
  if (schemas.ResolvedAddonDto) {
    schemas.ResolvedAddon = schemas.ResolvedAddonDto;
    delete schemas.ResolvedAddonDto;
  }
  if (schemas.SubscriptionDetailProductDto) {
    schemas.SubscriptionDetailProduct = schemas.SubscriptionDetailProductDto;
    delete schemas.SubscriptionDetailProductDto;
  }

  if (schemas.CustomerSubscriptionsListResponseDto) {
    schemas.SubscriptionList = schemas.CustomerSubscriptionsListResponseDto;
    delete schemas.CustomerSubscriptionsListResponseDto;
  }
}
