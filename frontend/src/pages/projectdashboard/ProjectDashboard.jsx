//ProjectDashboard.jsx
import React, { useState } from "react";
import { ProjectDashboardProvider } from "../../context/ProjectDashboarContext";
import PageHeader from "../../layoutes/admin/PageHeader";
import ProjectTask from "./ProjectTask";
import ProjectExpense from "./ProjectExpense";
import TasksWidget from "../projects/tasks/TasksWidget";
import { TasksProvider } from "../../context/TasksContext";
import { ExpensesProvider } from "../../context/ExpensesContext";
import ExpensesWidget from "../projects/expenses/ExpensesWidget";

export default function ProjectDashboard() {
  const [activeTab, setActiveTab] = useState("ProjectExpense");
  const [taskStats, setTaskStats] = useState(null);
  const [expenseStats, setExpenseStats] = useState(null);
  const [projectInfo, setProjectInfo] = useState(null); // 👈 project info state
  return (
    <ProjectDashboardProvider>
      <PageHeader
            title="📊 Tableau de bord du projet"
            desc="Suivi des tâches et dépenses"
            bred="Dashboard"
            page="Projet"
      />
      {/* ✅ Section infos du projet */}
      {projectInfo && (
        <div className="card shadow-sm border-0 mb-4">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center flex-wrap">
              <div>
                <h5 className="mb-1 text-primary">
                  <i className="ik ik-briefcase"></i> {projectInfo.name}
                </h5>
                <p className="mb-0 text-muted">
                  Client :{" "}
                  <span className="fw-semibold text-dark">
                    {projectInfo.client?.name || "—"}
                  </span>
                </p>
                <p className="mb-0 text-muted">
                  Statut :{" "}
                  <span
                    className={`badge ${
                      projectInfo.status === "Completed"
                        ? "bg-success"
                        : projectInfo.status === "In Progress"
                        ? "bg-warning"
                        : "bg-secondary"
                    }`}
                  >
                    {projectInfo.status || "—"}
                  </span>
                </p>
              </div>
              <div className="text-end">
                <p className="mb-1">
                  <i className="ik ik-calendar"></i>{" "}
                  <strong>Début :</strong>{" "}
                  {new Date(projectInfo.start_date).toLocaleDateString()}
                </p>
                <p className="mb-1">
                  <i className="ik ik-calendar"></i>{" "}
                  <strong>Fin :</strong>{" "}
                  {projectInfo.end_date
                    ? new Date(projectInfo.end_date).toLocaleDateString()
                    : "—"}
                </p>
                <p className="mb-0">
                  <strong>Budget :</strong>{" "}
                  <span className="text-success fw-bold">
                    {parseFloat(projectInfo.budget || 0).toLocaleString()} DH
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
      {activeTab === "ProjectTask" && <TasksWidget stats={taskStats} />}
      {activeTab === "ProjectExpense" && <ExpensesWidget stats={expenseStats} />}

      <div className="row">
        <div className="col-md-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h4>
                Liste des {activeTab === "ProjectExpense" ? "Dépenses" : "Tâches"}
              </h4>
            </div>

            <div className="card-body">
              <ul className="nav nav-pills mb-3">
                <li className="nav-item">
                  <button
                    className={`nav-link ${activeTab === "ProjectExpense" ? "active" : ""}`}
                    onClick={() => setActiveTab("ProjectExpense")}
                  >
                    💰 Dépenses
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    className={`nav-link ${activeTab === "ProjectTask" ? "active" : ""}`}
                    onClick={() => setActiveTab("ProjectTask")}
                  >
                    🧰 Tâches
                  </button>
                </li>
              </ul>

              <div className="tab-content">
                {activeTab === "ProjectExpense" && (
                  <div className="tab-pane fade show active">
                    <ExpensesProvider>
                        <ProjectExpense
                            onStatsChange={setExpenseStats}
                            selectedProject={setProjectInfo}
                        />
                    </ExpensesProvider>
                  </div>
                )}

                {activeTab === "ProjectTask" && (
                  <div className="tab-pane fade show active">
                    <TasksProvider>
                        <ProjectTask
                            onStatsChange={setTaskStats}
                            selectedProject={setProjectInfo}
                        />
                    </TasksProvider>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProjectDashboardProvider>
  );
}
