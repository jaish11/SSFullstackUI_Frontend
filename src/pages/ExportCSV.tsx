// import { useState } from "react";

// function ExportCSV() {
//   const [students, setStudents] = useState([
//     { id: 1, name: "Paul", email: "paul@gmail.com", mobile: "9889799977", country: "India", state: "Punjab", district: "Mohali" },
//     { id: 2, name: "Anil", email: "anil@gmail.com", mobile: "9876543210", country: "India", state: "UP", district: "Lucknow" },
//     { id: 3, name: "Ravi", email: "ravi@gmail.com", mobile: "9123456789", country: "India", state: "Bihar", district: "Patna" },
//     { id: 4, name: "Neha", email: "neha@gmail.com", mobile: "9871112233", country: "India", state: "Delhi", district: "New Delhi" }
//   ]);

//   return (
//     <div className="container">
//       <div className="d-flex justify-content-between align-items-center mb-4">
//         <h2 className="mb-0">Manage Student</h2>
//         <button className="btn btn-outline-success btn-sm d-flex align-items-center gap-1 shadow-sm rounded-pill">
//         <i className="bi bi-download"></i> Export
//         </button>
//       </div>

//       <div className="row mb-3">
//         <table className="table table-bordered table-striped align-middle">
//           <thead className="table-dark">
//             <tr>
//               <th>Name</th>
//               <th>Email</th>
//               <th>Mobile</th>
//               <th>Country</th>
//               <th>State</th>
//               <th>District</th>
//               <th>Actions</th>
//             </tr>
//           </thead>
//           <tbody>
//             {students.map((student) => (
//               <tr key={student.id}>
//                 <td>{student.name}</td>
//                 <td>{student.email}</td>
//                 <td>{student.mobile}</td>
//                 <td>{student.country}</td>
//                 <td>{student.state}</td>
//                 <td>{student.district}</td>
//                 <td className="d-flex gap-2">
//                   <button className="btn btn-primary btn-sm">Edit</button>
//                   <button className="btn btn-danger btn-sm">Delete</button>
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// }

// export default ExportCSV;

import { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";

interface Student {
  _id: string;
  name: string;
  email: string;
  mobile: string;
  countryId?: { _id: string; name: string };
  stateId?: { _id: string; name: string; countryId: any };
  districtId?: { _id: string; name: string; stateId: any };
}

function ExportCSV() {
  const [students, setStudents] = useState<Student[]>([]);
  const [countries, setCountries] = useState<any[]>([]);
  const [states, setStates] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [editingStudent, setEditingStudent] = useState<any>(null);

  const apiUrl = "http://localhost:7070/api/students";
  const countryUrl = "http://localhost:7070/api/countries";
  const stateUrl = "http://localhost:7070/api/states";
  const districtUrl = "http://localhost:7070/api/districts";

  // Load data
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

  // Export CSV
  const handleExport = () => {
    if (students.length === 0) return;

    const headers = ["Name", "Email", "Mobile", "Country", "State", "District"];
    const rows = students.map((s) => [
      s.name,
      s.email,
      s.mobile,
      s.countryId?.name || "",
      s.stateId?.name || "",
      s.districtId?.name || "",
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "students.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Manage Students</h2>
        <button
          className="btn btn-outline-success btn-sm d-flex align-items-center gap-1 shadow-sm rounded-pill"
          onClick={handleExport}
        >
          <i className="bi bi-download"></i> Export
        </button>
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
            {students.map((student) => (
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
                    onClick={() => setEditingStudent(student)}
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
            {students.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center">
                  No students found
                </td>
              </tr>
            )}
          </tbody>
        </table>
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

export default ExportCSV;
