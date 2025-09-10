import { useEffect, useState } from "react";
import { useEquipements } from "../../context/EquipementContext";

export default function TrashedEquipementsList(){

    const { trashedequipements,fetchTrashedEquipements,restoreEquipement,forceDeleteEquipement, loading } = useEquipements();
    const [restoreMessage, setRestoreMessage] = useState(null);
    const [restoreErrors, setRestoreErrors] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [equipementIdToForceDelete, setEquipementIdToForceDelete] = useState(null);

    const handlerestore = async (e, id) => {
        e.preventDefault();
        const { message, errors } = await restoreEquipement(id);
        if (message) {
            setRestoreMessage(message);
            setRestoreErrors(null);
            // أخفِ الرسالة بعد 2 ثانية
            setTimeout(() => {
                setRestoreMessage(null);
            }, 2000);

        } else if (errors) {
            setRestoreErrors(errors);
            setRestoreMessage(null);
        }
    };
    const handleforcedelete = (e, id) => {
        e.preventDefault();
        setEquipementIdToForceDelete(id);
        setShowModal(true);
    };
    const confirmForceDelete = async () => {
        const { message, errors } = await forceDeleteEquipement(equipementIdToForceDelete);
        if (message) {
            setRestoreMessage(message);
            setRestoreErrors(null);
            setTimeout(() => {
            setRestoreMessage(null);
            }, 2000);
        } else if (errors) {
            setRestoreErrors(errors);
            setRestoreMessage(null);
        }
        setShowModal(false);
        setEquipementIdToForceDelete(null);
    };
    const cancelForceDelete = () => {
        setShowModal(false);
        setEquipementIdToForceDelete(null);
    };
    // تحميل العملاء عند التشغيل
      useEffect( () => {
        const loadData = async () => {
            await fetchTrashedEquipements();
        };
        loadData();
      }, []);

    return <>
            <div className="card">
                <div className="card-header d-block">
                    <div className="col-sm-3"><h3>Listes des Equipements</h3></div>
                </div>
                <div className="card-body p-0 table-border-style">
                    {restoreMessage && (
                    <div className="alert alert-success" role="alert">
                        {restoreMessage}
                    </div>
                    )}

                    {restoreErrors && (
                    <div className="alert alert-danger" role="alert">
                        {restoreErrors}
                    </div>
                    )}

                    <div className="table-responsive">
                    <table className="table table-hover">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Nom</th>
                                <th>coût unitaire</th>
                                <th>Quantité</th>
                                <th>Créateur</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                <td colSpan="7" className="text-center">
                                    <div className="spinner-border text-primary" role="status">
                                    <span className="sr-only">Loading...</span>
                                    </div>
                                </td>
                                </tr>
                            ) : (
                            trashedequipements.map((c) => (
                                <tr key={c.id}>

                                    <th scope="row">
                                        {c.id}
                                    </th>

                                    <td>{c.name}</td>
                                    <td>{c.unit_cost}</td>
                                    <td>{c.quantity}</td>
                                    <td>{c.creator.name}</td>
                                    <td>
                                        <a onClick={(e) => handlerestore(e, c.id)} href="#!" title="Restaurer"><i className="ik ik-rotate-ccw f-16 mr-15 text-green"></i></a>
                                        <a onClick={(e) => handleforcedelete(e, c.id)} title="supprimer définitivement" href="#!"><i className="ik ik-trash-2 f-16 text-red"></i></a>
                                    </td>
                                </tr>
                            ))
                            )}
                        </tbody>
                    </table>
                    </div>
                </div>
            </div>
            {/* Modal Confirmation */}
            {showModal && (
                <div className="modal show d-block" tabIndex="-1" role="dialog">
                    <div className="modal-dialog modal-dialog-centered" role="document">
                    <div className="modal-content">
                        <div className="modal-header">
                        <h5 className="modal-title">Confirmation</h5>
                        <button
                            type="button"
                            className="close"
                            onClick={cancelForceDelete}
                            aria-label="Close"
                        >
                            <span aria-hidden="true">&times;</span>
                        </button>
                        </div>
                        <div className="modal-body">
                        <p>Êtes-vous sûr de vouloir supprimer définitivement ce Equipement ?</p>
                        </div>
                        <div className="modal-footer">
                        <button onClick={confirmForceDelete} className="btn btn-danger">
                            Oui, Supprimer
                        </button>
                        <button onClick={cancelForceDelete} className="btn btn-secondary">
                            Annuler
                        </button>
                        </div>
                    </div>
                    </div>
                </div>
            )}

    </>
}
