//ProjectsList.jsx
import { useCallback, useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useProjects } from "../../context/ProjectsContext";
import DevisForm from "./DevisForm";
import AlertMessage from "../alerts/AlertMessage";
import {
  Route_Clientdashboard,
  Route_Devis,
  Route_DevisDetails,
  Route_Projectdashboard
} from "../../router";
import { exportInvoicesPdf } from "../../print/exportInvoicePdf";
import ProjectsWidgets from "./ProjectsWidgets";
import { Tooltip } from "react-tooltip";
import SelectedClientModal from "./SelectedClientModal";
import ProjectAddModal from "./ProjectAddModal";

export default function ProjectsList() {
  const { projects, deleteProjects, fetchProjects, pagination, loading, updateProjectStatus } = useProjects();

  const [perPage, setPerPage] = useState(10);
  const [mode, setMode] = useState('add');
  const [projectToEditId, setProjectToEditId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [projectsIdToDelete, setProjectsIdToDelete] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [addMessage, setAddMessage] = useState(null);
  const [showDevisModal, setShowDevisModal] = useState(false);
  const [currentProject, setCurrentProject] = useState(null);
  const [search, setSearch] = useState("");


  const [showSelectClientModal, setShowSelectClientModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [showProjectModal, setshowProjectModal] = useState(false);

  const path_DevisDetails = Route_DevisDetails;
  //const path_Devis = Route_Devis;
  const path_Projectdashboard = Route_Projectdashboard;
  const path_Clientdashboard = Route_Clientdashboard;



    /** -------------------- 🔎 Search Debounce -------------------- */
  useEffect(() => {
    const controller = new AbortController();
    const delayDebounce = setTimeout(() => {
        fetchProjects({ page: 1, search, signal: controller.signal });
    }, 400);

    return () => {
        clearTimeout(delayDebounce);
        controller.abort();
    };
  }, [search]);
   /** -------------------- 🧮 Totals -------------------- */
    const totals = useMemo(() => {
    const totalCost = projects.reduce(
        (sum, p) => sum + parseFloat(p.total_cost || 0),
        0
    );
    const totalExpenses = projects.reduce(
        (sum, p) => sum + parseFloat(p.total_expenses || 0),
        0
    );
    const totalProfit = totalCost - totalExpenses;

    // 🧮 Group by Client
    const totalsByClient = Object.values(
        projects.reduce((acc, p) => {
        const clientName = p.client?.name || "Inconnu";
        if (!acc[clientName]) {
            acc[clientName] = { name: clientName, total: 0, count: 0 };
        }
        acc[clientName].total += parseFloat(p.total_cost || 0);
        acc[clientName].count += 1;
        return acc;
        }, {})
    ).sort((a, b) => b.total - a.total);

    // 🧮 Group by Status
    const totalsByStatus = Object.values(
        projects.reduce((acc, p) => {
        const status = p.status || "Inconnu";
        if (!acc[status]) {
            acc[status] = { name: status, total: 0, count: 0 };
        }
        acc[status].total += parseFloat(p.total_cost || 0);
        acc[status].count += 1;
        return acc;
        }, {})
    ).sort((a, b) => b.count - a.count);

    // 🧮 Top by Devis (nombre de devis par projet)
    const totalsByDevis = projects
        .map((p) => ({
        name: p.devis[0]?.number,
        total: parseFloat(p.total_cost || 0),
        count: p.devis?.length || 0,
        }))
        .filter((x) => x.count > 0)
        .sort((a, b) => b.count - a.count);

    return {
        totalCost,
        totalExpenses,
        totalProfit,
        totalsByClient,
        totalsByStatus,
        totalsByDevis,
    };
    }, [projects]);

   /** -------------------- 💳 open Project Add Modal -------------------- */
    const openProjectAddModal = useCallback((client) => {
    setSelectedClient(client);
    setshowProjectModal(true);
    }, []);

    /** -------------------- 🧾 Select Client -------------------- */
    const handleSelectClient = useCallback((invoice) => {
    setShowSelectClientModal(false);
    openProjectAddModal(invoice);
    }, [openProjectAddModal]);

  const closeProjectAddModal = useCallback(() => {
    setSelectedClient(null);
    setEditingProject(null);
    setIsEditing(false);
    setshowProjectModal(false);
  }, []);

  /** ---------------- Edit Project ---------------- */
    const [editingProject, setEditingProject] = useState(null);
    const [isEditing, setIsEditing] = useState(false);

    const handleEditClick = useCallback((project) => {
        setEditingProject(project);
        //setSelectedInvoice(payment.invoice || null);
        setIsEditing(true);
        openProjectAddModal(project.client || null);
    }, []);

  /* === Modal handlers === */
  const handleCloseDevisModal = useCallback(() => {
    setShowDevisModal(false);
    setCurrentProject(null);
  }, []);

  /* === Update status === */
  const handleStatusChange = useCallback(async (projectId, newStatus) => {
    try {
      const { message, errors: apiErrors } = await updateProjectStatus(projectId, newStatus);
      if (apiErrors) setErrorMessage(apiErrors);
      else {
        setErrorMessage(null);
        setAddMessage(message);
        fetchProjects(pagination.current_page, perPage);
      }
      //await fetchProjects(pagination.current_page, perPage);
    } catch (error) {
      setErrorMessage(error.response?.data?.message || error.message || 'Une erreur est survenue');
    }
  }, [updateProjectStatus, fetchProjects, pagination.current_page, perPage]);

  /** -------------------- handle Page Change -------------------- */
   const handlePageChange = useCallback(
        (newPage) => {
        if (newPage >= 1 && newPage <= pagination.last_page) {
            fetchProjects({ page: newPage, search });
        }
        },
        [pagination.last_page, search]
    );


  /* === Delete handlers === */
  const handleTrashClick = useCallback((id) => {
    setMode('add');
    setProjectsIdToDelete(id);
    setShowModal(true);
  }, []);

  const confirmDelete = useCallback(async () => {
    try {
      const { message, errors: apiErrors } = await deleteProjects(projectsIdToDelete);
      if (apiErrors) setErrorMessage(apiErrors);
      else {
        setErrorMessage(null);
        setAddMessage(message);
        fetchProjects();
      }
      setShowModal(false);
      setProjectsIdToDelete(null);
    } catch (error) {
      setErrorMessage(error.response?.data?.message || error.message);
      setShowModal(false);
    }
  }, [deleteProjects, projectsIdToDelete]);

  const cancelDelete = useCallback(() => {
    setShowModal(false);
    setProjectsIdToDelete(null);
  }, []);

  /* === Edit project ===
  const handleEdit = useCallback((e, project) => {
    e.preventDefault();
    setProjectToEditId(project.id);
    setMode('edit');
  }, []);*/

  /* === Export PDF ===  */
  /** -------------------- 📄 Export PDF -------------------- */
    const [pdfOrientation, setPdfOrientation] = useState("portrait");

    const handleDownloadPdf = useCallback(() => {
      const columns = [
              "#",
              "Nom",
              "Client",
              "Description",
              "Coût Total",
              "Dépenses",
              "Bénéfice",
              "Statut"
          ];

      const rows = projects.map((prj, i) => [
          i + 1,
          prj.name,
          prj.client?.name || "-",
          prj.description || "-",
          parseFloat(prj.total_cost || 0).toFixed(2),
          parseFloat(prj.total_expenses || 0).toFixed(2),
          (
          parseFloat(prj.total_cost || 0) -
          parseFloat(prj.total_expenses || 0)
          ).toFixed(2),
          prj.status,
          ]);

      exportInvoicesPdf("Listes des Projects", columns, rows, {
              orientation: pdfOrientation, // ✅ direction choisie
              totals: {                     // ✅ regroupé proprement
              totalAmount: totals.totalCost,
              totalPaid: totals.totalExpenses,
              totalRest: totals.totalProfit,
              },
      });
    }, [projects, pdfOrientation, totals]);
  /* === Auto-hide messages === */
  useEffect(() => {
    if (addMessage) {
      const timer = setTimeout(() => setAddMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [addMessage]);

  useEffect(() => {
    if (errorMessage) {
      const timer = setTimeout(() => setErrorMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [errorMessage]);

  /* render */
  return (
    <>
       {/* 🔹 afficher les widgets seulement si des factures existent */}
                    {projects.length > 0 && <ProjectsWidgets totals={totals} loading={loading} />}
      <div className="card mt-3 shadow-sm">

        {/* 🔹 header */}
        <div className="card-header d-flex flex-wrap justify-content-between align-items-center gap-2">
            <h4 className="mb-0 fw-bold" >
                <i className="ik ik-briefcase me-1"></i>  Listes des Projects
            </h4>
           <div className="d-flex justify-content-end mb-2">
                <button
                    className="btn btn-success"
                    onClick={() => setShowSelectClientModal(true)}
                >
                    <i className="ik ik-briefcase me-1"></i>Ajouter projet
                </button>
            </div>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            {pagination.total > 0 && (
                <>
                    {/* 🔹 impression */}
                    <select
                        className="form-select form-select-sm"
                        value={pdfOrientation}
                        onChange={(e) => setPdfOrientation(e.target.value)}
                        style={{ width: "130px" }}
                    >
                        <option value="portrait">📄 Portrait</option>
                        <option value="landscape">🖼️ Paysage</option>
                    </select>
                    <button onClick={handleDownloadPdf} className="btn btn-outline-primary">
                        <i className="ik ik-printer"></i> Imprimer
                    </button>
            </>
            )}
            {/* 🔹 Rechercher */}
                    <input
                        type="text"
                        className="form-control"
                        style={{ width: "220px" }}
                        placeholder="🔍 Rechercher..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
          </div>
        </div>
        <div className="card-body">
          <AlertMessage message={errorMessage} type="warning" onClose={() => setErrorMessage(null)} />
          <AlertMessage message={addMessage} type="success" onClose={() => setAddMessage(null)} />

          <div className="table-responsive">
            <table className="table table-striped table-hover align-middle shadow-sm border rounded-3">
              <thead className="bg-gradient text-white" style={{ backgroundColor: "#00695c" }}>
                <tr>
                  <th>#</th><th>Nom</th><th>Client</th><th>Description</th><th>Status</th>
                  <th>Coût Total</th><th>Dépenses</th><th>Bénéfice</th><th>Date Début</th><th>Date Fin</th><th>Devis</th><th>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="12" className="text-center">
                      <div className="spinner-border text-primary" role="status"></div>
                    </td>
                  </tr>
                ) : (
                  projects.map((c) => (
                    <tr key={c.id}>
                      <th>{c.id}</th>
                      <td>
                        <Link to={path_Projectdashboard.replace(":projectId", c.id)} className="fw-bold text-primary">
                        <i className="ik ik-briefcase me-1"></i>
                          {c.name}
                        </Link>
                      </td>
                      <td>
                        {c.client?.name ? (
                          <Link to={path_Clientdashboard.replace(":clientId", c.client.id)} className="fw-bold text-green">
                            <i className="ik ik-user me-1"></i>
                            {c.client.name}
                          </Link>
                        ) : <span className="text-muted">Aucun client</span>}
                      </td>
                      <td>{c.description}</td>
                      <td>
                        <select
                          className={`form-select form-select-sm text-white fw-semibold rounded-pill px-2 py-1 border-0 ${
                            c.status === "Draft"
                                ? "bg-secondary"
                                : c.status === "In Progress"
                                ? "bg-info"
                                : c.status === "Completed"
                                ? "bg-success"
                                : "bg-danger"
                            }`}
                          value={c.status}
                          onChange={(e) => handleStatusChange(c.id, e.target.value)}
                        >
                          <option value="Draft">Draft</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                          <option value="Canceled">Canceled</option>
                        </select>
                      </td>
                      <td>{c.total_cost}</td>
                      <td>{c.total_expenses}</td>
                      <td>{c.profit}</td>
                      <td>{c.start_date}</td>
                      <td>{c.end_date}</td>
                      {/* Devis Tooltip */}
                      <td>
                            {c.devis && c.devis.length > 0 ? (
                                <>
                                {(() => {
                                    const tooltipId = `tooltip-devis-${c.id}`;
                                    return (
                                    <>
                                        <span
                                        data-tooltip-id={tooltipId}
                                        className="badge bg-primary"
                                        style={{ cursor: "pointer" }}
                                        >
                                        #{c.devis[0].number} ({c.devis.length})
                                        </span>

                                        <Tooltip
                                            id={tooltipId}
                                            place="top"
                                            clickable
                                            delayHide={300}
                                            className="max-w-xs"
                                            style={{
                                                backgroundColor: "#212529",
                                                color: "#fff",
                                                borderRadius: "8px",
                                                padding: "8px 10px",
                                                maxWidth: "260px",
                                                fontSize: "13px",
                                            }}
                                            >
                                            <div>
                                                {c.devis.map((d) => {
                                                let color = "text-secondary";
                                                if (d.status === "Approved") color = "text-success";
                                                else if (d.status === "Pending") color = "text-warning";
                                                else if (d.status === "Rejected") color = "text-danger";
                                                else if (d.status === "Canceled") color = "text-muted";

                                                return (
                                                    <div key={d.id} className="border-bottom mb-1 pb-1">
                                                    <strong>#{d.number}</strong>{" "}
                                                    <span className={color}>— {d.status}</span> <br />
                                                    <small>
                                                        {parseFloat(d.total || 0).toFixed(2)} DH{" | "}
                                                        <Link
                                                        to={path_DevisDetails.replace(":devisId", d.id)}
                                                        className="text-info text-decoration-underline"
                                                        >
                                                        Ouvrir
                                                        </Link>
                                                    </small>
                                                    </div>
                                                );
                                                })}
                                            </div>
                                        </Tooltip>
                                    </>
                                    );
                                })()}
                                </>
                            ) : (
                                <span className="text-muted">Aucun</span>
                            )}
                        </td>
                      {/*<td>
                        {c.devis?.[0] ? (
                          <Link to={path_DevisDetails.replace(":devisId", c.devis[0].id)} className="text-primary">
                            #{c.devis[0].number} - {c.devis[0].status}
                          </Link>
                        ) : <span className="text-muted">Aucun</span>}
                      </td>
                      <td>
                        <a onClick={(e) => handleEdit(e, c)} href="#!"><i className="ik ik-edit f-16 mr-15 text-green"></i></a>
                        <a href="#!" className="ik ik-trash-2 f-16 text-red" onClick={() => handleTrashClick(c.id)}></a>
                        <a href="#!" className="ik ik-plus f-16 text-blue" title="Créer un Devis" onClick={() => { setCurrentProject(c); setShowDevisModal(true); }}></a>
                      </td>*/}
                       {/* 🔸 Actions */}
                      <td className="text-center">
                        <div className="btn-group" role="group">
                            <button
                                className={`btn btn-sm ${
                                    c.devis.length === 0
                                    ? "btn-outline-primary"
                                    : "btn-outline-success"
                                } d-flex align-items-center gap-1`}
                                title={
                                    c.devis.length === 0
                                    ? "Créer un devis"
                                    : "Ajouter un autre devis"
                                }
                                onClick={() => {
                                    setCurrentProject(c);
                                    setShowDevisModal(true);
                                }}
                            >
                                <i
                                    className={`ik ${
                                    c.devis.length === 0 ? "ik-file-plus" : "ik-file-text"
                                    }`}
                                ></i>
                            </button>

                            <button
                                className="btn btn-sm btn-outline-danger"
                                title="Supprimer"
                                onClick={() => handleTrashClick(c.id)}
                            >
                                <i className="ik ik-trash-2"></i>
                            </button>

                            <button
                                className="btn btn-sm btn-outline-primary"
                                title="Modifier"
                                onClick={() => handleEditClick(c)}
                                role="button"
                            >
                                <i className="ik ik-edit"></i>
                            </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              {/* 🔹 Afficher le total uniquement si des factures existent */}
                {projects.length > 0 && (
                <tfoot className="table-light fw-bold">
                    <tr>
                        <td colSpan="5" className="text-end">
                            Total :
                        </td>
                        <td className="text-dark">{totals.totalCost.toFixed(2)} DH</td>
                        <td className="text-success">{totals.totalExpenses.toFixed(2)} DH</td>
                        <td className="text-danger">{totals.totalProfit.toFixed(2)} DH</td>
                        <td colSpan="4"></td>
                    </tr>
                </tfoot>
                )}
            </table>
            {pagination.total > 0 && (
                <div className="d-flex flex-wrap justify-content-between align-items-center mt-3 gap-2">
                    <span>
                    Page {pagination.current_page} sur {pagination.last_page} —{" "}
                    <strong>{pagination.total}</strong> factures
                    </span>
                    {/* per page */}
                    <div className="d-flex align-items-center gap-2">
                        <label htmlFor="perPage" className="fw-semibold mb-0">
                            Afficher :
                        </label>
                        <select
                            id="perPage"
                            className="form-select form-select-sm"
                            style={{ width: "80px" }}
                            value={pagination.per_page}
                            onChange={(e) => fetchProjects({ page: 1, perPage: Number(e.target.value) })}
                        >
                            {[5, 10, 25, 50, 100].map((size) => (
                            <option key={size} value={size}>{size}</option>
                            ))}
                        </select>
                    </div>
                    {/* Pagination */}
                    <div className="btn-group">
                        <button
                            className="btn btn-outline-secondary"
                            disabled={pagination.current_page === 1}
                            onClick={() => handlePageChange(pagination.current_page - 1)}
                        >
                            ← Précédent
                        </button>
                        {[...Array(pagination.last_page)].map((_, i) => (
                            <button
                            key={i}
                            className={`btn ${
                                pagination.current_page === i + 1 ? "btn-primary" : "btn-outline-secondary"
                            }`}
                            onClick={() => handlePageChange(i + 1)}
                            >
                            {i + 1}
                            </button>
                        ))}
                        <button
                            className="btn btn-outline-secondary"
                            disabled={pagination.current_page === pagination.last_page}
                            onClick={() => handlePageChange(pagination.current_page + 1)}
                        >
                            Suivant →
                        </button>
                    </div>
                </div>
            )}

          </div>
        </div>
      </div>

      {/* Modals */}
      {showModal && (
        <div className="modal show d-block" tabIndex="-1" role="dialog">
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Confirmation</h5>
                <button type="button" className="close" onClick={cancelDelete}><span>&times;</span></button>
              </div>
              <div className="modal-body">
                <p>Êtes-vous sûr de vouloir supprimer ce Project ?</p>
              </div>
              <div className="modal-footer">
                <button onClick={confirmDelete} className="btn btn-danger">Oui, Supprimer</button>
                <button onClick={cancelDelete} className="btn btn-secondary">Annuler</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showDevisModal && currentProject && (
        <div className="modal show d-block" tabIndex="-1" role="dialog">
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Créer un Devis</h5>
                <button type="button" className="close" onClick={handleCloseDevisModal}><span>&times;</span></button>
              </div>
              <DevisForm
                projectId={currentProject.id}
                clientId={currentProject.client_id}
                projectName={currentProject.name}
                onClose={handleCloseDevisModal}
              />
            </div>
          </div>
        </div>

      )}
      {/* Project Add Modal*/}
      <ProjectAddModal
            show={showProjectModal}
            onClose={closeProjectAddModal}
            client={selectedClient}
            project={editingProject}
            isEditing={isEditing}
            onAdded={(message) => {
                fetchProjects(); // ✅ تحديث البيانات مباشرة من الـ context
                setAddMessage(message);
                setEditingProject(null);
                setIsEditing(false);
                setErrorMessage(null);
                setTimeout(() => setAddMessage(null), 3000); // 🔄 تنظيف الرسالة بعد 3 ثواني
            }}
        />
        {/* Selected Client Modal */}
        <SelectedClientModal
            show={showSelectClientModal}
            onClose={() => setShowSelectClientModal(false)}
            onSelect={handleSelectClient}
        />
      {/* Custom Styles */}
      <style jsx="true">{`
        .react-tooltip {
            background-color: #212529 !important;
            color: #f8f9fa !important;
            font-size: 13px;
            border-radius: 8px;
            padding: 8px 10px;
            max-width: 260px;
        }

        .react-tooltip .border-bottom {
        border-color: rgba(255, 255, 255, 0.1) !important;
        }
      `}</style>
    </>
  );
}
