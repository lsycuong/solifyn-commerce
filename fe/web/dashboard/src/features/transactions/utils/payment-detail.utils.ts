export const computeBreakdown = (payment: any, ledgerEntries: any[]) => {
  let paymentAmount = 0;
  let refundAmount = 0;
  let taxAmount = 0;
  let feeAmount = 0;
  let taxDetails = { tax: 0, reversal: 0 };
  let feeDetails = { payment: 0, refund: 0, items: [] as any[] };

  ledgerEntries.forEach(e => {
    const val = e.is_credit ? e.amount : -e.amount;

    if (e.event_type === 'payment') {
      paymentAmount += Math.abs(val);
    } else if (e.event_type === 'refund') {
      refundAmount += val;
    } else if (e.event_type === 'tax') {
      taxAmount += val;
      taxDetails.tax += val;
    } else if (e.event_type === 'tax_reversal') {
      taxAmount += val;
      taxDetails.reversal += val;
    } else if (e.event_type === 'payment_fees') {
      feeAmount += val;
      feeDetails.payment += val;
      if ((e as any).description && e.amount) {
        feeDetails.items.push({ name: (e as any).description, amount: e.amount });
      }
    } else if (e.event_type === 'refund_fees' || e.event_type === 'refund_fees_reversal') {
      feeAmount += val;
      feeDetails.refund += val;
    }
  });

  const FEE_CONFIG = {
    FIXED: {
      CARD: 30,    // $0.30
      RADAR: 7,    // $0.07
    },
    PERCENTAGE: {
      PROCESSING: 2.7 / 100,
      CROSS_BORDER: 1.5 / 100,
      ORCHESTRATION: 0.8 / 100,
      DEFAULT_APP_FEE: 2.2 / 100,
    },
    THRESHOLD: {
      BILLING_DISPLAY: 50, // Ngưỡng để hiển thị tách biệt phí Billing
    }
  };

  const KnownFeeTypeMap: Record<string, string> = {
    application_fee: 'breakdown.applicationFee',
    stripe_domestic_processing_fee: 'breakdown.paymentProcessing',
    stripe_international_processing_fee: 'breakdown.paymentProcessing',
    stripe_standard_processing_fee: 'breakdown.paymentProcessing',
    stripe_fixed_processing_fee: 'breakdown.fixedCard',
    stripe_billing_fee: 'breakdown.billing',
    billing_percentage_fee: 'breakdown.billing',
    stripe_radar_fee: 'breakdown.radarFee',
    three_ds_fixed_fee: 'breakdown.radarFee',
    cross_border_percentage_fee: 'breakdown.crossBorder',
    orchestration_percentage_fee: 'breakdown.orchestration'
  };

  if (payment?.feesBreakdown && Array.isArray(payment.feesBreakdown) && payment.feesBreakdown.length > 0) {
    let totalFees = 0;
    payment.feesBreakdown.forEach((fee: any) => {
      const feeFloat = fee.amount || 0;
      totalFees += feeFloat;

      if (feeFloat !== 0) {
        feeDetails.items.push({
          name: fee.name || fee.type || 'Fee',
          amount: feeFloat
        });
      }
    });
    feeAmount = -totalFees;
  } else if (feeDetails.items.length === 0) {
    const total = payment?.total_amount || 0;
    const net = payment?.amount_after_fees || 0;
    const totalFees = total - net;

    if (totalFees > 0) {
      const divisor = getCurrencyDivisor(payment?.currency || 'USD');
      const fixedCardFee = FEE_CONFIG.FIXED.CARD / divisor;
      const radarFee = FEE_CONFIG.FIXED.RADAR / divisor;

      // 2. Xác định tỷ lệ Application Fee từ metadata hoặc default
      const appFeeRate = payment?.application_fee_percent
        ? payment.application_fee_percent / 100
        : FEE_CONFIG.PERCENTAGE.DEFAULT_APP_FEE;

      // 3. Tính toán giá trị dựa trên tỷ lệ
      const processingAmt = total * FEE_CONFIG.PERCENTAGE.PROCESSING;
      const appFeeAmt = total * appFeeRate;
      const crossBorderAmt = total * FEE_CONFIG.PERCENTAGE.CROSS_BORDER;
      const orchestrationAmt = total * FEE_CONFIG.PERCENTAGE.ORCHESTRATION;

      // 4. Tính toán phần dư (Residual/Billing Fee)
      const calculatedFeesSum =
        fixedCardFee +
        radarFee +
        processingAmt +
        appFeeAmt +
        crossBorderAmt +
        orchestrationAmt;

      let billingAmt = totalFees - calculatedFeesSum;
      let finalProcessingAmt = processingAmt;

      // 5. Xử lý logic hiển thị cho Billing Fee (Phân bổ nếu dưới ngưỡng)
      const thresholdBilling = FEE_CONFIG.THRESHOLD.BILLING_DISPLAY / divisor;
      const shouldDisplayBillingSeparately = billingAmt >= thresholdBilling;

      if (!shouldDisplayBillingSeparately) {
        finalProcessingAmt += billingAmt;
        billingAmt = 0;
      }

      // 6. Xây dựng cấu trúc Breakdown (feeDetails.items)
      if (appFeeAmt > 0) {
        feeDetails.items.push({
          name: 'breakdown.applicationFee',
          amount: parseFloat(appFeeAmt.toFixed(4))
        });
      }

      if (finalProcessingAmt > 0) {
        feeDetails.items.push({
          name: 'breakdown.paymentProcessing',
          amount: parseFloat(finalProcessingAmt.toFixed(4))
        });
      }

      if (billingAmt > 0) {
        feeDetails.items.push({
          name: 'breakdown.billing',
          amount: parseFloat(billingAmt.toFixed(4))
        });
      }

      feeDetails.items.push({
        name: 'breakdown.fixedCard',
        amount: parseFloat(fixedCardFee.toFixed(4))
      });

      if (crossBorderAmt > 0) {
        feeDetails.items.push({
          name: 'breakdown.crossBorder',
          amount: parseFloat(crossBorderAmt.toFixed(4))
        });
      }

      if (orchestrationAmt > 0) {
        feeDetails.items.push({
          name: 'breakdown.orchestration',
          amount: parseFloat(orchestrationAmt.toFixed(4))
        });
      }

      if (radarFee > 0) {
        feeDetails.items.push({
          name: 'breakdown.radarFee',
          amount: parseFloat(radarFee.toFixed(4))
        });
      }

      feeAmount = -totalFees;
    }
  }

  return {
    paymentAmount,
    refundAmount,
    taxAmount,
    feeAmount,
    taxDetails,
    feeDetails,
    netAmount: payment?.amount_after_fees
      ? (payment.amount_after_fees + refundAmount)
      : (paymentAmount + refundAmount + taxAmount + feeAmount)
  };
}

import { getCurrencyDivisor } from "@/lib/currencies";

export const formatCurrency = (amount: number, currency: string = 'USD') => {
  return Math.abs(amount).toLocaleString('en-US', {
    style: 'currency',
    currency: currency || 'USD'
  });
};
