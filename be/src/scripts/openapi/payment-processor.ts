export function processPaymentsAndOrders(transformed: any) {
  if (!transformed.components?.schemas) return;
  const schemas = transformed.components.schemas;

  // 1. Set exact schema descriptions
  if (schemas.PaymentResponseDto) {
    schemas.PaymentResponseDto.description =
      'Represents an order (payment) processed under your business, containing customer, billing, product cart, and refund details.';
  }
  if (schemas.InvoiceResponseDto) {
    schemas.InvoiceResponseDto.description =
      'Represents a generated invoice for an order.';
  }

  // 2. Map references
  const updateRefs = (val: any) => {
    if (!val || typeof val !== 'object') return;
    for (const key of Object.keys(val)) {
      if (key === '$ref' && typeof val[key] === 'string') {
        val[key] = val[key]
          .replace(/#\/components\/schemas\/PaymentResponseDto$/, '#/components/schemas/Order')
          .replace(/#\/components\/schemas\/PaymentListResponseDto$/, '#/components/schemas/OrderList')
          .replace(/#\/components\/schemas\/UpdateOrderDto$/, '#/components/schemas/OrderUpdate')
          .replace(/#\/components\/schemas\/UpdateOrderBillingDto$/, '#/components/schemas/OrderBillingUpdate')
          .replace(/#\/components\/schemas\/InvoiceResponseDto$/, '#/components/schemas/Invoice')
          .replace(/#\/components\/schemas\/RefundPaymentRequestDto$/, '#/components/schemas/OrderRefundCreate')
          .replace(/#\/components\/schemas\/OrderCustomerDto$/, '#/components/schemas/OrderCustomer')
          .replace(/#\/components\/schemas\/OrderBillingDto$/, '#/components/schemas/OrderBilling')
          .replace(/#\/components\/schemas\/OrderProductCartDto$/, '#/components/schemas/OrderProductCart')
          .replace(/#\/components\/schemas\/OrderDetailDto$/, '#/components/schemas/OrderDetail')
          .replace(/#\/components\/schemas\/OrderRefundDto$/, '#/components/schemas/OrderRefund')
          .replace(/#\/components\/schemas\/RefundResponseDto$/, '#/components/schemas/Refund');
      } else {
        updateRefs(val[key]);
      }
    }
  };

  updateRefs(transformed.paths);
  updateRefs(transformed.components);

  // 3. Rename schema definitions
  const renameSchema = (oldName: string, newName: string) => {
    if (schemas[oldName]) {
      schemas[newName] = schemas[oldName];
      delete schemas[oldName];
    }
  };

  renameSchema('PaymentResponseDto', 'Order');
  renameSchema('PaymentListResponseDto', 'OrderList');
  renameSchema('UpdateOrderDto', 'OrderUpdate');
  renameSchema('UpdateOrderBillingDto', 'OrderBillingUpdate');
  renameSchema('InvoiceResponseDto', 'Invoice');
  renameSchema('RefundPaymentRequestDto', 'OrderRefundCreate');
  renameSchema('OrderCustomerDto', 'OrderCustomer');
  renameSchema('OrderBillingDto', 'OrderBilling');
  renameSchema('OrderProductCartDto', 'OrderProductCart');
  renameSchema('OrderDetailDto', 'OrderDetail');
  renameSchema('OrderRefundDto', 'OrderRefund');
  renameSchema('RefundResponseDto', 'Refund');

  // 4. Handle paths:
  // Move and merge any path starting with '/v1/payments' to '/v1/orders'
  const pathKeys = Object.keys(transformed.paths);
  for (const pathKey of pathKeys) {
    if (pathKey.startsWith('/v1/payments')) {
      const orderPathKey = pathKey.replace('/v1/payments', '/v1/orders');
      const pathItem = transformed.paths[pathKey];

      if (!transformed.paths[orderPathKey]) {
        transformed.paths[orderPathKey] = pathItem;
      } else {
        // Merge methods if both exists
        for (const method of Object.keys(pathItem)) {
          if (['get', 'post', 'put', 'patch', 'delete', 'options', 'head'].includes(method)) {
            transformed.paths[orderPathKey][method] = pathItem[method];
          }
        }
      }

      // Delete the payments path key
      delete transformed.paths[pathKey];
    }
  }

  // Ensure that trailing slashes are unified (e.g. /v1/orders/ to /v1/orders) to match get.mdx/list.mdx expectations
  if (transformed.paths['/v1/orders/']) {
    transformed.paths['/v1/orders'] = {
      ...transformed.paths['/v1/orders'],
      ...transformed.paths['/v1/orders/'],
    };
    delete transformed.paths['/v1/orders/'];
  }
}
