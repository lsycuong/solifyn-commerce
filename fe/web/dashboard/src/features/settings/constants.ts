export const EVENT_CATEGORIES = [
    {
        key: "payments",
        labelKey: "accordionPayments",
        events: ["payments.payment_received", "payments.payment_failed"],
    },
    {
        key: "payouts",
        labelKey: "accordionPayouts",
        events: [
            "payouts.payout_initiated",
            "payouts.payout_in_progress",
            "payouts.payout_processed",
            "payouts.payout_failed",
            "payouts.payout_on_hold",
        ],
    },
    {
        key: "refunds",
        labelKey: "accordionRefunds",
        events: ["refunds.refund_completed", "refunds.refund_failed"],
    },
    {
        key: "subscriptions",
        labelKey: "accordionSubscriptions",
        events: ["subscriptions.subscription_started"],
    },
    {
        key: "disputes",
        labelKey: "accordionDisputes",
        events: [
            "disputes.dispute_created",
            "disputes.dispute_challenged",
            "disputes.dispute_won",
            "disputes.dispute_lost",
        ],
    },
];

export const EVENT_FRIENDLY_LABELS: Record<string, string> = {
    "payments.payment_received": "Payment Received",
    "payments.payment_failed": "Payment Failed",
    "payouts.payout_initiated": "Payout Initiated",
    "payouts.payout_in_progress": "Payout In Progress",
    "payouts.payout_processed": "Payout Processed",
    "payouts.payout_failed": "Payout Failed",
    "payouts.payout_on_hold": "Payout On Hold",
    "refunds.refund_completed": "Refund Completed",
    "refunds.refund_failed": "Refund Failed",
    "subscriptions.subscription_started": "Subscription Started",
    "disputes.dispute_created": "Dispute Created",
    "disputes.dispute_challenged": "Dispute Challenged",
    "disputes.dispute_won": "Dispute Won",
    "disputes.dispute_lost": "Dispute Lost",
};
