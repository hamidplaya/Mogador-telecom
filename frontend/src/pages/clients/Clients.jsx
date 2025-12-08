//Clients.jsx
import PageHeader from "../../layoutes/admin/PageHeader";
import ClientList from "./ClientList";
import { ClientProvider } from "../../context/ClientContext";

export default function Clients(){

    return <>
    <ClientProvider>
        <PageHeader title="Clients" desc="Gestion des clients" bred="Clients" page="Listes des clients"/>
        <div className="row">
            <div className="col-md-12">
                <ClientList/>
            </div>
        </div>
    </ClientProvider>
    </>
}
