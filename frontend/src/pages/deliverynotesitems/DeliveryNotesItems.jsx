//DeliveryNotesItems.jsx
import { useState } from "react";
import PageHeader from "../../layoutes/admin/PageHeader";
import { DeliveryNoteItemInfo } from "./DeliveryNoteItemInfo";
import { DeliveryNotesItemsProvider } from "../../context/DeliveryNotesItemsContext";
import DeliveryNoteItemList from "./DeliveryNoteItemList";

export default function DeliveryNotesItems(){
    const [deliveryNoteInfo, setDeliveryNoteInfo] = useState(null);
    return <>
    <DeliveryNotesItemsProvider>
        <PageHeader title="Bons de livraison" desc="Gestion des Bons de livraison" bred="Bons de livraison" page="Listes des Bons de livraison"/>
        <DeliveryNoteItemInfo deliveryNoteInfo={deliveryNoteInfo} />
        <div className="row">
            <div className="col-md-12">
                {<DeliveryNoteItemList selectedDeliveryNote={setDeliveryNoteInfo} />}
            </div>
        </div>
    </DeliveryNotesItemsProvider>
    </>
}
