import { DevisDetailProvider } from "../../context/DevisDetailContext";
import PageHeader from "../../layoutes/admin/PageHeader";
import DevisDetailList from "./DevisDetailList";

export default function DevisDetail(){

    return <>
    <DevisDetailProvider>
        <PageHeader title="Détail du devis" desc="Gestion des Détail du devis" bred="Détail du devis" page="Listes des Détail du devis"/>
        <div className="row">
            <div className="col-md-12">
                {<DevisDetailList/>}
            </div>
        </div>
    </DevisDetailProvider>
    </>
}
