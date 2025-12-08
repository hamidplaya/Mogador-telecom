//ProjectDashboardList.jsx
import React, { useEffect, useState } from "react";
import ProjectTask from "./ProjectTask";
import ProjectExpense from "./ProjectExpense";
import TasksWidget from "../projects/tasks/TasksWidget";

export default function ProjectDashboardList() {
  const [activeTab, setActiveTab] = useState("ProjectExpense");
  const [search, setSearch] = useState("");
  const [pdfOrientation, setPdfOrientation] = useState("portrait");
  const [taskStats, setTaskStats] = useState(null);
  /*useEffect(() => {
      onSelect(activeTab)
  }, [activeTab]);*/

  /*   Tab Navigation Structure   */
  return <>

          {/* ✅ استخدم المتغير الصحيح
          {activeTab === "ProjectExpense" && (
            <ExpensesWidget />
          )}*/}

          {activeTab === "ProjectTask" && (
            <>
              <TasksWidget stats={taskStats} />
            </>
          )}
    <div className="row">
        <div className="col-md-12">
            <div className="card">
                <div className="card-header d-flex justify-content-between align-items-center">
                    <h4>Liste des { activeTab === "ProjectExpense"? "Dépenses":"Tâches"}</h4>
                    <div className="d-flex align-items-center gap-2">
                        {/*pagination.total > 0 && (*/}
                        <>
                            <select
                            className="form-select form-select-sm"
                            value={pdfOrientation}
                            onChange={(e) => setPdfOrientation(e.target.value)}
                            style={{ width: "130px" }}
                            >
                            <option value="portrait">📄 Portrait</option>
                            <option value="landscape">🖼️ Paysage</option>
                            </select>
                            <button
                                //onClick={handleDownloadPdf}
                                className="btn btn-outline-primary"
                            >
                                <i className="ik ik-printer"></i> Imprimer
                            </button>
                        </>
                        {/*)*/}
                        <input
                            type="text"
                            className="form-control"
                            style={{ width: "220px" }}
                            placeholder="🔍 Rechercher..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <button
                            className="btn btn-primary"
                            //onClick={() => setShowSelectProjectModal(true)}
                        >
                            <i className="ik ik-plus"></i> Ajouter { activeTab === "ProjectExpense"? "Dépense":"Tâche"}
                        </button>
                    </div>
                </div>

                <div className="card-body">
                    <ul className="nav nav-pills mb-3">
                        <li className="nav-item">
                            <button
                            className={`nav-link ${activeTab === "ProjectExpense" ? "active" : ""}`}
                            onClick={() => setActiveTab("ProjectExpense")}
                            >
                            Dépenses
                            </button>
                        </li>
                        <li className="nav-item">
                            <button
                            className={`nav-link ${activeTab === "ProjectTask" ? "active" : ""}`}
                            onClick={() => setActiveTab("ProjectTask")}
                            >
                            Tâches
                            </button>
                        </li>
                    </ul>

                    <div className="tab-content">
                        {activeTab === "ProjectExpense" && (
                            <div className="tab-pane fade show active">
                            <ProjectExpense />
                            </div>
                        )}
                        {activeTab === "ProjectTask" && (
                            <div className="tab-pane fade show active">
                                <ProjectTask onStatsChange={(stats) => setTaskStats(stats)} />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    </div>
  </>
}
