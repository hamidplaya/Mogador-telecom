//VehicleProjects.jsx
import { Link } from "react-router-dom";
import { Route_Vehicledashboard } from "../../../router";

export default function VehicleProjects({ vehicle }){
    // نستخرج المشاريع بدون تكرار
    const projects = Array.isArray(vehicle?.task_vehicles)
        ? vehicle.task_vehicles
            .map((tv) => tv.task?.project) // ناخذ المشروع من كل مهمة
            .filter((p) => p)              // نلغي null
            .reduce((unique, p) => {
                if (!unique.some((u) => u.id === p.id)) {
                    unique.push(p);
                }
                return unique;
            }, [])
        : [];

    return <>
        {/*  Vehicle Projects Used */}
                            <div className="col-xl-6 col-md-6">
                                <div className="card table-card">
                                    <div className="card-header">
                                        <h3>Projects utilisés
                                            {" "}
                                            {vehicle ? (
                                                <span className="text-red">{vehicle.name}</span>
                                            ) : (
                                                "Dashboard"
                                            )}
                                        </h3>
                                        <div className="card-header-right">
                                            <ul className="list-unstyled card-option">
                                                <li><i className="ik ik-chevron-left action-toggle"></i></li>
                                                <li><i className="ik ik-minus minimize-card"></i></li>
                                                <li><i className="ik ik-x close-card"></i></li>
                                            </ul>
                                        </div>
                                    </div>
                                    <div className="card-block">
                                        <div className="table-responsive">
                                            <table className="table table-hover mb-0">
                                                <thead>
                                                    <tr>
                                                        <th>Id</th>
                                                        <th>Project</th>
                                                        <th>Description</th>
                                                        <th>Status</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {projects.length > 0 ? (
                                                        projects.map((p) => (
                                                            <tr key={p.id}>
                                                                <td>{p.id}</td>
                                                                <td>
                                                                    {p.name}
                                                                </td>
                                                                <td>{p.description}</td>
                                                                <td>{p.status}</td>
                                                            </tr>
                                                        ))
                                                    ) : (
                                                        <tr>
                                                            <td colSpan="4" className="text-center">
                                                                Aucun projet trouvé.
                                                            </td>
                                                        </tr>
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            </div>

    </>

}
