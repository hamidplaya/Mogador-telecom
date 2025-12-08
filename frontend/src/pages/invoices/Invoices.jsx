//Invoices.jsx
import { InvoiceDashboardProvider } from "../../context/InvoiceDashboardContext";
import { InvoicesProvider } from "../../context/InvoicesContext";
import { PaymentsProvider } from "../../context/PaymentContext";
import PageHeader from "../../layoutes/admin/PageHeader";
import InvoicesList from "./InvoicesList";

export default function Invoices(){

    return <>
    <InvoicesProvider>
        <InvoiceDashboardProvider>
        <PaymentsProvider>
            <PageHeader title="Factures" desc="Gestion des Factures" bred="Factures" page="Listes des Factures"/>
            <div className="row">
                <div className="col-md-12">
                    {<InvoicesList/>}
                </div>
            </div>
        </PaymentsProvider>
        </InvoiceDashboardProvider>
    </InvoicesProvider>
    </>
}
