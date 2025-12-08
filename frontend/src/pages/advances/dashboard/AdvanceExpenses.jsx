//AdvanceExpenses.jsx
import { useState } from "react";
import { AdvanceExpensesProvider } from "../../../context/AdvanceExpensesContext";
import { AdvanceExpensesInfo } from "./AdvanceExpensesInfo";
import AdvanceExpensesList from "./AdvanceExpensesList";
import PageHeader from "../../../layoutes/admin/PageHeader";

export default function AdvanceExpenses(){
    const [advanceExpensesInfo, setAdvanceExpensesInfo] = useState(null);
    return <>
    <AdvanceExpensesProvider>
        <PageHeader title="Détail de l'avance" desc="Gestion de l'avance" bred="Détail de l'avance" page="Listes des depenses"/>

        <AdvanceExpensesInfo advanceExpensesInfo={advanceExpensesInfo} />

        <div className="row">
            <div className="col-md-12">
                {<AdvanceExpensesList selectedAdvance={setAdvanceExpensesInfo} />}
            </div>
        </div>
    </AdvanceExpensesProvider>
    </>
}
