//UsersAddModal.jsx
import { useState, useEffect, useMemo, useCallback } from "react";
import { validateUser } from "../../validators/Validator";
import { useUsersAdmins } from "../../context/UsersAdminContext";

export default function UsersAddModal({
  show,
  onClose,
  user = null,
  isEditing = false,
  onAdded,
}) {
  const { addUser, updateUser, uploadProfilePhoto } = useUsersAdmins();
  const [loading, setLoading] = useState(false);

  const initialState = useMemo(
    () => ({
      name: "",
      email: "",
      password: "",
      role: "user",
      profile_photo: null,
      profile_photo_preview: "",
    }),
    []
  );

  const [form, setForm] = useState(initialState);
  const [formErrors, setFormErrors] = useState({});
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  useEffect(() => {
    if (!show) return;

    setFormErrors({});
    setFeedback({ type: "", message: "" });

    if (isEditing && user) {
      setForm({
        id: user.id,
        name: user.name || "",
        email: user.email || "",
        password: "",
        role: user.role || "user",
        profile_photo: null,
        profile_photo_preview: user.profile_photo_url || "",
      });
    } else {
      setForm(initialState);
    }
  }, [show, isEditing, user, initialState]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }, []);

  const handleFileChange = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);

    setForm((prev) => ({
      ...prev,
      profile_photo: file,
      profile_photo_preview: previewUrl,
    }));
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
        e.preventDefault();

        const validationErrors = validateUser(form, isEditing);
        if (Object.keys(validationErrors).length > 0) {
        setFormErrors(validationErrors);
        return;
        }

        setLoading(true);
        setFormErrors({});
        setFeedback({ type: "", message: "" });

        try {
        // جهّز payload: شامل الملف (profile_photo) لو موجود
        const payload = {
            name: form.name,
            email: form.email,
            password: form.password,
            role: form.role,
            is_active: form.is_active,
            profile_photo: form.profile_photo, // File أو null
        };

        let response;
        if (isEditing) {
            // تحديث بيانات (ممكن أيضاً نرسل FormData في update إذا أردت)
            // هنا سنرسل JSON أولاً ثم نرسل الصورة بـ uploadProfilePhoto إذا كانت موجودة
            const updatePayload = {
            name: form.name,
            email: form.email,
            password: form.password,
            role: form.role,
            is_active: form.is_active,
            };

            response = await updateUser(user.id, updatePayload);

            if (!response.errors && form.profile_photo) {
            // إذا تريد رفع الصورة ضمن request منفصل:
            const photoRes = await uploadProfilePhoto(user.id, form.profile_photo);
            if (photoRes.errors) {
                setFeedback({ type: "danger", message: photoRes.errors });
                setLoading(false);
                return;
            }
            }
        } else {
            // إنشاء جديد مع صورة (addUser الآن يدعم FormData)
            response = await addUser(payload);
        }

        if (response.errors) {
            setFormErrors(response.errors);
            setFeedback({ type: "danger", message: response.errors });
        } else if (response.message) {
            setFeedback({ type: "success", message: response.message });
            onAdded?.(response.message);
            onClose();
        }
        } catch (error) {
        setFeedback({
            type: "danger",
            message: error.response?.data?.message || "Erreur inconnue",
        });
        } finally {
        setLoading(false);
        }
    },
    [form, isEditing, user, addUser, updateUser, uploadProfilePhoto, onAdded, onClose]
    );

  if (!show) return null;

  return (
    <div className="modal fade show d-block" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg rounded-4">
          <div className="modal-header bg-primary text-white rounded-top-4 d-flex justify-content-between align-items-center">
            <h5 className="modal-title fw-bold">
              {isEditing ? "✏️ Modifier utilisateur" : "➕ Ajouter utilisateur"}{" "}
              {isEditing && user && (
                <>
                  pour l'utilisateur{" "}
                  <span className="text-warning">#{user.name}</span>
                </>
              )}
            </h5>
            <button className="btn-close" onClick={onClose}></button>
          </div>

          <div className="modal-body">
            {feedback.message && (
              <div className={`alert alert-${feedback.type}`}>
                {typeof feedback.message === "string" ? (
                  feedback.message
                ) : (
                  <ul className="mb-0">
                    {Object.entries(feedback.message).map(
                      ([field, messages]) =>
                        messages.map((msg, i) => (
                          <li key={`${field}-${i}`}>
                            <strong>{field}:</strong> {msg}
                          </li>
                        ))
                    )}
                  </ul>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {/* صورة البروفايل */}
              <div className="row mb-3">
                <div className="col-md-4 d-flex flex-column align-items-center">
                  <label className="form-label">Photo de profil :</label>
                  <div className="mb-2">
                    <img
                      src={
                        form.profile_photo_preview ||
                        user?.profile_photo_url ||
                        "/images/default-avatar.png"
                      }
                      alt="Avatar"
                      className="rounded-circle border"
                      style={{ width: 80, height: 80, objectFit: "cover" }}
                    />
                  </div>
                  <label className="btn btn-sm btn-outline-primary">
                    Choisir une photo
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={handleFileChange}
                    />
                  </label>
                </div>

                <div className="col-md-8">
                  <div className="row">
                    {/* Nom */}
                    <div className="col-md-8 mb-3">
                      <label className="form-label">Nom :</label>
                      <input
                        type="text"
                        name="name"
                        className={`form-control ${
                          formErrors.name ? "is-invalid" : ""
                        }`}
                        value={form.name}
                        onChange={handleChange}
                      />
                      {formErrors.name && (
                        <div className="invalid-feedback">
                          {formErrors.name[0]}
                        </div>
                      )}
                    </div>

                    {/* Email */}
                    <div className="col-md-4 mb-3">
                      <label className="form-label">Email :</label>
                      <input
                        type="email"
                        name="email"
                        className={`form-control ${
                          formErrors.email ? "is-invalid" : ""
                        }`}
                        value={form.email}
                        onChange={handleChange}
                      />
                      {formErrors.email && (
                        <div className="invalid-feedback">
                          {formErrors.email[0]}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="row">
                    {/* Role */}
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Rôle :</label>
                      <select
                        name="role"
                        value={form.role}
                        onChange={handleChange}
                        className={`form-control ${
                          formErrors.role ? "is-invalid" : ""
                        }`}
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                      </select>
                      {formErrors.role && (
                        <div className="invalid-feedback">
                          {formErrors.role[0]}
                        </div>
                      )}
                    </div>

                    {/* Password */}
                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        Mot de passe{" "}
                        {isEditing && (
                          <small className="text-muted">
                            (laisser vide pour ne pas changer)
                          </small>
                        )}
                        :
                      </label>
                      <input
                        type="password"
                        name="password"
                        className={`form-control ${
                          formErrors.password ? "is-invalid" : ""
                        }`}
                        value={form.password}
                        onChange={handleChange}
                      />
                      {formErrors.password && (
                        <div className="invalid-feedback">
                          {formErrors.password[0]}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </div>

          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={onClose}>
              Annuler
            </button>
            <button
              className="btn btn-primary"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading
                ? isEditing
                  ? "⏳ Modification..."
                  : "⏳ Ajout..."
                : isEditing
                ? "Modifier"
                : "Ajouter"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
