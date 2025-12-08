//FuelVouchers.jsx

import { FuelVouchersProvider } from "../../context/FuelVouchersContext";
import PageHeader from "../../layoutes/admin/PageHeader";
import FuelVouchersList from "./FuelVouchersList";

export default function FuelVouchers(){

    return <>
    <FuelVouchersProvider>
        <PageHeader title="Bons de carburant" desc="Gestion des Bons de carburant" bred="Bons de carburant" page="Listes des Bons de carburant"/>
        <div className="row">
            <div className="col-md-12">
                {<FuelVouchersList/>}
            </div>
        </div>
    </FuelVouchersProvider>
    </>
}
