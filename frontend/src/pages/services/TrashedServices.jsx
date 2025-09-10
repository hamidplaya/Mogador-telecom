import { ServiceProvider } from "../../context/ServiceContext";
import PageHeader from "../../layoutes/admin/PageHeader";
import TrashedServicesList from "./TrashedServicesList";


export default function TrashedServices(){

    return <>
        <ServiceProvider>
            <PageHeader title="Services supprimés" desc="Gestion des Services supprimés" bred="Services supprimés" page="Liste des Services supprimés"/>
            <div className="row">
                <div className="col-md-12">
                    <TrashedServicesList/>
                </div>
            </div>
        </ServiceProvider>
    </>
}
