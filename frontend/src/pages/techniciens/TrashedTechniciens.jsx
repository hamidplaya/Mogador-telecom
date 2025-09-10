import { TechnicienProvider } from "../../context/TechnicienContext.";
import PageHeader from "../../layoutes/admin/PageHeader";
import TrashedTechniciensList from "./TrashedTechniciensList";

export default function TrashedTechniciens(){
    return <>
        <TechnicienProvider>
            <PageHeader title="Techniciens supprimés" desc="Gestion des Techniciens supprimés" bred="Techniciens supprimés" page="Liste des Techniciens supprimés"/>
            <div className="row">
                <div className="col-md-12">
                    <TrashedTechniciensList/>
                </div>
            </div>
        </TechnicienProvider>
    </>
}
