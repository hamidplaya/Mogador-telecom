//UsersAdmin.jsx
import { UsersAdminProvider } from "../../context/UsersAdminContext";
import PageHeader from "../../layoutes/admin/PageHeader";
import UsersAdminList from "./UsersAdminList";

export default function UsersAdmin(){

    return <>
        <UsersAdminProvider>
            <PageHeader title="Gestion des utilisateurs " desc="Gestion des utilisateurs" bred="utilisateurs" page="Listes des utilisateurs"/>
            <div className="row">
                <div className="col-md-12">
                    <UsersAdminList/>
                </div>
            </div>
        </UsersAdminProvider>
    </>
}
