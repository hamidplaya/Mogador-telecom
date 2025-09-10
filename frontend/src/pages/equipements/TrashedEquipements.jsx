import { EquipementProvider } from "../../context/EquipementContext";
import PageHeader from "../../layoutes/admin/PageHeader";
import TrashedEquipementsList from "./TrashedEquipementsList";

export default function TrashedEquipements(){

    return <>
        <EquipementProvider>
            <PageHeader title="Equipements supprimés" desc="Gestion des Equipements supprimés" bred="Equipements supprimés" page="Liste des Equipements supprimés"/>
            <div className="row">
                <div className="col-md-12">
                    {<TrashedEquipementsList/>}
                </div>
            </div>
        </EquipementProvider>
    </>
}
