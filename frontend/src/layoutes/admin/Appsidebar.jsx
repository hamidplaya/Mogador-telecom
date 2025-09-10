import { Link } from "react-router-dom";
import { Route_Clients, Route_Devis, Route_Equipements, Route_Projects, Route_Services, Route_Techniciens, Route_trashed_clients, Route_trashed_Equipements, Route_trashed_Services, Route_trashed_techniciens, Route_trashed_Vehicles, Route_Vehicles } from "../../router";
import NavItem from "./NavItem";
import SidebarHeader from "./SidebarHeader";

export default function Appsidebar(){

    return (
            <div className="app-sidebar colored">
                <SidebarHeader/>
                <div className="sidebar-content">
                    <div className="nav-container">
                    <nav id="main-menu-navigation" className="navigation-main">
                        <div className="nav-lavel">Navigation</div>
                        <div className="nav-item active">
                            <Link to="/"><i className="ik ik-bar-chart-2" /><span>Dashboard</span></Link>
                        </div>
                        <div className="nav-lavel">Écran d'accueil</div>
                            <NavItem
                                label="Nouveau"
                                icon="ik-plus-circle"
                                links={[
                                { to: Route_Clients, label: "Clients" },
                                { to: Route_Techniciens, label: "Techniciens" },
                                { to: Route_Equipements, label: "Equipements" },
                                { to: Route_Services, label: "Services" },
                                { to: Route_Vehicles, label: "Vehicles" },
                                ]}
                            />
                        <div className="nav-lavel">Project</div>
                            <NavItem
                                label="Documents"
                                icon="ik-database"
                                links={[
                                { to: Route_Devis, label: "Devis" },
                                { to: Route_Projects, label: "Projects" },
                                ]}
                            />
                        <div className="nav-lavel">Corbeille</div>
                            <NavItem
                                    label="Corbeille"
                                    icon="ik-trash"
                                    links={[
                                    { to: Route_trashed_clients, label: "Clients" },
                                    { to: Route_trashed_techniciens, label: "Techniciens" },
                                    { to: Route_trashed_Equipements, label: "Equipements" },
                                    { to: Route_trashed_Services, label: "Services" },
                                    { to: Route_trashed_Vehicles, label: "Vehicles" },
                                    ]}
                                />
                    </nav>
                    </div>
                </div>
            </div>

    )
}
