//Tasks.jsx
import { ExpensesProvider } from "../../../context/ExpensesContext";
import { TasksProvider } from "../../../context/TasksContext";
import PageHeader from "../../../layoutes/admin/PageHeader";
import TasksList from "./TasksList";

export default function Tasks(){


    return (

        <>
            <TasksProvider>
                <ExpensesProvider>
                    <PageHeader title="Tâches" desc="Gestion des tâches" bred="tâches" page="Listes des tâches"/>
                    <div className="row">
                        <div className="col-md-12">
                            {<TasksList/>}
                        </div>
                    </div>
                </ExpensesProvider>
            </TasksProvider>
        </>
    )
}
