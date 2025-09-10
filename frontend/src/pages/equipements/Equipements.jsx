import { EquipementProvider } from "../../context/EquipementContext";
import PageHeader from "../../layoutes/admin/PageHeader";
import EquipementList from "./EquipementList";

export default function Equipements(){

    return <>
     <h1>Equipements</h1>
        <EquipementProvider>
            <PageHeader title="Equipements" desc="Gestion des Equipements" bred="Equipements" page="Listes des Equipements"/>
            <div className="row">
                <div className="col-md-12">
                    <EquipementList/>
                </div>
            </div>
        </EquipementProvider>
    </>
}
