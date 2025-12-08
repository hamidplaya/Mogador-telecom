//DeliveryNotes.jsx
import { DeliveryNotesProvider } from "../../context/DeliveryNotesContext";
import PageHeader from "../../layoutes/admin/PageHeader";
import DeliveryNotesList from "./DeliveryNotesList";

export default function DeliveryNotes(){

    return <>
    <DeliveryNotesProvider>
        <PageHeader title="Bons de livraison" desc="Gestion des Bons de livraison" bred="Bons de livraison" page="Listes des Bons de livraison"/>
        <div className="row">
            <div className="col-md-12">
                {<DeliveryNotesList/>}
            </div>
        </div>
    </DeliveryNotesProvider>
    </>
}
