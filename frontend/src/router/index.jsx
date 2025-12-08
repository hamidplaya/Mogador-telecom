import { createBrowserRouter, Routes } from "react-router-dom";
import Layout from "../layoutes/admin/Layout";
import Clients from "../pages/clients/Clients";
import Techniciens from "../pages/techniciens/Techniciens";
import Equipements from "../pages/equipements/Equipements";
import Services from "../pages/services/Services";
import Login from "../pages/Authentication/Login.JSX";
import AutLayout from "../layoutes/auth/AutLayout";

import Vehicles from "../pages/vehicles/Vehicles";

import Devis from "../pages/devis/Devis";
import DevisDetail from "../pages/devisdetail/DevisDetail";
import Projects from "../pages/projects/Projects";
import ProjectDashboard from "../pages/projectdashboard/ProjectDashboard";
import ClientDashboard from "../pages/clients/dashboard/ClientDashboard";
import TechnicienDashboard from "../pages/techniciens/dashboard/TechnicienDashboard";
import VehicleDashboard from "../pages/vehicles/dashboard/VehicleDashboard";
import Invoices from "../pages/invoices/Invoices";
import InvoiceDashboard from "../pages/invoices/dashboard/InvoiceDashboard";
import Dashboard from "../pages/dashboard/Dashboard";
import Payments from "../pages/payment/Payments";
import Expenses from "../pages/projects/expenses/Expenses";
import Tasks from "../pages/projects/tasks/Tasks";
import Advances from "../pages/advances/Advances";
import AdvanceExpenses from "../pages/advances/dashboard/AdvanceExpenses";
import FuelVouchers from "../pages/fuelvouchers/FuelVouchers";
import BankAccounts from "../pages/bankaccount/BankAccounts";
import Transactions from "../pages/transactions/Transactions";
import FuelVouchersExpenses from "../pages/fuelvouchers/dashboard/FuelVouchersExpenses";
import UsersAdmin from "../pages/users/UsersAdmin";
import DeliveryNotes from "../pages/deliverynotes/DeliveryNotes";
import PurchaseOrders from "../pages/purchaseorders/PurchaseOrders";
import PurchaseOrderItem from "../pages/purchaseorderitem/PurchaseOrderItem";
import DeliveryNotesItems from "../pages/deliverynotesitems/DeliveryNotesItems";


export const Route_Dashboard = "/"
export const Route_Api_Dashboard = "/api/dashboard"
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

export const Route_Projects = "/projects"
export const Route_Api_Projects = "/api/projects"
export const Route_Projectdashboard = "/project/:projectId/dashboard";
export const Route_Api_ProjectStats = "/api/project/:projectId/stats"
export const Route_Api_Projectdashboard = "/api/project/:projectId/dashboard"
export const Route_Api_projectExpense = "/api/projectExpense"
export const Route_Api_projectTask = "/api/projectTask"
export const Route_Api_projectTaskVehicle = "/api/projectTaskVehicles"
export const Route_Clientdashboard = "/client/:clientId/dashboard";
export const Route_Techniciendashboard = "/technician/:technicienId/dashboard";
export const Route_Vehicledashboard = "/vehicle/:vehicleId/dashboard";
export const Route_Invoices = "/invoices"
export const Route_Api_invoices = "/api/invoices"
export const Route_Invoicedashboard = "/invoices/:invoiceId/dashboard";
export const Route_Api_Payments = "/api/payments"
export const Route_Payments = "/payments"
export const Route_Expenses = "/expenses"
export const Route_Tasks = "/tasks"
export const Route_Advances = "/advances"
export const Route_Api_Advances = "/api/advances"
export const Route_Api_AdvanceExpenses = "/api/advance/:advanceId/advanceexpenses"
export const Route_AdvanceExpenses = "/advanceexpenses/:advanceId/advanceexpenses";
export const Route_FuelVouchers = "/fuelvouchers"
export const Route_Api_FuelVouchers = "/api/fuelvouchers"
export const Route_BankAccounts = "/bankaccounts"
export const Route_Api_BankAccounts = "/api/bankaccounts"
export const Route_BankTransactions = "/banktransactions"
export const Route_Api_BankTransactions = "/api/banktransactions"
export const Route_FuelVoucherProjectExpense = "/fuelvoucher/:fuelvoucherId/projectexpense"
export const Route_Api_FuelVoucherProjectExpense = "/api/fuelvoucher/:fuelvoucherId/projectexpense"
export const Route_UsersAdmin = "/users"
export const Route_Api_UsersAdmin = "/api/admin/users"
export const Route_Api_UserProfilePhoto  = "/api/users/:userId/profile-photo"
export const Route_DeliveryNotes = "/deliverynotes"
export const Route_Api_DeliveryNotes = "/api/deliverynotes"
export const Route_PurchaseOrder = "/purchaseorders"
export const Route_Api_PurchaseOrder = "/api/purchaseorders"
export const Route_PurchaseOrderItems = "/purchaseorderitems/:PurchaseOrderId"
export const Route_Api_PurchaseOrderItems = "/api/purchaseorderitems/:PurchaseOrderId"
export const Route_DeliveryNoteItems = "/deliverynoteitems/:DeliveryNoteId"
export const Route_Api_DeliveryNoteItems = "/api/deliverynoteitems/:DeliveryNoteId"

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
                path: Route_Vehicles,
                element: <Vehicles/>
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
                path: Route_Invoices,
                element: <Invoices/>
            },
            {
                path: Route_Invoicedashboard,
                element: <InvoiceDashboard/>
            },
            {
                path: Route_Payments,
                element: <Payments/>
            },
            {
                path: Route_Expenses,
                element: <Expenses/>
            },
            {
                path: Route_Tasks,
                element: <Tasks/>
            },
            {
                path: Route_Advances,
                element: <Advances/>
            },
            {
                path: Route_AdvanceExpenses,
                element: <AdvanceExpenses/>
            },
            {
                path: Route_FuelVouchers,
                element: <FuelVouchers/>
            },
            {
                path: Route_BankAccounts,
                element: <BankAccounts/>
            },
            {
                path: Route_BankTransactions,
                element: <Transactions/>
            },
            {
                path: Route_FuelVoucherProjectExpense,
                element: <FuelVouchersExpenses/>
            },
            {
                path: Route_UsersAdmin,
                element: <UsersAdmin/>
            },
            {
                path: Route_DeliveryNotes,
                element: <DeliveryNotes/>
            },
            {
                path: Route_PurchaseOrder,
                element: <PurchaseOrders/>
            },
            {
                path: Route_PurchaseOrderItems,
                element: <PurchaseOrderItem/>
            },
            {
                path: Route_DeliveryNoteItems,
                element: <DeliveryNotesItems/>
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
