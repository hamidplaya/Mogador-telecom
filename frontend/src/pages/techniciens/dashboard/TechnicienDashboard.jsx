// TechnicienDashboard.jsx
import { useState } from "react";
import PageHeader from "../../../layoutes/admin/PageHeader";
import { TechnicienDashboardProvider } from "../../../context/TechnicienDashboardContext";
import { ProjectDashboardProvider } from "../../../context/ProjectDashboarContext";
import TechnicienDashboardList from "./TechnicienDashboardList";
import { TechnicienInfo } from "./TechnicienInfo";
import { TasksProvider } from "../../../context/TasksContext";

export default function TechnicienDashboard() {
    const [technicienData, setTechnicienData] = useState(null);

    return (
        <TechnicienDashboardProvider>
            <ProjectDashboardProvider>
                <TasksProvider>
                    <PageHeader
                        title="Technicien Dashboard"
                        desc={
                            technicienData
                                ? <span className="text-red">{technicienData.name}</span>
                                : <span className="text-muted">Technicien Dashboard</span>
                        }
                        bred="Technicien Dashboard"
                        page="Technicien Dashboard"
                    />
                    <TechnicienInfo TechnicienInfo={technicienData} />
                    <div className="row">
                            {<TechnicienDashboardList onTechnicienLoaded={setTechnicienData} />}
                    </div>
                </TasksProvider>
            </ProjectDashboardProvider>
        </TechnicienDashboardProvider>
    );
}
