//Advances.jsx

import { AdvancesProvider } from "../../context/AdvancesContext";
import PageHeader from "../../layoutes/admin/PageHeader";
import AdvancesList from "./AdvancesList";

export default function Advances(){

    return <>
    <AdvancesProvider>
        <PageHeader title="Avances" desc="Gestion des Avances" bred="Avances" page="Listes des Avances"/>
        <div className="row">
            <div className="col-md-12">
                {<AdvancesList/>}
            </div>
        </div>
    </AdvancesProvider>
    </>
}
