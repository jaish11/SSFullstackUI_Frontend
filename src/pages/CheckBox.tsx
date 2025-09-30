import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";

function CheckBox() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [gender, setGender] = useState("Male");
  const [languages, setLanguages] = useState<string[]>([]);

  const [countries, setCountries] = useState<any[]>([]);
  const [states, setStates] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [langs, setLangs] = useState<any[]>([]);

  const [countryId, setCountryId] = useState("");
  const [stateId, setStateId] = useState("");
  const [districtId, setDistrictId] = useState("");

  const [editId, setEditId] = useState<string | null>(null);

  const empUrl = "http://localhost:7070/api/employees";
  const countryUrl = "http://localhost:7070/api/countries";
  const stateUrl = "http://localhost:7070/api/states";
  const districtUrl = "http://localhost:7070/api/districts";
  const langUrl = "http://localhost:7070/api/languages";

  useEffect(() => {
    loadEmployees();
    axios.get(countryUrl).then((res) => setCountries(res.data));
    axios.get(stateUrl).then((res) => setStates(res.data));
    axios.get(districtUrl).then((res) => setDistricts(res.data));
    axios.get(langUrl).then((res) => setLangs(res.data));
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

  const loadEmployees = () => {
    axios.get(empUrl).then((res) => setEmployees(res.data));
  };

  const resetForm = () => {
    setName("");
    setEmail("");
    setMobile("");
    setGender("Male");
    setCountryId("");
    setStateId("");
    setDistrictId("");
    setLanguages([]);
    setEditId(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !mobile || !countryId || !stateId || !districtId)
      return;

    const payload = {
      name,
      email,
      mobile,
      countryId,
      stateId,
      districtId,
      gender,
      languages,
    };

    const request = editId
      ? axios.put(`${empUrl}/${editId}`, payload)
      : axios.post(empUrl, payload);

    request
      .then(() => {
        showToast("success", `Employee ${editId ? "updated" : "added"}`);
        resetForm();
        loadEmployees();
      })
      .catch(() => showToast("error", "Operation failed"));
  };

  const handleEdit = (e: any) => {
    setEditId(e._id);
    setName(e.name);
    setEmail(e.email);
    setMobile(e.mobile);
    setGender(e.gender);
    setCountryId(e.countryId?._id || "");
    setStateId(e.stateId?._id || "");
    setDistrictId(e.districtId?._id || "");
    setLanguages(e.languages?.map((l: any) => l._id) || []);
  };

  const handleDelete = (id: string) => {
    Swal.fire({
      title: "Delete employee?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) {
        axios.delete(`${empUrl}/${id}`).then(() => {
          showToast("success", "Employee deleted");
          loadEmployees();
        });
      }
    });
  };

  const toggleLanguage = (langId: string) => {
    setLanguages((prev) =>
      prev.includes(langId)
        ? prev.filter((id) => id !== langId)
        : [...prev, langId]
    );
  };

  return (
    <div className="container mt-4">
      <h2 className="mb-4">Manage Employee</h2>
      <form
        className="p-3 border rounded shadow-sm bg-light"
        onSubmit={handleSave}
      >
        {/* Row 1 */}
        <div className="row mb-3">
          <div className="col">
            <input
              type="text"
              placeholder="Enter Name"
              className="form-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="col">
            <input
              type="email"
              placeholder="Enter Email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="col">
            <input
              type="text"
              placeholder="Enter Mobile"
              className="form-control"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
            />
          </div>
        </div>

        {/* Row 2 */}
        <div className="row mb-3">
          <div className="col">
            <select
              className="form-control"
              value={countryId}
              onChange={(e) => setCountryId(e.target.value)}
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
            >
              <option value="">Select State</option>
              {states
                .filter((s) => s.countryId._id === countryId)
                .map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name}
                  </option>
                ))}
            </select>
          </div>
          <div className="col">
            <select
              className="form-control"
              value={districtId}
              onChange={(e) => setDistrictId(e.target.value)}
            >
              <option value="">Select District</option>
              {districts
                .filter((d) => d.stateId._id === stateId)
                .map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name}
                  </option>
                ))}
            </select>
          </div>
        </div>

        {/* Row 3 */}
        <div className="row mb-3">
          <div className="col-md-4">
            <label className="form-label d-block">Gender</label>
            {["Male", "Female", "Other"].map((g) => (
              <div className="form-check form-check-inline" key={g}>
                <input
                  type="radio"
                  name="gender"
                  value={g}
                  checked={gender === g}
                  onChange={(e) => setGender(e.target.value)}
                  className="form-check-input"
                />
                <label className="form-check-label">{g}</label>
              </div>
            ))}
          </div>

          <div className="col-md-4">
            <label className="form-label d-block">Languages</label>
            {langs.map((lang) => (
              <div className="form-check form-check-inline" key={lang._id}>
                <input
                  type="checkbox"
                  checked={languages.includes(lang._id)}
                  onChange={() => toggleLanguage(lang._id)}
                  className="form-check-input"
                />
                <label className="form-check-label">{lang.name}</label>
              </div>
            ))}
          </div>

          <div className="col-md-4 d-flex align-items-end justify-content-end">
            <button type="submit" className="btn btn-primary w-100">
              {editId ? "Update Employee" : "Add Employee"}
            </button>
          </div>
        </div>
      </form>

      {/* Employee Table */}
      <table className="table table-bordered table-striped mt-4">
        <thead>
          <tr>
            <th>Id</th>
            <th>Name</th>
            <th>Email</th>
            <th>Mobile</th>
            <th>Country</th>
            <th>State</th>
            <th>District</th>
            <th>Gender</th>
            <th>Languages</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((e, i) => (
            <tr key={e._id}>
              <td>{i + 1}</td>
              <td>{e.name}</td>
              <td>{e.email}</td>
              <td>{e.mobile}</td>
              <td>{e.countryId?.name}</td>
              <td>{e.stateId?.name}</td>
              <td>{e.districtId?.name}</td>
              <td>{e.gender}</td>
              <td>{e.languages?.map((l: any) => l.name).join(", ")}</td>
              <td>
                <button
                  className="btn btn-sm btn-warning me-2"
                  onClick={() => handleEdit(e)}
                >
                  Edit
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => handleDelete(e._id)}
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

export default CheckBox;
