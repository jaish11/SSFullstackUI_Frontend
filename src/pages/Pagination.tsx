import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "react-bootstrap-icons";
import axios from "axios";
import Swal from "sweetalert2";

interface Student {
  _id: string;
  name: string;
  email: string;
  mobile: string;
  countryId: { _id: string; name: string };
  stateId: { _id: string; name: string; countryId: any };
  districtId: { _id: string; name: string; stateId: any };
}

function Pagination() {
  const [students, setStudents] = useState<Student[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(3);

  const [countries, setCountries] = useState<any[]>([]);
  const [states, setStates] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);

  const [editingStudent, setEditingStudent] = useState<any>(null);

  const apiUrl = "http://localhost:7070/api/students";
  const countryUrl = "http://localhost:7070/api/countries";
  const stateUrl = "http://localhost:7070/api/states";
  const districtUrl = "http://localhost:7070/api/districts";

  // Load students
  const loadStudents = async () => {
    try {
      const res = await axios.get(apiUrl);
      setStudents(res.data);
    } catch (err) {
      console.error("Failed to load students", err);
    }
  };

  const loadDropdowns = async () => {
    try {
      const [cRes, sRes, dRes] = await Promise.all([
        axios.get(countryUrl),
        axios.get(stateUrl),
        axios.get(districtUrl),
      ]);
      setCountries(cRes.data);
      setStates(sRes.data);
      setDistricts(dRes.data);
    } catch (err) {
      console.error("Failed to load dropdowns", err);
    }
  };

  useEffect(() => {
    loadStudents();
    loadDropdowns();
  }, []);

  // Delete student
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
        axios.delete(`${apiUrl}/${id}`).then(() => {
          Swal.fire("Deleted!", "Student deleted.", "success");
          loadStudents();
        });
      }
    });
  };

  // Edit student
  const handleEdit = (student: any) => {
    setEditingStudent(student);
  };

  // Update student
  const handleUpdate = () => {
    if (!editingStudent) return;

    const payload = {
      ...editingStudent,
      countryId: editingStudent.countryId?._id || editingStudent.countryId,
      stateId: editingStudent.stateId?._id || editingStudent.stateId,
      districtId: editingStudent.districtId?._id || editingStudent.districtId,
    };

    axios
      .put(`${apiUrl}/${editingStudent._id}`, payload)
      .then(() => {
        Swal.fire("Success", "Student updated successfully", "success");
        setEditingStudent(null);
        loadStudents();
      })
      .catch(() => Swal.fire("Error", "Update failed", "error"));
  };

  // Pagination logic
  const totalPages = Math.ceil(students.length / rowsPerPage);
  const displayedStudents = students.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  return (
    <div className="container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Manage Students</h2>
        <div className="d-flex align-items-center gap-2">
          <label className="mb-0 fw-semibold">Rows per page:</label>
          <select
            className="form-select form-select-sm w-auto"
            value={rowsPerPage}
            onChange={(e) => {
              setRowsPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
          >
            <option value={3}>3</option>
            <option value={6}>6</option>
            <option value={9}>9</option>
          </select>
        </div>
      </div>

      <div className="row mb-3">
        <table className="table table-bordered table-striped align-middle">
          <thead className="table-dark">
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
            {displayedStudents.map((student) => (
              <tr key={student._id}>
                <td>{student.name}</td>
                <td>{student.email}</td>
                <td>{student.mobile}</td>
                <td>{student.countryId?.name}</td>
                <td>{student.stateId?.name}</td>
                <td>{student.districtId?.name}</td>
                <td className="d-flex gap-2">
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => handleEdit(student)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(student._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {displayedStudents.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center">
                  No students found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      <div className="d-flex justify-content-between align-items-center mt-4">
        <div className="flex-grow-1 d-flex justify-content-center">
          <nav>
            <ul className="pagination pagination-sm mb-0">
              <li
                className={`page-item ${currentPage === 1 ? "disabled" : ""}`}
              >
                <button
                  className="page-link"
                  onClick={() => handlePageChange(currentPage - 1)}
                >
                  <ChevronLeft size={16} />
                </button>
              </li>

              {[...Array(totalPages)].map((_, i) => (
                <li
                  key={i + 1}
                  className={`page-item ${
                    currentPage === i + 1 ? "active" : ""
                  }`}
                >
                  <button
                    className="page-link"
                    onClick={() => handlePageChange(i + 1)}
                  >
                    {i + 1}
                  </button>
                </li>
              ))}

              <li
                className={`page-item ${
                  currentPage === totalPages ? "disabled" : ""
                }`}
              >
                <button
                  className="page-link"
                  onClick={() => handlePageChange(currentPage + 1)}
                >
                  <ChevronRight size={16} />
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </div>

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
    </div>
  );
}

export default Pagination;
