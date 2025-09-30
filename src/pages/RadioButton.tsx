import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";

function RadioButton() {
  const [students, setStudents] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [gender, setGender] = useState("Male");

  const [countries, setCountries] = useState<any[]>([]);
  const [states, setStates] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);

  const [countryId, setCountryId] = useState("");
  const [stateId, setStateId] = useState("");
  const [districtId, setDistrictId] = useState("");

  const [editId, setEditId] = useState<string | null>(null);

  const studentUrl = "http://localhost:7070/api/students";
  const countryUrl = "http://localhost:7070/api/countries";
  const stateUrl = "http://localhost:7070/api/states";
  const districtUrl = "http://localhost:7070/api/districts";

  useEffect(() => {
    loadStudents();
    loadCountries();
    loadStates();
    loadDistricts();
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

  const loadStudents = () => {
    axios
      .get(studentUrl)
      .then((res) => setStudents(res.data))
      .catch(() => showToast("error", "Failed to load students"));
  };

  const loadCountries = () => {
    axios.get(countryUrl).then((res) => setCountries(res.data));
  };
  const loadStates = () => {
    axios.get(stateUrl).then((res) => setStates(res.data));
  };
  const loadDistricts = () => {
    axios.get(districtUrl).then((res) => setDistricts(res.data));
  };

  const resetForm = () => {
    setName("");
    setEmail("");
    setMobile("");
    setGender("Male");
    setCountryId("");
    setStateId("");
    setDistrictId("");
    setEditId(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !name ||
      !email ||
      !mobile ||
      !countryId ||
      !stateId ||
      !districtId ||
      !gender
    )
      return;

    const payload = {
      name,
      email,
      mobile,
      countryId,
      stateId,
      districtId,
      gender,
    };

    const request = editId
      ? axios.put(`${studentUrl}/${editId}`, payload)
      : axios.post(studentUrl, payload);

    request
      .then(() => {
        showToast("success", `Student ${editId ? "updated" : "added"}`);
        resetForm();
        loadStudents();
      })
      .catch(() => showToast("error", "Operation failed"));
  };

  const handleEdit = (s: any) => {
    setEditId(s._id);
    setName(s.name);
    setEmail(s.email);
    setMobile(s.mobile);
    setGender(s.gender);
    setCountryId(s.countryId?._id || "");
    setStateId(s.stateId?._id || "");
    setDistrictId(s.districtId?._id || "");
  };

  const handleDelete = (id: string) => {
    Swal.fire({
      title: "Delete student?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) {
        axios.delete(`${studentUrl}/${id}`).then(() => {
          showToast("success", "Student deleted");
          loadStudents();
        });
      }
    });
  };

  return (
    <div className="container">
      <h2>Manage Student</h2>
      <form onSubmit={handleSave}>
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
              type="text"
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
              required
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

        <div className="row mb-3">
          <div className="col">
            Gender:&nbsp;
            <input
              type="radio"
              name="gender"
              value="Male"
              checked={gender === "Male"}
              onChange={(e) => setGender(e.target.value)}
            />{" "}
            Male
            <input
              type="radio"
              name="gender"
              value="Female"
              checked={gender === "Female"}
              onChange={(e) => setGender(e.target.value)}
            />{" "}
            Female
            <input
              type="radio"
              name="gender"
              value="Other"
              checked={gender === "Other"}
              onChange={(e) => setGender(e.target.value)}
            />{" "}
            Other
          </div>
        </div>

        <div className="row mb-3">
          <div className="col">
            <button type="submit" className="btn btn-primary">
              {editId ? "Update Student" : "Add Student"}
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
            <th>Country</th>
            <th>State</th>
            <th>District</th>
            <th>Gender</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.map((s, i) => (
            <tr key={s._id}>
              <td>{i + 1}</td>
              <td>{s.name}</td>
              <td>{s.email}</td>
              <td>{s.mobile}</td>
              <td>{s.countryId?.name || "-"}</td>
              <td>{s.stateId?.name || "-"}</td>
              <td>{s.districtId?.name || "-"}</td>
              <td>{s.gender}</td>
              <td>
                <button
                  className="btn btn-warning btn-sm me-2"
                  onClick={() => handleEdit(s)}
                >
                  Edit
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(s._id)}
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

export default RadioButton;