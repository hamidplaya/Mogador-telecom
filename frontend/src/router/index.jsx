import { createBrowserRouter, Routes } from "react-router-dom";
import Layout from "../layoutes/admin/Layout";
import Dashboard from "../pages/Dashboard";
import Clients from "../pages/clients/Clients";
import Techniciens from "../pages/techniciens/Techniciens";
import Equipements from "../pages/equipements/Equipements";
import Services from "../pages/services/Services";
import Login from "../pages/Authentication/Login.JSX";
import AutLayout from "../layoutes/auth/AutLayout";
import TrashedClients from "../pages/clients/TrashedClients";
import TrashedTechniciens from "../pages/techniciens/TrashedTechniciens";
import TrashedServices from "../pages/services/TrashedServices";
import TrashedEquipements from "../pages/equipements/TrashedEquipements";
import Vehicles from "../pages/vehicles/Vehicles";
import TrashedVehicles from "../pages/vehicles/TrashedVehicles";
import Devis from "../pages/devis/Devis";
import DevisDetail from "../pages/devisdetail/DevisDetail";
import Projects from "../pages/projects/Projects";
import ProjectDashboard from "../pages/projectdashboard/ProjectDashboard";
import ClientDashboard from "../pages/clients/dashboard/ClientDashboard";
import TechnicienDashboard from "../pages/techniciens/dashboard/TechnicienDashboard";
import VehicleDashboard from "../pages/vehicles/dashboard/VehicleDashboard";
//import ProjectDevis from "../pages/projects/ProjectDevis";

export const Route_Dashboard = "/"
export const Route_Clients = "/Clients"
export const Route_Api_ClientStats = "/api/client/:clientId/stats"
export const Route_Api_Clients = "/api/clients"
export const Route_Techniciens = "/Techniciens"
export const Route_Api_Techniciens = "/api/technicians"
export const Route_Api_TechnicienStats = "/api/technician/:technicienId/stats"
export const Route_Api_TechnicienTasks = "/api/technician/:technicienId/tasks"
export const Route_Equipements = "/Equipements"
export const Route_Api_Equipments = "/api/equipments"
export const Route_Services = "/Services"
export const Route_Api_Services = "/api/services"
export const Route_Login = "/login"
export const Route_Vehicles = "/vehicles"
export const Route_Devis = "/devis"
export const Route_DevisDetails = "/devis/:devisId/devisdetails"
export const Route_Api_DevisDetails = "/api/devis/:devisId/devisdetails"
export const Route_Api_Devis = "/api/devis"
export const Route_Api_Vehicles = "/api/vehicles"
export const Route_Api_VehicleStats = "/api/vehicle/:vehicleId/stats"
export const Route_Api_VehicleTasks = "/api/vehicle/:vehicleId/tasks"
export const Route_trashed_clients = "/api/clients/trashed"
export const Route_trashed_techniciens = "/api/techniciens/trashed"
export const Route_trashed_Services = "/api/services/trashed"
export const Route_trashed_Equipements = "/api/equipments/trashed"
export const Route_trashed_Vehicles = "/api/vehicles/trashed"
export const Route_Projects = "/projects"
export const Route_Api_Projects = "/api/projects"
export const Route_Projectdashboard = "/project/:projectId/dashboard";
export const Route_Api_ProjectStats = "/api/project/:projectId/stats"
export const Route_Api_Projectdashboard = "/api/project/:projectId/dashboard"
export const Route_Api_projectExpense = "/api/projectExpense"
export const Route_Api_projectTask = "/api/projectTask"
export const Route_Clientdashboard = "/client/:clientId/dashboard";
export const Route_Techniciendashboard = "/technician/:technicienId/dashboard";
export const Route_Vehicledashboard = "/vehicle/:vehicleId/dashboard";

export const router = createBrowserRouter([
    {

      element:<Layout/>,
        children:[
            {
                path: Route_Dashboard,
                element: <Dashboard/>
            },
            {
                path: Route_Clients,
                element: <Clients/>
            },
            {
                path: Route_Techniciens,
                element: <Techniciens/>
            },
            {
                path: Route_Equipements,
                element: <Equipements/>
            },
            {
                path: Route_Services,
                element: <Services/>
            },
            {
                path: Route_trashed_clients,
                element: <TrashedClients/>
            },
            {
                path: Route_trashed_techniciens,
                element: <TrashedTechniciens/>
            },
            {
                path: Route_trashed_Services,
                element: <TrashedServices/>
            },
            {
                path: Route_trashed_Equipements,
                element: <TrashedEquipements/>
            },
            {
                path: Route_Vehicles,
                element: <Vehicles/>
            },
            {
                path: Route_trashed_Vehicles,
                element: <TrashedVehicles/>
            },
            {
                path: Route_Devis,
                element: <Devis/>
            },
            {
                path: Route_DevisDetails,
                element: <DevisDetail/>
            },
            {
                path: Route_Projectdashboard,
                element: <ProjectDashboard/>
            },
            {
                path: Route_Projects,
                element: <Projects/>
            },
            {
                path: Route_Clientdashboard,
                element: <ClientDashboard/>
            },
            {
                path: Route_Techniciendashboard,
                element: <TechnicienDashboard/>
            },
            {
                path: Route_Vehicledashboard,
                element: <VehicleDashboard/>
            },
            {
                  path: "*",
                  element: "<h1>page not found<h2>"
            },
        ]

    },
    {

        element:<AutLayout/>,
          children:[
              {
                  path: Route_Login,
                  element: <Login/>
              },

          ]

      },
  ]);
