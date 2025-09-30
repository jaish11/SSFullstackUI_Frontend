import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";

function Language() {
  const [languages, setLanguages] = useState<any[]>([]);
  const [id, setId] = useState<string | null>(null);
  const [name, setName] = useState("");

  const baseUrl = "http://localhost:7070/api/languages";

  useEffect(() => {
    loadLanguages();
  }, []);

  // Load languages
  const loadLanguages = () => {
    axios
      .get(baseUrl)
      .then((res) => setLanguages(res.data))
      .catch((err) => showToast("error", "Failed to load languages"));
  };

  // Toast helper
  const showToast = (icon: "success" | "error" | "warning", title: string) => {
    Swal.fire({
      toast: true,
      position: "top-end",
      icon,
      title,
      showConfirmButton: false,
      timer: 2000,
      timerProgressBar: true,
    });
  };

  // Save (Add/Update)
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) return;

    if (!id) {
      // Add
      axios
        .post(baseUrl, { name })
        .then(() => {
          showToast("success", "Language added");
          resetForm();
          loadLanguages();
        })
        .catch(() => showToast("error", "Add failed"));
    } else {
      // Update
      axios
        .put(`${baseUrl}/${id}`, { name })
        .then(() => {
          showToast("success", "Language updated");
          resetForm();
          loadLanguages();
        })
        .catch(() => showToast("error", "Update failed"));
    }
  };

  // Edit
  const handleEdit = (language: any) => {
    setId(language._id);
    setName(language.name);
  };

  // Delete
  const handleDelete = (languageId: string) => {
    Swal.fire({
      title: "Delete language?",
      text: "This cannot be undone!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) {
        axios
          .delete(`${baseUrl}/${languageId}`)
          .then(() => {
            showToast("success", "Language deleted");
            loadLanguages();
          })
          .catch(() => showToast("error", "Delete failed"));
      }
    });
  };

  const resetForm = () => {
    setId(null);
    setName("");
  };

  return (
    <div className="container">
      <h2>Manage Language</h2>
      <form onSubmit={handleSave}>
        <div className="row mb-3">
          <div className="col">
            <input
              type="text"
              className="form-control"
              placeholder="Enter language name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="row mb-3 text-center">
          <div className="col">
            <button type="submit" className="btn btn-primary">
              {id ? "Update Language" : "Add Language"}
            </button>
          </div>
        </div>
      </form>

      <table className="table table-bordered table-striped">
        <thead>
          <tr>
            <th className="w-25">ID</th>
            <th className="w-50">Language</th>
            <th className="w-25">Actions</th>
          </tr>
        </thead>
        <tbody>
          {languages.map((lang, index) => (
            <tr key={lang._id}>
              <td>{index + 1}</td>
              <td>{lang.name}</td>
              <td>
                <button
                  className="btn btn-sm btn-warning me-2"
                  style={{ width: "70px" }}
                  onClick={() => handleEdit(lang)}
                >
                  Edit
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  style={{ width: "70px" }}
                  onClick={() => handleDelete(lang._id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
          {languages.length === 0 && (
            <tr>
              <td colSpan={3} className="text-center">
                No languages found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Language;
