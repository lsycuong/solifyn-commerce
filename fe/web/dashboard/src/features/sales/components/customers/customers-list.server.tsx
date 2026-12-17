import { SalesService } from "../../services/sales.service";
import { CustomersListClient } from "./customers-list.client";
import { ICustomer } from "../../types/customer";

export async function CustomersListServer({ locale }: { locale: string }) {
    let customers: ICustomer[] = [];
    let total = 0;

    try {
        const response = await SalesService.getCustomers();
        customers = response?.items || (Array.isArray(response) ? response : []);
        total = response?.total ?? customers.length;
    } catch (error) {
        console.error("[CustomersListServer] Failed to fetch data:", error);
    }


    return (
        <CustomersListClient
            initialCustomers={customers}
            initialTotal={total}
            locale={locale}
        />
    );
}
