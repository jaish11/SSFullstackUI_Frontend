import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";

function ImageUpload() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [editId, setEditId] = useState<string | null>(null);

  const apiUrl = "http://localhost:7070/api/customers";
  const imageBasePath = "http://localhost:7070/api/uploads";

  useEffect(() => {
    loadCustomers();
  }, []);

  const showToast = (icon: "success" | "error", title: string) => {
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

  const loadCustomers = () => {
    axios
      .get(apiUrl)
      .then((res) => setCustomers(res.data))
      .catch(() => showToast("error", "Failed to load customers"));
  };

  const resetForm = () => {
    setName("");
    setEmail("");
    setMobile("");
    setImage(null);
    setEditId(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !mobile) return;

    const formData = new FormData();
    formData.append("name", name);
    formData.append("email", email);
    formData.append("mobile", mobile);
    if (image) formData.append("image", image);

    if (!editId) {
      axios
        .post(apiUrl, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        })
        .then(() => {
          showToast("success", "Customer added");
          resetForm();
          loadCustomers();
        })
        .catch((err) =>
          showToast("error", err.response?.data?.message || "Add failed")
        );
    } else {
      axios
        .put(`${apiUrl}/${editId}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        })
        .then(() => {
          showToast("success", "Customer updated");
          resetForm();
          loadCustomers();
        })
        .catch((err) =>
          showToast("error", err.response?.data?.message || "Update failed")
        );
    }
  };

  const handleEdit = (c: any) => {
    setEditId(c._id);
    setName(c.name);
    setEmail(c.email);
    setMobile(c.mobile);
  };

  const handleDelete = (id: string) => {
    Swal.fire({
      title: "Delete customer?",
      text: "This cannot be undone!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) {
        axios
          .delete(`${apiUrl}/${id}`)
          .then(() => {
            showToast("success", "Customer deleted");
            loadCustomers();
          })
          .catch(() => showToast("error", "Delete failed"));
      }
    });
  };

  return (
    <div className="container">
      <h2>Manage Customer</h2>
      <form onSubmit={handleSave}>
        <div className="row mb-3">
          <div className="col">
            <input
              type="text"
              placeholder="Enter Name"
              className="form-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="col">
            <input
              type="email"
              placeholder="Enter Email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>
        <div className="row mb-3">
          <div className="col">
            <input
              type="text"
              placeholder="Enter Mobile"
              className="form-control"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              required
            />
          </div>
          <div className="col">
            <input
              type="file"
              className="form-control"
              onChange={(e) =>
                setImage(e.target.files ? e.target.files[0] : null)
              }
            />
          </div>
        </div>
        <div className="row mb-3 text-center">
          <div className="col">
            <button type="submit" className="btn btn-primary">
              {editId ? "Update Customer" : "Add Customer"}
            </button>
          </div>
        </div>
      </form>

      <table className="table table-bordered table-striped">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Mobile</th>
            <th>Image</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {customers.map((c, i) => (
            <tr key={c._id}>
              <td>{i + 1}</td>
              <td>{c.name}</td>
              <td>{c.email}</td>
              <td>{c.mobile}</td>
              <td>
                {c.image ? (
                  <img
                    src={`${imageBasePath}/${c.image}`}
                    alt={c.name}
                    width={50}
                  />
                ) : (
                  "-"
                )}
              </td>
              <td>
                <button
                  className="btn btn-sm btn-warning me-2"
                  onClick={() => handleEdit(c)}
                >
                  Edit
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => handleDelete(c._id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ImageUpload;
