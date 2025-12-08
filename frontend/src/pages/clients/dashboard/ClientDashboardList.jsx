/*ClientDashboardList.jsx*/
import { useEffect, useState } from "react";
import DevisClient from "./DevisClient";
import DevisClientAdd from "./DevisClientAdd.jsx";
import ProjectsClient from "./ProjectsClient.jsx";
import ProjectClientAdd from "./ProjectClientAdd.jsx";
import { useProjects } from "../../../context/ProjectsContext.jsx";

const TABS = ["Projects", "Devis"];

export default function ClientDashboardList({ onClientLoaded }) {
    const { projects, loading } = useProjects();

    const [activeTab, setActiveTab] = useState(TABS[0]);
    const [editMode, setEditMode] = useState(false);
    const [devisToEdit, setDevisToEdit] = useState(null);
    const [projectToEdit, setProjectToEdit] = useState(null);

    useEffect(() => {
        if (!loading && projects.length && projects[0].client) {
            onClientLoaded(projects[0].client);
        }
    }, [loading, projects, onClientLoaded]);

    const handleTabClick = (tab) => (e) => {
        e.preventDefault();
        setActiveTab(tab);
        setEditMode(false);
        setDevisToEdit(null);
        setProjectToEdit(null);
    };

    const renderAddForm = () => {
        if (activeTab === "Projects") {
            return (
                <ProjectClientAdd
                    editMode={editMode}
                    projectToEdit={projectToEdit}
                    onCancelEdit={() => {
                        setEditMode(false);
                        setProjectToEdit(null);
                    }}
                />
            );
        } else if (activeTab === "Devis") {
            return (
                <DevisClientAdd
                    editMode={editMode}
                    devisToEdit={devisToEdit}
                    onCancelEdit={() => {
                        setEditMode(false);
                        setDevisToEdit(null);
                    }}
                />
            );
        }
    };

    const renderTabContent = () => {
        if (activeTab === "Projects") {
            return (
                <ProjectsClient onEditProject={(p) => { setEditMode(true); setProjectToEdit(p); }} />
            );
        } else if (activeTab === "Devis") {
            return (
                <DevisClient onEditDevis={(d) => { setEditMode(true); setDevisToEdit(d); }} />
            );
        }
    };

    const clientName = projects[0]?.client?.name || "Dashboard";

    return (
        <>
            {renderAddForm()}

            <div className="card">
                <div className="card-header d-block">
                    <h3>Client <span className="text-red">{clientName}</span></h3>
                </div>

                <div className="card-body p-0 table-border-style">
                    <ul className="nav nav-pills custom-pills mb-3" role="tablist">
                        {TABS.map((tab) => (
                            <li className="nav-item" key={tab}>
                                <a
                                    className={`nav-link ${activeTab === tab ? "active" : ""}`}
                                    href="#"
                                    onClick={handleTabClick(tab)}
                                >
                                    {tab}
                                </a>
                            </li>
                        ))}
                    </ul>

                    <div className="tab-content">
                        <div className="tab-pane fade active show">
                            <div className="card-body">{renderTabContent()}</div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
