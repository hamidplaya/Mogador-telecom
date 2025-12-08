//Transactions.jsx
import PageHeader from "../../layoutes/admin/PageHeader";
import { TransactionsProvider } from "../../context/TransactionContext";
import TransactionsList from "./TransactionsList";

export default function Transactions(){

    return <>
        <TransactionsProvider>
            <PageHeader title="Transactions" desc="Gestion des Transactions" bred="Transactions" page="Listes des Transactions"/>
            <div className="row">
                <div className="col-md-12">
                    <TransactionsList/>
                </div>
            </div>
        </TransactionsProvider>
    </>
}
