import { ProjectDashboardProvider } from "../../context/ProjectDashboarContext";
import { TechnicienProvider } from "../../context/TechnicienContext.";
import PageHeader from "../../layoutes/admin/PageHeader";
import TechnicienList from "./TechnicienList";

export default function Techniciens(){

    return <>
     <TechnicienProvider>
        <ProjectDashboardProvider>
            <PageHeader title="Techniciens" desc="Gestion des techniciens" bred="Techniciens" page="Listes des techniciens"/>
            <div className="row">
                <div className="col-md-12">
                    <TechnicienList/>
                </div>
            </div>
        </ProjectDashboardProvider>
    </TechnicienProvider>
    </>
}
