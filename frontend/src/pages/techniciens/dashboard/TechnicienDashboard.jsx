// TechnicienDashboard.jsx
import { useState } from "react";
import PageHeader from "../../../layoutes/admin/PageHeader";
import WidgetTechnicien from "./WidgetTechnicien";
import { TechnicienDashboardProvider } from "../../../context/TechnicienDashboardContext";
import { ProjectDashboardProvider } from "../../../context/ProjectDashboarContext";
import TechnicienDashboardList from "./TechnicienDashboardList";

export default function TechnicienDashboard() {
    const [technicienData, setTechnicienData] = useState(null);

    return (
        <TechnicienDashboardProvider>
            <ProjectDashboardProvider>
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
                    {<WidgetTechnicien />}
                    <div className="row">
                            {<TechnicienDashboardList onTechnicienLoaded={setTechnicienData} />}
                    </div>
            </ProjectDashboardProvider>
        </TechnicienDashboardProvider>
    );
}
