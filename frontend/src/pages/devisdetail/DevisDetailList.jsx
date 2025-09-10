import { useCallback, useState } from "react";
import { exportTablePdf } from "../../api/pdfExporter";
import { NumberToFrenchWords } from '../../api/NumberToFrenchWords';
import { FormatNumberFR } from '../../api/FormatNumberFR';
import { useDevisDetails } from "../../context/DevisDetailContext";
import { Link, useParams } from "react-router-dom";
import DevisDetailAddService from "./DevisDetailAddService";
import DevisDetailAddEquipment from "./DevisDetailAddEquipment";
import { Route_Devis } from "../../router";

export default function DevisDetailList(){

    const { devisDetails, deleteDevisDetail, devis, loading } = useDevisDetails();
    const [mode, setMode] = useState('Service'); // 'Service' or 'Equipment'
    const [devisDetailsEdit, setDevisDetailsEdit] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [devisDetailIdToDelete, setDevisDetailIdToDelete] = useState(null);
    const { devisId } = useParams();
    const path_Devis = Route_Devis;
    // افعل نفس الشيء مع باقي الدوال التي تعتمد على props أو state

    const handleTypeChange = (e) => {
        const value = e.target.value;
        setMode(value);

        // إذا كنت في وضع التعديل، أعد تعيين النوع والمعرف
        if (devisDetailsEdit && Object.keys(devisDetailsEdit).length > 0) {
            setDevisDetailsEdit(prev => ({
                ...prev,
                item_type: value,
                item_id: null // إعادة تعيين المعرف لأن النوع تغير
            }));
        }
    };
    const handleTrashClick = useCallback((id) => {
        setDevisDetailIdToDelete(id);
        setShowModal(true);
    }, []);


    const confirmDelete = async () => {
        await deleteDevisDetail(devisDetailIdToDelete);
        setShowModal(false);
        setDevisDetailIdToDelete(null);
    };

    const cancelDelete = () => {
        setShowModal(false);
        setDevisDetailIdToDelete(null);
    };

    /* what i add */
    const handleedit = (e, itm) => {
        e.preventDefault();
        setDevisDetailsEdit(itm);
        setMode(itm.item_type); // لتبديل بين Equipment و Service
    };
    // imprimer :
   const handleDownloadPdf = () => {
        const columns = ["Désignation", "Qt", "Prix Unitaire", "Prix Total"];
        const rows = devisDetails.map(t => [
            t.item.name,
            t.quantity,
            t.unit_price,
            t.total_price,
        ]);
        const options = {
            number: devis.number,
            date: devis.date,
            clientNumber: devis.project?.client?.name || '—',
            clientId: devis.project?.client?.id || '—',
            totals: {
                ht: devis.total_ht,
                tva: (devis.total_ttc - devis.total_ht),
                ttc: devis.total_ttc
            },
            amountWords: NumberToFrenchWords(devis.total_ttc)
        }
        exportTablePdf("Détail du devis", columns, rows, options);

    };
    return <>
            <div className="card">
                <div className="card-header d-block">
                    <div className="col-sm-12"><h3>Selectioner Type</h3></div>
                    <div className="col-sm-12">
                        <div className="col-md-6 float-left"><br/>
                            <div className="form-group row">
                                <label className="col-md-2 col-form-label" htmlFor="exampleitem_type">Type</label>
                                <div className="col-md-6">
                                    <select name="item_type" value={mode} className="form-control" id="exampleitem_type" onChange={handleTypeChange}
                                     // disabled={devisDetailsEdit !== null && Object.keys(devisDetailsEdit).length > 0}
                                    >
                                        <option value={"Service"}>services</option>
                                        <option value={"Equipment"}>equipements</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {mode === 'Service' && <DevisDetailAddService
                devisid = {devisId}
                editData={devisDetailsEdit}
                onCancelEdit={() => setDevisDetailsEdit(null)}
            />}
            {mode === 'Equipment' && <DevisDetailAddEquipment
                    devisid = {devisId}
                    editData={devisDetailsEdit}
                    onCancelEdit={() => setDevisDetailsEdit(null)}
            />}

            <div className="card">
                <div className="card-header d-block">
                    <div className="col-sm-12"><h3>Détail du devis</h3></div><br />
                    <div className="col-sm-12">
                        <div className="row">
                            {devis && (
                                    <>
                                       <div className="col-md-3 col-6">
                                            <strong>Client</strong>
                                            <br />
                                            <p className="text-muted">
                                                {/*devis.project?.client?.name || '—'*/}
                                                {devis.project?.client ? (
                                                    <Link
                                                    to={`${path_Devis}?client_id=${devis.project.client.id}`}
                                                    className="ik ik-eye mr-5 text-red"
                                                    title="Voir tous les Devis"
                                                    >
                                                    {devis.project?.client?.name}
                                                    </Link>
                                                ) : (
                                                    <span className="text-muted">Aucun client</span>
                                                )}
                                            </p>
                                        </div>
                                        <div className="col-md-3 col-6">
                                            <strong>Projet</strong>
                                            <br />
                                            <p className="text-muted">{devis.project?.name || '—'}</p>
                                        </div>
                                        <div className="col-md-3 col-6">
                                            <strong>Devis</strong>
                                            <br />
                                            <p className="text-muted">{devis.number || '—'}</p>
                                        </div>

                                        <div className="col-md-3 col-6">
                                            <strong>Status</strong>
                                            <br />
                                            <p className="text-muted">{devis.status || '—'}</p>
                                        </div>

                                    </>
                                    )}
                        </div>

                    </div>
                </div>
                <div className="card-body p-0 table-border-style">
                        <div className="table-responsive">
                            <table className="table table-striped">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Désignation</th>
                                        <th>Qt</th>
                                        <th>Prix Unitaire</th>
                                        <th>Prix Total</th>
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
                                    devisDetails.map((c) => (
                                        <tr key={c.id}>

                                            <th scope="row">
                                                {c.id}
                                            </th>
                                            <td>{c.item?.name || '—'}</td>
                                            <td>{c.quantity}</td>
                                            <td>{c.unit_price}</td>
                                            <td>{c.total_price}</td>
                                            <td>
                                                <a onClick={(e) => handleedit(e, c)} href="#!"><i className="ik ik-edit f-16 mr-15 text-green"></i></a>
                                                <a
                                                href="#"
                                                className="ik ik-trash-2 f-16 text-red"
                                                onClick={() => handleTrashClick(c.id)}
                                                >
                                                </a>
                                            </td>
                                        </tr>
                                    ))
                                    )}
                                </tbody>
                            </table>

                        </div>
                        <div className="table-responsive">
                            <table className="table table-striped">
                                <tbody><tr className="bg-light">
                                <td className="text-end"><strong>Total HT:</strong></td>
                                <td className="col-sm-2 text-end">{FormatNumberFR(devis.total_ht)} DH</td>
                                </tr>
                                <tr className="bg-light">
                                <td className="text-end"><strong>Montant TVA:</strong></td>
                                <td className="col-sm-2 text-end">{FormatNumberFR(devis.total_ttc - devis.total_ht)} DH</td>
                                </tr>
                                <tr className="bg-light">
                                <td className="text-end"><strong>Net à Payer:</strong></td>
                                <td className="col-sm-2 text-end">{FormatNumberFR(devis.total_ttc)} DH</td>
                                </tr>
                            </tbody></table>
                        </div>
                        <div className="col-sm-2 float-right"><br/>
                            <button onClick={handleDownloadPdf} className="btn btn-primary">
                                Imprimer
                            </button>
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
                        onClick={cancelDelete}
                        aria-label="Close"
                        >
                        <span aria-hidden="true">&times;</span>
                        </button>
                    </div>
                    <div className="modal-body">
                        <p>Êtes-vous sûr de vouloir supprimer cette Article ?</p>
                    </div>
                    <div className="modal-footer">
                        <button onClick={confirmDelete} className="btn btn-danger">
                        Oui, Supprimer
                        </button>
                        <button onClick={cancelDelete} className="btn btn-secondary">
                        Annuler
                        </button>
                    </div>
                    </div>
                </div>
                </div>
            )}

    </>
}
