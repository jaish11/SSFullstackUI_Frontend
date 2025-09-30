import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";

function Searching() {
  const [students, setStudents] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [countryId, setCountryId] = useState("");
  const [stateId, setStateId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [addingStudent, setAddingStudent] = useState<any>(null);

  const [countries, setCountries] = useState<any[]>([]);
  const [states, setStates] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);

  const [editingStudent, setEditingStudent] = useState<any>(null);

  const studentUrl = "http://localhost:7070/api/students";
  const countryUrl = "http://localhost:7070/api/countries";
  const stateUrl = "http://localhost:7070/api/states";
  const districtUrl = "http://localhost:7070/api/districts";

  useEffect(() => {
    loadDropdowns();
    loadStudents();
  }, []);

  const loadDropdowns = () => {
    axios.get(countryUrl).then((res) => setCountries(res.data));
    axios.get(stateUrl).then((res) => setStates(res.data));
    axios.get(districtUrl).then((res) => setDistricts(res.data));
  };

  const loadStudents = () => {
    axios
      .get(studentUrl)
      .then((res) => setStudents(res.data))
      .catch(() => Swal.fire("Error", "Failed to load students", "error"));
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params: any = {};
    if (name) params.name = name;
    if (email) params.email = email;
    if (mobile) params.mobile = mobile;
    if (countryId) params.countryId = countryId;
    if (stateId) params.stateId = stateId;
    if (districtId) params.districtId = districtId;

    axios
      .get(`${studentUrl}/search`, { params })
      .then((res) => setStudents(res.data))
      .catch(() => Swal.fire("Error", "Search failed", "error"));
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
          Swal.fire("Deleted!", "Student deleted.", "success");
          loadStudents();
        });
      }
    });
  };

  const handleEdit = (student: any) => {
    const stateObj = states.find(
      (s) => s._id === student.stateId?._id || student.stateId
    );
    const districtObj = districts.find(
      (d) => d._id === student.districtId?._id || student.districtId
    );

    setEditingStudent({
      ...student,
      stateId: stateObj || null,
      districtId: districtObj || null,
    });
  };

  const handleUpdate = () => {
    if (!editingStudent) return;

    const payload = {
      ...editingStudent,
      countryId: editingStudent.countryId?._id || editingStudent.countryId,
      stateId: editingStudent.stateId?._id || editingStudent.stateId,
      districtId: editingStudent.districtId?._id || editingStudent.districtId,
    };

    axios
      .put(`${studentUrl}/${editingStudent._id}`, payload)
      .then(() => {
        Swal.fire("Success", "Student updated successfully", "success");
        setEditingStudent(null);
        loadStudents();
      })
      .catch(() => Swal.fire("Error", "Update failed", "error"));
  };

  return (
    <div className="container">
      <h2>Search Student</h2>
      <form onSubmit={handleSearch}>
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
              onChange={(e) => {
                setCountryId(e.target.value);
                setStateId(""); // reset state
                setDistrictId(""); // reset district
              }}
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
              onChange={(e) => {
                setStateId(e.target.value);
                setDistrictId(""); // reset district
              }}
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

        <div className="row mb-3 text-center">
          <div className="col">
            <button className="btn btn-primary">Advance Search</button>
            <button
              type="button"
              className="btn btn-success ms-2"
              onClick={() =>
                setAddingStudent({
                  name: "",
                  email: "",
                  mobile: "",
                  countryId: "",
                  stateId: "",
                  districtId: "",
                  gender: "Male",
                })
              }
            >
              Add Student
            </button>
          </div>
        </div>
      </form>

      <table className="table table-bordered table-striped">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Mobile</th>
            <th>Country</th>
            <th>State</th>
            <th>District</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.length > 0 ? (
            students.map((s, i) => (
              <tr key={s._id}>
                <td>{s.name}</td>
                <td>{s.email}</td>
                <td>{s.mobile}</td>
                <td>{s.countryId?.name || "-"}</td>
                <td>{s.stateId?.name || "-"}</td>
                <td>{s.districtId?.name || "-"}</td>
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
            ))
          ) : (
            <tr>
              <td colSpan={7} className="text-center">
                No students found
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Edit Modal */}
      {editingStudent && (
        <div
          className="modal d-block"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog">
            <div className="modal-content p-3">
              <h5>Edit Student</h5>

              {/* Name */}
              <input
                className="form-control mb-2"
                value={editingStudent.name}
                onChange={(e) =>
                  setEditingStudent({ ...editingStudent, name: e.target.value })
                }
                placeholder="Name"
              />

              {/* Email */}
              <input
                className="form-control mb-2"
                value={editingStudent.email}
                onChange={(e) =>
                  setEditingStudent({
                    ...editingStudent,
                    email: e.target.value,
                  })
                }
                placeholder="Email"
              />

              {/* Mobile */}
              <input
                className="form-control mb-2"
                value={editingStudent.mobile}
                onChange={(e) =>
                  setEditingStudent({
                    ...editingStudent,
                    mobile: e.target.value,
                  })
                }
                placeholder="Mobile"
              />

              {/* Country */}
              <select
                className="form-control mb-2"
                value={
                  editingStudent.countryId?._id ||
                  editingStudent.countryId ||
                  ""
                }
                onChange={(e) => {
                  const selectedCountry = countries.find(
                    (c) => c._id === e.target.value
                  );
                  setEditingStudent({
                    ...editingStudent,
                    countryId: selectedCountry,
                    stateId: null,
                    districtId: null,
                  });
                }}
              >
                <option value="">Select Country</option>
                {countries.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>

              {/* State */}
              <select
                className="form-control mb-2"
                value={
                  editingStudent.stateId?._id || editingStudent.stateId || ""
                }
                onChange={(e) => {
                  const selectedState = states.find(
                    (s) => s._id === e.target.value
                  );
                  setEditingStudent({
                    ...editingStudent,
                    stateId: selectedState,
                    districtId: null,
                  });
                }}
                disabled={!editingStudent.countryId}
              >
                <option value="">Select State</option>
                {states
                  .filter((s) => {
                    const cid =
                      editingStudent.countryId?._id || editingStudent.countryId;
                    return s.countryId._id === cid;
                  })
                  .map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name}
                    </option>
                  ))}
              </select>

              {/* District */}
              <select
                className="form-control mb-2"
                value={
                  editingStudent.districtId?._id ||
                  editingStudent.districtId ||
                  ""
                }
                onChange={(e) => {
                  const selectedDistrict = districts.find(
                    (d) => d._id === e.target.value
                  );
                  setEditingStudent({
                    ...editingStudent,
                    districtId: selectedDistrict,
                  });
                }}
                disabled={!editingStudent.stateId}
              >
                <option value="">Select District</option>
                {districts
                  .filter((d) => {
                    const sid =
                      editingStudent.stateId?._id || editingStudent.stateId;
                    return d.stateId._id === sid;
                  })
                  .map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name}
                    </option>
                  ))}
              </select>

              {/* Buttons */}
              <div className="d-flex justify-content-end gap-2">
                <button
                  className="btn btn-secondary"
                  onClick={() => setEditingStudent(null)}
                >
                  Cancel
                </button>
                <button className="btn btn-primary" onClick={handleUpdate}>
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Add Student Modal */}
      {addingStudent && (
        <div
          className="modal d-block"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog">
            <div className="modal-content p-3">
              <h5>Add Student</h5>

              {/* Name */}
              <input
                className="form-control mb-2"
                value={addingStudent.name}
                onChange={(e) =>
                  setAddingStudent({ ...addingStudent, name: e.target.value })
                }
                placeholder="Name"
              />

              {/* Email */}
              <input
                className="form-control mb-2"
                value={addingStudent.email}
                onChange={(e) =>
                  setAddingStudent({ ...addingStudent, email: e.target.value })
                }
                placeholder="Email"
              />

              {/* Mobile */}
              <input
                className="form-control mb-2"
                value={addingStudent.mobile}
                onChange={(e) =>
                  setAddingStudent({ ...addingStudent, mobile: e.target.value })
                }
                placeholder="Mobile"
              />

              {/* Country */}
              <select
                className="form-control mb-2"
                value={addingStudent.countryId}
                onChange={(e) =>
                  setAddingStudent({
                    ...addingStudent,
                    countryId: e.target.value,
                    stateId: "",
                    districtId: "",
                  })
                }
              >
                <option value="">Select Country</option>
                {countries.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>

              {/* State */}
              <select
                className="form-control mb-2"
                value={addingStudent.stateId}
                onChange={(e) =>
                  setAddingStudent({
                    ...addingStudent,
                    stateId: e.target.value,
                    districtId: "",
                  })
                }
                disabled={!addingStudent.countryId}
              >
                <option value="">Select State</option>
                {states
                  .filter(
                    (s) =>
                      (typeof s.countryId === "string"
                        ? s.countryId
                        : s.countryId?._id) === addingStudent.countryId
                  )
                  .map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name}
                    </option>
                  ))}
              </select>

              {/* District */}
              <select
                className="form-control mb-2"
                value={addingStudent.districtId}
                onChange={(e) =>
                  setAddingStudent({
                    ...addingStudent,
                    districtId: e.target.value,
                  })
                }
                disabled={!addingStudent.stateId}
              >
                <option value="">Select District</option>
                {districts
                  .filter(
                    (d) =>
                      (typeof d.stateId === "string"
                        ? d.stateId
                        : d.stateId?._id) === addingStudent.stateId
                  )
                  .map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name}
                    </option>
                  ))}
              </select>

              {/* Gender */}
              <div className="mb-2">
                <label className="me-2">Gender:</label>
                <input
                  type="radio"
                  name="gender"
                  value="Male"
                  checked={addingStudent.gender === "Male"}
                  onChange={(e) =>
                    setAddingStudent({
                      ...addingStudent,
                      gender: e.target.value,
                    })
                  }
                />{" "}
                Male
                <input
                  type="radio"
                  name="gender"
                  value="Female"
                  checked={addingStudent.gender === "Female"}
                  onChange={(e) =>
                    setAddingStudent({
                      ...addingStudent,
                      gender: e.target.value,
                    })
                  }
                  className="ms-2"
                />{" "}
                Female
                <input
                  type="radio"
                  name="gender"
                  value="Other"
                  checked={addingStudent.gender === "Other"}
                  onChange={(e) =>
                    setAddingStudent({
                      ...addingStudent,
                      gender: e.target.value,
                    })
                  }
                  className="ms-2"
                />{" "}
                Other
              </div>

              {/* Buttons */}
              <div className="d-flex justify-content-end gap-2">
                <button
                  className="btn btn-secondary"
                  onClick={() => setAddingStudent(null)}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-success"
                  onClick={() => {
                    const payload = {
                      name: addingStudent.name,
                      email: addingStudent.email,
                      mobile: addingStudent.mobile,
                      countryId: { _id: addingStudent.countryId },
                      stateId: { _id: addingStudent.stateId },
                      districtId: { _id: addingStudent.districtId },
                      gender: addingStudent.gender,
                    };

                    axios
                      .post(studentUrl, payload)
                      .then(() => {
                        Swal.fire(
                          "Success",
                          "Student added successfully",
                          "success"
                        );
                        setAddingStudent(null);
                        loadStudents();
                      })
                      .catch((err) => {
                        console.error(
                          "Add Student Error:",
                          err.response?.data || err.message
                        );
                        Swal.fire("Error", "Failed to add student", "error");
                      });
                  }}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Searching;
