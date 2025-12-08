import { Link } from "react-router-dom";
import { Route_Vehicledashboard } from "../../../router";

//TechnicienVehicles.jsx
export default function TechnicienVehicles({ technician }){
    const path_Vehicledashboard = Route_Vehicledashboard;

    return <>
        {/* Technicien Vehicles Used */}
                            <div className="col-xl-12 col-md-12">
                                <div className="card table-card">
                                    <div className="card-header">
                                        <h3>Véhicules utilisés
                                            {" "}
                                            {technician ? (
                                                <span className="text-red">{technician.name}</span>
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
                                                        <th>Date</th>
                                                        <th>Project</th>
                                                        <th>vehicle name</th>
                                                        <th>license plate</th>
                                                        <th>description</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {technician?.tasks?.flatMap(task =>
                                                        task.task_vehicles.map(tv => (
                                                            <tr key={tv.id}>
                                                                <td>{tv.id}</td>
                                                                <td>{task.task_date}</td>
                                                                <td>{task.project?.name}</td>
                                                                <td>

                                                                    <Link to={path_Vehicledashboard.replace(":vehicleId", tv.vehicle?.id)} className="btn btn-link text-primary">
                                                                        {tv.vehicle?.name}
                                                                    </Link>
                                                                </td>
                                                                <td>{tv.vehicle?.license_plate}</td>
                                                                <td>{tv.vehicle?.description}</td>
                                                            </tr>
                                                        ))
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            </div>

    </>

}
