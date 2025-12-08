//VehicleDashboard.jsx
import { useState } from "react";
import PageHeader from "../../../layoutes/admin/PageHeader";
//import WidgetTechnicien from "./WidgetTechnicien";
import { ProjectDashboardProvider } from "../../../context/ProjectDashboarContext";
//import TechnicienDashboardList from "./TechnicienDashboardList";
import { VehicleDashboardProvider } from "../../../context/VehicleDashboardContext";
import WidgetVehicle from "./WidgetVehicle";
import VehicleDashboardList from "./VehicleDashboardList.JSX";

export default function VehicleDashboard() {
    const [vehicleData, setVehicleData] = useState(null);

    return (
        <VehicleDashboardProvider>
            <ProjectDashboardProvider>
                    <PageHeader
                        title="Vehicle Dashboard"
                        desc={
                            vehicleData
                                ? <span className="text-red">{vehicleData.name}</span>
                                : <span className="text-muted">Vehicle Dashboard</span>
                        }
                        bred="Vehicle Dashboard"
                        page="Vehicle Dashboard"
                    />
                    {<WidgetVehicle />}
                    <div className="row">
                            {<VehicleDashboardList onVehicleLoaded={setVehicleData} />}
                    </div>
            </ProjectDashboardProvider>
        </VehicleDashboardProvider>
    );
}

