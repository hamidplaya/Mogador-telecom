//Payments.jsx
import { InvoiceDashboardProvider } from "../../context/InvoiceDashboardContext";
import { PaymentsProvider } from "../../context/PaymentContext";
import PageHeader from "../../layoutes/admin/PageHeader";
import PaymentsList from "./PaymentsList";

export default function Payments() {

    return (
        <PaymentsProvider>
            <InvoiceDashboardProvider>
                    <PageHeader
                        title="Payments"
                        desc="Bienvenue sur votre tableau de Payments"
                        bred="Payments"
                        page="Payments"
                    />
                    <PaymentsList />
            </InvoiceDashboardProvider>
        </PaymentsProvider>
    );
}
