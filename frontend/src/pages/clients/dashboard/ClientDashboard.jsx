// ClientDashboard.jsx
import { useState } from "react";
import { ClientDashboardProvider } from "../../../context/ClientDashboarContext";
import { DevisProvider } from "../../../context/DevisContext";
import { ProjectsProvider } from "../../../context/ProjectsContext";
import PageHeader from "../../../layoutes/admin/PageHeader";
import ClientDashboardList from "./ClientDashboardList";
import WidgetClient from "./WidgetClient";

export default function ClientDashboard() {
    const [clientData, setClientData] = useState(null);

    return (
        <ClientDashboardProvider>
            <ProjectsProvider>
                <DevisProvider>
                    <PageHeader
                        title="Client Dashboard"
                        desc={
                            clientData
                                ? <span className="text-red">{clientData.name}</span>
                                : <span className="text-muted">Client Dashboard</span>
                        }
                        bred="Client Dashboard"
                        page="Client Dashboard"
                    />
                    <WidgetClient />
                    <div className="row">
                        <div className="col-md-12">
                            <ClientDashboardList onClientLoaded={setClientData} />
                        </div>
                    </div>
                </DevisProvider>
            </ProjectsProvider>
        </ClientDashboardProvider>
    );
}
