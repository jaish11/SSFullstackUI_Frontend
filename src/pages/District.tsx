import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";

function District() {
  const [countries, setCountries] = useState<any[]>([]);
  const [states, setStates] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [countryId, setCountryId] = useState<string>("");
  const [stateId, setStateId] = useState<string>("");
  const [districtName, setDistrictName] = useState<string>("");
  const [editId, setEditId] = useState<string | null>(null);

  const countryUrl = "http://localhost:7070/api/countries";
  const stateUrl = "http://localhost:7070/api/states";
  const districtUrl = "http://localhost:7070/api/districts";

  useEffect(() => {
    loadCountries();
    loadStates();
    loadDistricts();
  }, []);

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

  const loadCountries = () => {
    axios
      .get(countryUrl)
      .then((res) => setCountries(res.data))
      .catch(() => showToast("error", "Failed to load countries"));
  };

  const loadStates = () => {
    axios
      .get(stateUrl)
      .then((res) => {
        console.log("States API response:", res.data); // 👀 Check what comes here
        setStates(res.data);
      })
      .catch(() => showToast("error", "Failed to load states"));
  };

  const loadDistricts = () => {
    axios
      .get(districtUrl)
      .then((res) => setDistricts(res.data))
      .catch(() => showToast("error", "Failed to load districts"));
  };

  const resetForm = () => {
    setCountryId("");
    setStateId("");
    setDistrictName("");
    setEditId(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!countryId || !stateId || !districtName.trim()) return;

    const payload = { countryId, stateId, name: districtName };

    if (!editId) {
      axios
        .post(districtUrl, payload)
        .then(() => {
          showToast("success", "District added");
          resetForm();
          loadDistricts();
        })
        .catch(() => showToast("error", "It alredy exits! Add failed"));
    } else {
      axios
        .put(`${districtUrl}/${editId}`, payload)
        .then(() => {
          showToast("success", "District updated");
          resetForm();
          loadDistricts();
        })
        .catch(() => showToast("error", "Update failed"));
    }
  };

  const handleEdit = (district: any) => {
    setEditId(district._id);
    setDistrictName(district.name);
    setCountryId(district.countryId._id);
    setStateId(district.stateId._id);
  };

  const handleDelete = (id: string) => {
    Swal.fire({
      title: "Delete district?",
      text: "This cannot be undone!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) {
        axios
          .delete(`${districtUrl}/${id}`)
          .then(() => {
            showToast("success", "District deleted");
            loadDistricts();
          })
          .catch(() => showToast("error", "Delete failed"));
      }
    });
  };

  return (
    <div className="container">
      <h2>Manage District</h2>

      <form onSubmit={handleSave}>
        <div className="row mb-3">
          <div className="col">
            <select
              className="form-control"
              value={countryId}
              onChange={(e) => setCountryId(e.target.value)}
              required
            >
              <option value="">Select Country</option>
              {countries.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="col">
            <select
              className="form-control"
              value={stateId}
              onChange={(e) => setStateId(e.target.value)}
              required
            >
              <option value="">Select State</option>
              {states
                .filter((s) => s.countryId && s.countryId._id === countryId) // <-- important
                .map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name}
                  </option>
                ))}
            </select>
          </div>

          <div className="col">
            <input
              type="text"
              placeholder="Enter District"
              className="form-control"
              value={districtName}
              onChange={(e) => setDistrictName(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="row mb-3 text-center">
          <div className="col">
            <button type="submit" className="btn btn-primary">
              {editId ? "Update District" : "Add District"}
            </button>
          </div>
        </div>
      </form>

      <table className="table table-bordered table-striped">
        <thead>
          <tr>
            <th>ID</th>
            <th>Country</th>
            <th>State</th>
            <th>District</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {districts.map((d, index) => (
            <tr key={d._id}>
              <td>{index + 1}</td>
              <td>{d.countryId.name}</td>
              <td>{d.stateId.name}</td>
              <td>{d.name}</td>
              <td>
                <button
                  className="btn btn-sm btn-warning me-2"
                  style={{ width: "70px" }}
                  onClick={() => handleEdit(d)}
                >
                  Edit
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  style={{ width: "70px" }}
                  onClick={() => handleDelete(d._id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
          {districts.length === 0 && (
            <tr>
              <td colSpan={5} className="text-center">
                No districts found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default District;
