import { Link } from "react-router-dom";
import { Route_Advances, Route_BankAccounts, Route_BankTransactions, Route_Clients, Route_DeliveryNotes, Route_Devis, Route_Equipements, Route_Expenses, Route_FuelVouchers, Route_Invoices, Route_Payments, Route_Projects, Route_PurchaseOrder, Route_Services, Route_Tasks, Route_Techniciens, Route_UsersAdmin, Route_Vehicles } from "../../router";
import NavItem from "./NavItem";
import SidebarHeader from "./SidebarHeader";
import { useAuth } from "../../context/AuthContext";

export default function Appsidebar({ isOpen, setIsOpen }){
    const { user } = useAuth(); // 🔑 الحصول على المستخدم
    return <>
            <div className={`app-sidebar colored ${isOpen ? "hide-sidebar" : ""}`}>
                <SidebarHeader isOpen={isOpen} setIsOpen={setIsOpen} />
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
                                    { to: Route_BankAccounts, label: "Comptes bancaires" },
                                    ]}
                                />
                            <div className="nav-lavel">Project</div>
                                <NavItem
                                    label="Documents"
                                    icon="bi bi-files"
                                    links={[
                                        { to: Route_Projects, label: "Projects" },
                                        { to: Route_PurchaseOrder, label: "Bons de commande" },
                                        { to: Route_Devis, label: "Devis" },
                                        { to: Route_DeliveryNotes, label: "Bons de livraison" },
                                        { to: Route_Invoices, label: "Factures" },
                                    ]}
                                />
                                <NavItem
                                    label="Gestion des Projects"
                                    icon="bi bi-building"
                                    links={[
                                    { to: Route_Expenses, label: "Dépenses" },
                                    { to: Route_Tasks, label: "Tâches" },
                                    { to: Route_Advances, label: "Les Avances" },
                                    { to: Route_FuelVouchers, label: "Bons de carburant" },
                                    ]}
                                />
                                <NavItem
                                    label="Gestion des Paiements"
                                    icon="bi bi-credit-card"
                                    links={[
                                        { to: Route_Payments, label: "Factures" },
                                        { to: Route_BankTransactions, label: "les opérations bancaires" },
                                    ]}
                                />
                            {/* 🔥 فقط المسؤول يظهر له هذا الجزء */}
                            {user?.role === "admin" && (
                                <>
                                    <div className="nav-lavel">Gestion des utilisateurs</div>
                                    <NavItem
                                        label="Les utilisateurs"
                                        icon="bi bi-people-fill"
                                        links={[
                                            { to: Route_UsersAdmin, label: "Listes" },
                                        ]}
                                    />
                                </>
                            )}

                        </nav>
                    </div>
                </div>
            </div>
         {/* 🔥 Overlay خلفية سوداء تغلق القائمة عند الضغط */}
        {isOpen && (
            <div className="sidebar-overlay" onClick={() => setIsOpen(false)} />
        )}
    </>
}
