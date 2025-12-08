//InvoiceDashboard.jsx
import { useState } from "react";
import { InvoicesProvider } from "../../../context/InvoicesContext";
import PageHeader from "../../../layoutes/admin/PageHeader";
import { InvoiceDashboardProvider } from "../../../context/InvoiceDashboardContext";
//import WidgetInvoice from "./WidgetInvoice";
import InvoiceDashboardList from "./InvoiceDashboardList";
import { PaymentsProvider } from "../../../context/PaymentContext";

export default function InvoiceDashboard() {
    const [invoiceData, setInvoiceData] = useState(null);

    return <>
        <InvoicesProvider>
            <InvoiceDashboardProvider>
                <PaymentsProvider>
                    <PageHeader
                        /**/title="Invoice Dashboard"
                        desc={
                            invoiceData
                                ? <span className="text-red">{invoiceData.number}</span>
                                : <span className="text-muted">Invoice Dashboard</span>
                        }
                        bred="Invoice Dashboard"
                        page="Invoice Dashboard"
                    />
                    {/**/<InvoiceDashboardList onInvoiceLoaded={setInvoiceData} />}
                </PaymentsProvider>
            </InvoiceDashboardProvider>
        </InvoicesProvider>
    </>
}
