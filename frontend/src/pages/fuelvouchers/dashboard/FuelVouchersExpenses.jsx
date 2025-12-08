//FuelVouchersExpenses.jsx
import { useState } from "react";
import PageHeader from "../../../layoutes/admin/PageHeader";
import { FuelVouchersExpensesProvider } from "../../../context/FuelVouchersExpensesContext";
import FuelVouchersExpensesList from "./FuelVouchersExpensesList";

export default function FuelVouchersExpenses(){
    const [fuelVouchersExpensesInfo, setFuelVouchersExpensesInfo] = useState(null);
    return <>
    <FuelVouchersExpensesProvider>
        <PageHeader title="Détail de Bons de carburant" desc="Gestion de Bons de carburant" bred="Détail de Bons de carburant" page="Listes des Bons de carburant"/>

        {/*<FuelVouchersExpensesInfo fuelVouchersExpensesInfo={fuelVouchersExpensesInfo} />*/}

        <div className="row">
            <div className="col-md-12">
                {<FuelVouchersExpensesList selectedFuelVouchersExpenses={setFuelVouchersExpensesInfo} />}
            </div>
        </div>
    </FuelVouchersExpensesProvider>
    </>
}
