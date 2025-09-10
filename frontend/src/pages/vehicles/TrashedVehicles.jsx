import { VehicleProvider } from "../../context/VehicleContext";
import PageHeader from "../../layoutes/admin/PageHeader";
import TrashedVehiclesList from "./TrashedVehiclesList";

export default function TrashedVehicles(){

    return <>
        <VehicleProvider>
            <PageHeader title="Vehicles supprimés" desc="Gestion des Vehicles supprimés" bred="Vehicles supprimés" page="Liste des Vehicles supprimés"/>
            <div className="row">
                <div className="col-md-12">
                    <TrashedVehiclesList/>
                </div>
            </div>
        </VehicleProvider>
    </>
}
