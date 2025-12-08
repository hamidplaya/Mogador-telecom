//DevisDetail.jsx
import { useState } from "react";
import { DevisDetailProvider } from "../../context/DevisDetailContext";
import PageHeader from "../../layoutes/admin/PageHeader";
import DevisDetailList from "./DevisDetailList";
import { DevisDetailInfo } from "./DevisDetailInfo";

export default function DevisDetail(){
    const [devisInfo, setDevisInfo] = useState(null);
    return <>
    <DevisDetailProvider>
        <PageHeader title="Détail du devis" desc="Gestion des Détail du devis" bred="Détail du devis" page="Listes des Détail du devis"/>

        <DevisDetailInfo devisInfo={devisInfo} />

        <div className="row">
            <div className="col-md-12">
                {<DevisDetailList selecteddevisDetails={setDevisInfo} />}
            </div>
        </div>
    </DevisDetailProvider>
    </>
}
