//PurchaseOrderItem.jsx
import { useState } from "react";
import { PurchaseOrderItemsProvider } from "../../context/PurchaseOrderItemsContext";
import PageHeader from "../../layoutes/admin/PageHeader";
import { PurchaseOrderItemInfo } from "./PurchaseOrderItemInfo";
import PurchaseOrderItemList from "./PurchaseOrderItemList";

export default function PurchaseOrderItem(){
    const [purchaseOrderInfo, setPurchaseOrderInfo] = useState(null);
    return <>
    <PurchaseOrderItemsProvider>
        <PageHeader title="Bons de commande" desc="Gestion des Bons de commande" bred="Bons de commande" page="Listes des Bons de commande"/>
        <PurchaseOrderItemInfo purchaseOrderInfo={purchaseOrderInfo} />
        <div className="row">
            <div className="col-md-12">
                {<PurchaseOrderItemList selectedPurchaseOrder={setPurchaseOrderInfo} />}
            </div>
        </div>
    </PurchaseOrderItemsProvider>
    </>
}
