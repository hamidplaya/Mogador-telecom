import { ServiceProvider } from "../../context/ServiceContext";
import PageHeader from "../../layoutes/admin/PageHeader";
import ServiceList from "./ServiceList";

export default function Services(){

    return <>
     <h1>Services</h1>
     <ServiceProvider>
             <PageHeader title="Services" desc="Gestion des Services" bred="Services" page="Listes des Services"/>
             <div className="row">
                 <div className="col-md-12">
                     <ServiceList/>
                 </div>
             </div>
     </ServiceProvider>
    </>
}
