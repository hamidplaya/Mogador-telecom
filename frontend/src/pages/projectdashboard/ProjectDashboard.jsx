import { ProjectDashboardProvider } from "../../context/ProjectDashboarContext";
import PageHeader from "../../layoutes/admin/PageHeader";
import ProjectDashboardList from "./ProjectDashboardList";
import WidgetProject from "./WidgetProject";

export default function ProjectDashboard(){
    //ProjectDashboard
    return <>
        <ProjectDashboardProvider>
            <PageHeader title="Project Dashboard" desc="Project Dashboard" bred="Project Dashboard" page="Project Dashboard"/>
            <WidgetProject />
            <div className="row">
                <div className="col-md-12">
                    <ProjectDashboardList/>
                </div>
            </div>
        </ProjectDashboardProvider>
    </>
}
