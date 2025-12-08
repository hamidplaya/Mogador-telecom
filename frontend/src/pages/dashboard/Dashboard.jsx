import { DashboardProvider } from "../../context/DashboardContext";
import PageHeader from "../../layoutes/admin/PageHeader";
import ComboChart from "./ComboChart";
import MonthlyStatsChart from "./MonthlyStatsChart";
import MonthlyStatsLineChart from "./MonthlyStatsLineChart";
import ProjectStatusChart from "./ProjectStatusChart";
import WidgetDashboard from "./WidgetDashboard";
import WidgetDevisStatistics from "./WidgetDevisStatistics";
import WidgetInvoiceStatistics from "./WidgetInvoiceStatistics";
import WidgetProjectlists from "./WidgetProjectlists";
import WidgetProjectStatistics from "./WidgetProjectStatistics";

//Dashboard.jsx
export default function Dashboard() {

    return (
        <DashboardProvider>
                    <PageHeader
                        title="Tableau de bord"
                        desc="Bienvenue sur votre tableau de bord"
                        bred="Tableau de bord"
                        page="Tableau de bord"
                    />
                    <WidgetDashboard />
                    <br />
                    <div className="row clearfix">
                            <WidgetProjectStatistics />
                            <WidgetDevisStatistics />
                            <WidgetInvoiceStatistics />
                    </div>
                    <div className="row clearfix">
                            <WidgetProjectlists />
                    </div>
                    <div className="row clearfix">
                            <ProjectStatusChart />
                            <MonthlyStatsChart />
                            <MonthlyStatsLineChart />

                    </div>
                    <ComboChart></ComboChart>
        </DashboardProvider>
    );
}
