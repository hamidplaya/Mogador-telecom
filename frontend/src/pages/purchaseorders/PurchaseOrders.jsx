//PurchaseOrders.jsx
import { PurchaseOrdersProvider } from "../../context/PurchaseOrdersContext";
import PageHeader from "../../layoutes/admin/PageHeader";
import PurchaseOrdersList from "./PurchaseOrdersList";

export default function PurchaseOrders(){

    return <>
    <PurchaseOrdersProvider>
        <PageHeader title="Bons de commande" desc="Gestion des Bons de commande" bred="Bons de commande" page="Listes des Bons de commande"/>
        <div className="row">
            <div className="col-md-12">
                {<PurchaseOrdersList/>}
            </div>
        </div>
    </PurchaseOrdersProvider>
    </>
}
