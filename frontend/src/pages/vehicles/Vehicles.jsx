import { VehicleProvider } from "../../context/VehicleContext";
import PageHeader from "../../layoutes/admin/PageHeader";
import VehicleList from "./VehicleList";

export default function Vehicles(){

    return(
            <VehicleProvider>
                <PageHeader title="Vehicles" desc="Gestion des Vehicles" bred="Vehicles" page="Listes des Vehicles"/>
                <div className="row">
                    <div className="col-md-12">
                        {<VehicleList/>}
                    </div>
                </div>
            </VehicleProvider>

    )
}
