import ProjectTask from "./ProjectTask";
import ProjectExpense from "./ProjectExpense";
import { useState } from "react";
import ProjectTaskAdd from "./ProjectTaskAdd";
import ProjectExpenseAdd from "./ProjectExpenseAdd";

export default function ProjectDashboardList(){

    const [activeTab, setActiveTab] = useState("ProjectExpense");
    const [editMode, setEditMode] = useState(false);
    const [taskToEdit, setTaskToEdit] = useState(null);
    const [expenseToEdit, setExpenseToEdit] = useState(null);

    const handleTabClick = (tabName) => (e) => {
        e.preventDefault();
        setActiveTab(tabName);
    };

    return(
        <>
            {/* 👇 عرض الإضافة حسب التاب */}
            {activeTab === "ProjectExpense" && (
                <ProjectExpenseAdd
                    editMode={editMode}
                    expenseToEdit={expenseToEdit}
                    onCancelEdit={() => {
                        setEditMode(false);
                        setExpenseToEdit(null);
                    }}
                />
            )}
            {activeTab === "ProjectTask" && (
                <ProjectTaskAdd
                    editMode={editMode}
                    taskToEdit={taskToEdit}
                    onCancelEdit={() => {
                        setEditMode(false);
                        setTaskToEdit(null);
                    }}
                />
            )}
            <div className="card">
                <div className="card-header d-block">
                    <div className="col-sm-12"><h3>Dépenses / Tâches </h3></div>
                    <div className="col-sm-3 float-right">
                        <input className="form-control" placeholder="search..." />
                    </div>
                    <div className="col-md-6 float-left"><br />
                        <div className="form-group row">
                        <label className="col-md-2 col-form-label">Show</label>
                        <div className="col-md-2">
                            <select className="form-control">
                            <option value={10}>10</option>
                            <option value={25}>25</option>
                            <option value={50}>50</option>
                            <option value={100}>100</option>
                            </select>
                        </div>
                        </div>
                    </div>
                </div>

                <div className="card-body p-0 table-border-style">
                    <ul className="nav nav-pills custom-pills" role="tablist">
                        <li className="nav-item">
                        <a
                            className={`nav-link ${activeTab === "ProjectExpense" ? "active" : ""}`}
                            href="#"
                            onClick={handleTabClick("ProjectExpense")}
                        >
                            Dépenses
                        </a>
                        </li>
                        <li className="nav-item">
                        <a
                            className={`nav-link ${activeTab === "ProjectTask" ? "active" : ""}`}
                            href="#"
                            onClick={handleTabClick("ProjectTask")}
                        >
                            Tâches
                        </a>
                        </li>
                    </ul>

                    <div className="tab-content">
                        {activeTab === "ProjectExpense" && (
                        <div className="tab-pane fade active show">
                            <div className="card-body">
                                <ProjectExpense
                                    onEditExpense={(expense) => {
                                        setEditMode(true);
                                        setExpenseToEdit(expense);
                                    }}
                                />
                            </div>
                        </div>
                        )}
                        {activeTab === "ProjectTask" && (
                        <div className="tab-pane fade active show">
                            <div className="card-body">
                                <ProjectTask
                                    onEditTask={(task) => {
                                        setEditMode(true);
                                        setTaskToEdit(task);
                                    }}
                                />
                            </div>
                        </div>
                        )}
                    </div>
                </div>
        </div>

        </>
    )
}
