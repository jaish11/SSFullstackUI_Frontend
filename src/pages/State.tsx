// function State() {
//   return (
//     <div className="container">
//       <h2>Manage State</h2>
//       <form>
//         <div className="row mb-3">
//             <div className="col">
//                 <input type="text" placeholder="Enter Country" className="form-control" />
//             </div>
//             <div className="col">
//                 <input type="text" placeholder="Enter State" className="form-control" />
//             </div>
//         </div>
//         <div className="row mb-3 text-center">
//           <div className="col">
//             <button className="btn btn-primary">Add State</button>
//           </div>
//         </div>
//       </form>
//     </div>
//   )
// }

// export default State
import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";

function State() {
  const [countries, setCountries] = useState<any[]>([]);
  const [states, setStates] = useState<any[]>([]);
  const [countryId, setCountryId] = useState<string>("");
  const [stateName, setStateName] = useState<string>("");
  const [editId, setEditId] = useState<string | null>(null);

  const countryUrl = "http://localhost:7070/api/countries";
  const stateUrl = "http://localhost:7070/api/states";

  useEffect(() => {
    loadCountries();
    loadStates();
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
      .then((res) => setStates(res.data))
      .catch(() => showToast("error", "Failed to load states"));
  };

  const resetForm = () => {
    setCountryId("");
    setStateName("");
    setEditId(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!countryId || !stateName.trim()) return;

    const payload = { countryId, name: stateName };

    if (!editId) {
      axios
        .post(stateUrl, payload)
        .then(() => {
          showToast("success", "State added");
          resetForm();
          loadStates();
        })
        .catch(() => showToast("error", "State Already Exist! Add failed"));
    } else {
      axios
        .put(`${stateUrl}/${editId}`, payload)
        .then(() => {
          showToast("success", "State updated");
          resetForm();
          loadStates();
        })
        .catch(() => showToast("error", "Update failed"));
    }
  };

  const handleEdit = (state: any) => {
    setEditId(state._id);
    setStateName(state.name);
    setCountryId(state.countryId);
  };

  const handleDelete = (id: string) => {
    Swal.fire({
      title: "Delete state?",
      text: "This cannot be undone!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) {
        axios
          .delete(`${stateUrl}/${id}`)
          .then(() => {
            showToast("success", "State deleted");
            loadStates();
          })
          .catch(() => showToast("error", "Delete failed"));
      }
    });
  };

  return (
    <div className="container">
      <h2>Manage State</h2>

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
            <input
              type="text"
              placeholder="Enter State"
              className="form-control"
              value={stateName}
              onChange={(e) => setStateName(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="row mb-3 text-center">
          <div className="col">
            <button type="submit" className="btn btn-primary">
              {editId ? "Update State" : "Add State"}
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
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {states.map((s, index) => (
            <tr key={s._id}>
              <td>{index + 1}</td>
              <td>
                {s.countryId.name}
                {/* {countries.find((c) => c._id === s.countryId)?.name || ""} */}
              </td>
              <td>{s.name}</td>
              <td>
                <button
                  className="btn btn-sm btn-warning me-2"
                  style={{ width: "70px" }}
                  onClick={() => handleEdit(s)}
                >
                  Edit
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  style={{ width: "70px" }}
                  onClick={() => handleDelete(s._id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
          {states.length === 0 && (
            <tr>
              <td colSpan={4} className="text-center">
                No states found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default State;
