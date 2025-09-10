import { ClientProvider } from "../../context/ClientContext";
import PageHeader from "../../layoutes/admin/PageHeader";
import TrashedClientsList from "./TrashedClientsList";

export default function TrashedClients(){

    return <>
        <ClientProvider>
            <PageHeader title="Clients supprimés" desc="Gestion des clients supprimés" bred="Clients supprimés" page="Liste des clients supprimés"/>
            <div className="row">
                <div className="col-md-12">
                    <TrashedClientsList/>
                </div>
            </div>
        </ClientProvider>
    </>
}
