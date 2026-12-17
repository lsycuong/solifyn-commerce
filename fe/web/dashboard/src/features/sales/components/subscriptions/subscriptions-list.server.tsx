import { SubscriptionsListClient } from "./subscriptions-list.client";

export async function SubscriptionsListServer({ locale }: { locale: string }) {
    return (
        <SubscriptionsListClient
            locale={locale}
        />
    );
}
