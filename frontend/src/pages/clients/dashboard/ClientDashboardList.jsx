/*ClientDashboardList.jsx*/
import { useEffect, useState } from "react";
import DevisClient from "./DevisClient";
import DevisClientAdd from "./DevisClientAdd.jsx";
import ProjectsClient from "./ProjectsClient.jsx";
import ProjectClientAdd from "./ProjectClientAdd.jsx";
import { useProjects } from "../../../context/ProjectsContext.jsx";

export default function ClientDashboardList({ onClientLoaded }){

    const { projects, loading } = useProjects(); // 👈 جلب البيانات من context

    const [activeTab, setActiveTab] = useState("Projects");
    const [editMode, setEditMode] = useState(false);
    const [devisToEdit, setDevisToEdit] = useState(null);
    const [projectToEdit, setProjectToEdit] = useState(null);


    const handleTabClick = (tabName) => (e) => {
        e.preventDefault();
        setActiveTab(tabName);
    };

    useEffect(() => {
        if (!loading && projects.length > 0 && projects[0].client) {
            onClientLoaded(projects[0].client); // نرسل بيانات الـ client للأب
        }
    }, [loading, projects, onClientLoaded]);
    return(
        <>
            {/* 👇 عرض الإضافة حسب التاب */}
            {activeTab === "Projects" && (
                <ProjectClientAdd
                    editMode={editMode}
                    projectToEdit={projectToEdit}
                    onCancelEdit={() => {
                        setEditMode(false);
                        setProjectToEdit(null);
                    }}
                />
            )}
            {activeTab === "Devis" && (
                <DevisClientAdd
                    editMode={editMode}
                    devisToEdit={devisToEdit}
                    onCancelEdit={() => {
                        setEditMode(false);
                        setDevisToEdit(null);
                    }}
                />
            )}
            <div className="card">
                <div className="card-header d-block">
                    <div className="col-sm-12">
                        <h3>Client
                            {" "}
                            {projects[0]?.client ? (
                                <span className="text-red">{projects[0].client.name}</span>
                            ) : (
                                "Dashboard"
                            )}
                        </h3>
                    </div>
                </div>

                <div className="card-body p-0 table-border-style">
                    <ul className="nav nav-pills custom-pills" role="tablist">
                        <li className="nav-item">
                        <a
                            className={`nav-link ${activeTab === "Projects" ? "active" : ""}`}
                            href="#"
                            onClick={handleTabClick("Projects")}
                        >
                            Projects
                        </a>
                        </li>
                        <li className="nav-item">
                        <a
                            className={`nav-link ${activeTab === "Devis" ? "active" : ""}`}
                            href="#"
                            onClick={handleTabClick("Devis")}
                        >
                            Devis
                        </a>
                        </li>
                    </ul>

                    <div className="tab-content">
                        {activeTab === "Projects" && (
                        <div className="tab-pane fade active show">
                            <div className="card-body">
                                {/**/<ProjectsClient
                                    onEditProject={(project) => {
                                        setEditMode(true);
                                        setProjectToEdit(project);
                                    }}

                                />}
                            </div>
                        </div>
                        )}
                        {activeTab === "Devis" && (
                        <div className="tab-pane fade active show">
                            <div className="card-body">
                                {<DevisClient
                                    onEditDevis={(devis) => {
                                        setEditMode(true);
                                        setDevisToEdit(devis);
                                    }}
                                />}
                            </div>
                        </div>
                        )}
                    </div>
                </div>
        </div>

        </>
    )
}
