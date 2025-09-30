import { useEffect, useState } from "react";
import Select, { type MultiValue } from "react-select";
import axios from "axios";
import Swal from "sweetalert2";

function MultiselectDropdown() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [gender, setGender] = useState("Male");

  const [countries, setCountries] = useState<any[]>([]);
  const [states, setStates] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [languages, setLanguages] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);

  const [selectedCountry, setSelectedCountry] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedLanguages, setSelectedLanguages] = useState<MultiValue<any>>(
    []
  );

  const [editId, setEditId] = useState<string | null>(null);

  const baseUrl = "http://localhost:7070/api";

  // Load dropdowns + employees
  useEffect(() => {
    axios.get(`${baseUrl}/countries`).then((res) => setCountries(res.data));
    axios.get(`${baseUrl}/states`).then((res) => setStates(res.data));
    axios.get(`${baseUrl}/districts`).then((res) => setDistricts(res.data));
    axios
      .get(`${baseUrl}/languages`)
      .then((res) =>
        setLanguages(
          res.data.map((lang: any) => ({ value: lang._id, label: lang.name }))
        )
      );

    loadEmployees();
  }, []);

  const loadEmployees = () => {
    axios.get(`${baseUrl}/employees`).then((res) => setEmployees(res.data));
  };

  const resetForm = () => {
    setName("");
    setEmail("");
    setMobile("");
    setGender("Male");
    setSelectedCountry("");
    setSelectedState("");
    setSelectedDistrict("");
    setSelectedLanguages([]);
    setEditId(null);
  };

  // Save or update employee
  const handleSubmit = async (e: any) => {
    e.preventDefault();
    try {
      const payload = {
        name,
        email,
        mobile,
        gender,
        countryId: selectedCountry,
        stateId: selectedState,
        districtId: selectedDistrict,
        languages: selectedLanguages.map((l) => l.value),
      };

      if (editId) {
        await axios.put(`${baseUrl}/employees/${editId}`, payload);
        Swal.fire("Updated", "Employee updated successfully!", "success");
      } else {
        await axios.post(`${baseUrl}/employees`, payload);
        Swal.fire("Success", "Employee added successfully!", "success");
      }

      resetForm();
      loadEmployees();
    } catch (err: any) {
      Swal.fire(
        "Error",
        err.response?.data?.error || "Something went wrong!",
        "error"
      );
    }
  };

  // Edit employee
  const handleEdit = (emp: any) => {
    setEditId(emp._id);
    setName(emp.name);
    setEmail(emp.email);
    setMobile(emp.mobile);
    setGender(emp.gender);
    setSelectedCountry(emp.countryId?._id || "");
    setSelectedState(emp.stateId?._id || "");
    setSelectedDistrict(emp.districtId?._id || "");
    setSelectedLanguages(
      emp.languages?.map((l: any) => ({ value: l._id, label: l.name })) || []
    );
  };

  // Delete employee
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
        axios.delete(`${baseUrl}/employees/${id}`).then(() => {
          Swal.fire("Deleted!", "Employee deleted successfully", "success");
          loadEmployees();
        });
      }
    });
  };

  return (
    <div className="container mt-4">
      <h2 className="mb-4">Manage Employee</h2>
      <form
        className="p-3 border rounded shadow-sm bg-light"
        onSubmit={handleSubmit}
      >
        {/* Row 1 */}
        <div className="row mb-3">
          <div className="col">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter Name"
              className="form-control"
              required
            />
          </div>
          <div className="col">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter Email"
              className="form-control"
              required
            />
          </div>
          <div className="col">
            <input
              type="text"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="Enter Mobile"
              className="form-control"
              required
            />
          </div>
        </div>

        {/* Row 2 */}
        <div className="row mb-3">
          <div className="col">
            <select
              className="form-select"
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
              required
            >
              <option value="">Select Country</option>
              {countries.map((c: any) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="col">
            <select
              className="form-select"
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              required
            >
              <option value="">Select State</option>
              {states
                .filter((s: any) => s.countryId?._id === selectedCountry)
                .map((s: any) => (
                  <option key={s._id} value={s._id}>
                    {s.name}
                  </option>
                ))}
            </select>
          </div>
          <div className="col">
            <select
              className="form-select"
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              required
            >
              <option value="">Select District</option>
              {districts
                .filter((d: any) => d.stateId?._id === selectedState)
                .map((d: any) => (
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
              <div key={g} className="form-check form-check-inline">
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
            <label className="form-label">Languages</label>
            <Select
              options={languages}
              isMulti
              isSearchable
              value={selectedLanguages}
              onChange={(selected) => setSelectedLanguages(selected || [])}
              placeholder="Select languages..."
            />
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

export default MultiselectDropdown;
