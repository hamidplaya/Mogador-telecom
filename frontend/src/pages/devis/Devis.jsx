import { DevisProvider } from "../../context/DevisContext";
import PageHeader from "../../layoutes/admin/PageHeader";
import DevisList from "./DevisList";

export default function Devis(){

    return <>
    <DevisProvider>
        <PageHeader title="Devis" desc="Gestion des Devis" bred="Devis" page="Listes des Devis"/>
        <div className="row">
            <div className="col-md-12">
                <DevisList/>
            </div>
        </div>
    </DevisProvider>
    </>
}
