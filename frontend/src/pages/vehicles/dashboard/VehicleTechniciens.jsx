//VehicleTechniciens.jsx
import { Link } from "react-router-dom";
import { Route_Vehicledashboard } from "../../../router";

export default function VehicleTechniciens({ vehicle }){

    return <>
        {/*  Vehicle Techniciens Used */}
                            <div className="col-xl-6 col-md-6">
                                <div className="card table-card">
                                    <div className="card-header">
                                        <h3>Techniciens utilisés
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
                                                        <th>Date</th>
                                                        {/*<th>Project</th>*/}
                                                        <th>technicien nom</th>
                                                        <th>Level</th>
                                                        <th>Tel</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {Array.isArray(vehicle?.task_vehicles) && vehicle.task_vehicles.length > 0 ? (
                                                        vehicle.task_vehicles.map((tv) => (
                                                            <tr key={tv.id}>
                                                                <td>{tv.task?.technician?.id}</td>
                                                                <td>{tv.task?.task_date}</td>
                                                                {/*<td>{tv.task?.project?.name}</td>*/}
                                                                <td>
                                                                    <Link
                                                                        /*to={path_Techniciendashboard.replace(":technicienId", tv.task?.technician?.id)}*/
                                                                        className="btn btn-link text-primary"
                                                                    >
                                                                        {tv.task?.technician?.name}
                                                                    </Link>
                                                                </td>
                                                                <td>{tv.task?.technician?.type_level}</td>
                                                                <td>{tv.task?.technician?.phone}</td>
                                                                {/*<td>{tv.task?.technician?.address}</td>
                                                                <td>{tv.task?.technician?.address}</td>*/}
                                                            </tr>
                                                        ))
                                                    ) : (
                                                        <tr>
                                                            <td colSpan="8" className="text-center">Aucun technicien trouvé.</td>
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
