//BankAccounts.jsx
import { BankAccountsProvider } from "../../context/BankAccountContext";
import PageHeader from "../../layoutes/admin/PageHeader";
import BankAccountsList from "./BankAccountsList";

export default function BankAccounts(){

    return <>
    <BankAccountsProvider>
        <PageHeader title="Comptes bancaires" desc="Gestion des Comptes bancaires" bred="Comptes bancaires" page="Listes des Comptes bancaires"/>
        <div className="row">
            <div className="col-md-12">
                <BankAccountsList/>
            </div>
        </div>
    </BankAccountsProvider>
    </>
}
