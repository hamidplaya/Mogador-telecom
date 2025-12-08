//Expenses.jsx
import { ExpensesProvider } from "../../../context/ExpensesContext";
import PageHeader from "../../../layoutes/admin/PageHeader";
import ExpensesList from "./ExpensesList";

export default function Expenses(){


    return (

        <>
            <ExpensesProvider>
                <PageHeader title="Depenses" desc="Gestion des Depenses" bred="Depenses" page="Listes des Depenses"/>
                <div className="row">
                    <div className="col-md-12">
                        {<ExpensesList/>}
                    </div>
                </div>
            </ExpensesProvider>
        </>
    )
}
