import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api_Routes } from "../../tools/api_Routes";
import { Helper } from "../../tools/Helper";
import { IoMdAdd } from "react-icons/io";
import { Alert, FormControl, InputLabel, MenuItem, OutlinedInput, Select, Snackbar } from "@mui/material";
import axios from "axios";
import { FiAlertCircle, FiDownload, FiPlus, FiTrash } from "react-icons/fi";
import { FaFileAlt } from "react-icons/fa";
import { useSelector } from "react-redux"; // استيراد useSelector من Redux

const GroupDetails = () => {
  const { id, title } = useParams();
  const [users, setUsers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingAllUsers, setLoadingAllUsers] = useState(false);
  const [addingUser, setAddingUser] = useState(false);
  const [error, setError] = useState(null);
  const [errorAdd, setAddError] = useState(null);
  const [showSelectUsers, setShowSelectUsers] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const language = useSelector((state) => state.language.language) || "en"; // جلب اللغة من Redux

  // النصوص حسب اللغة
  const translations = {
    en: {
      fetchError: "Failed to fetch users. Please try again later.",
      addError: "Failed to add user. Please try again later.",
      addUserButton: "Add User",
      confirmButton: "Confirm",
      cancelButton: "Cancel",
    },
    ar: {
      fetchError: "فشل في جلب المستخدمين. حاول مرة أخرى لاحقًا.",
      addError: "فشل في إضافة المستخدم. حاول مرة أخرى لاحقًا.",
      addUserButton: "إضافة مستخدم",
      confirmButton: "تأكيد",
      cancelButton: "إلغاء",
    },
  };

  const t = translations[language]; // تحديد النصوص بناءً على اللغة

  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);
      const { response } = await Helper.Get({
        url: `${api_Routes.Groups.user}/${id}`,
        hasToken: true,
      });
      setUsers(response);
      const userId = parseInt(localStorage.getItem("user_id"), 10);
      const user = response.find((u) => u.id === userId && u.roleType === "ADMIN");

      // تحديث حالة isAdmin بناءً على وجود المدير
      setIsAdmin(!!user);
    } catch (err) {
      handleError(t.fetchError); // استخدام النصوص بناءً على اللغة
    } finally {
      setLoadingUsers(false);
    }
  };

  // Fetch All Users
  const fetchAllUsers = async () => {
    try {
      setLoadingAllUsers(true);
      const { response } = await Helper.Get({
        url: api_Routes.User.allUser,
        hasToken: true,
      });
      setAllUsers(response);
    } catch (err) {
      handleError(t.fetchError); // استخدام النصوص بناءً على اللغة
    } finally {
      setLoadingAllUsers(false);
    }
  };

  // Add User to Group
  const addUser = async (memberId) => {
    try {
      setAddingUser(true);
      const { response, message } = await Helper.Post({
        url: api_Routes.User.AddUser,
        hasToken: true,
        data: { memberId, groupId: id },
      });

      if (response) {
        await fetchUsers();
        setAddingUser(false);
        setShowSelectUsers(false);
        setAddError(null);
        setSelectedUsers(null);
      } else {
        setAddingUser(false);
        setAddError(message || t.addError); // استخدام النصوص بناءً على اللغة
      }
    } catch (err) {
      console.error("Error adding user:", err);
      setAddError(t.addError); // استخدام النصوص بناءً على اللغة
    }
  };

  const handleError = (message) => {
    setError(message);
    setTimeout(() => setError(null), 3000);
  };

  useEffect(() => {
    fetchUsers();
    fetchAllUsers();
  }, [id]);

  return (
    <div className="relative rounded-lg mx-auto bg-gray-50 shadow-lg">
      <Header title={title} />
      <UsersSection
        users={users}
        loading={loadingUsers}
        error={error}
        isAdmin={isAdmin}
        groupId={id}
        onAddUser={() => setShowSelectUsers(true)}
        addUserButton={t.addUserButton} // تمرير النصوص
      />
      {showSelectUsers && (
        <AddUserModal
          allUsers={allUsers}
          loading={addingUser}
          selectedUsers={selectedUsers}
          setSelectedUsers={setSelectedUsers}
          onClose={() => setShowSelectUsers(false)}
          onConfirm={() => addUser(selectedUsers)}
          error={errorAdd}
          confirmButton={t.confirmButton} // تمرير النصوص
          cancelButton={t.cancelButton} // تمرير النصوص
        />
      )}
      <FilesSection isAdmin={isAdmin} />
    </div>
  );
};


const Header = ({ title }) => (
  <div className="flex flex-col items-center">
    <h2 className="mt-4 text-2xl font-bold text-gray-800">{title}</h2>
  </div>
);

const UsersSection = ({ users, loading, error, onAddUser, isAdmin, groupId }) => {
  // جلب اللغة من Redux
  const language = useSelector((state) => state.language.language) || "en";

  // النصوص بناءً على اللغة
  const texts = {
    en: {
      title: "Users",
      noUsersMessage: "No users found in this group.",
      addUserButton: "Add User",
    },
    ar: {
      title: "المستخدمون",
      noUsersMessage: "لا يوجد مستخدمون في هذه المجموعة.",
      addUserButton: "إضافة مستخدم",
    },
  };

  const currentText = texts[language] || texts["en"]; // تحديد النصوص بناءً على اللغة

  return (
    <div className="mt-8 p-6 bg-white rounded-lg shadow-md relative">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">{currentText.title}</h3>
      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : users.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {users.map((user) => (
            <UserCard key={user.id} user={user} isAdmin={isAdmin} groupId={groupId} language={language}/>
          ))}
        </div>
      ) : (
        <p className="text-gray-600">{currentText.noUsersMessage}</p>
      )}

      {isAdmin && <AddButton onClick={onAddUser}>{currentText.addUserButton}</AddButton>}
    </div>
  );
};

const AddUserModal = ({
  allUsers,
  loading,
  selectedUsers,
  setSelectedUsers,
  onClose,
  onConfirm,
  error, // Added error prop
}) => (
  <div className="fixed inset-0 bg-gray-800 bg-opacity-50 flex items-center justify-center z-50">
    <div className="bg-white rounded-lg p-6 shadow-lg max-w-md w-full">
      <h4 className="text-xl font-semibold text-gray-800 mb-4 text-center">Select a User</h4>

      {/* Error Section */}
      {error && (
        <div className="bg-red-100 text-red-700 px-4 py-2 mb-4 rounded-md text-sm border border-red-300">
          {error}
        </div>
      )}

      {/* Select Dropdown */}
      <FormControl sx={{ m: 1, width: "100%" }}>
        <InputLabel id="select-user-label">Select User</InputLabel>
        <Select
          labelId="select-user-label"
          id="select-user"
          value={selectedUsers}
          onChange={(e) => setSelectedUsers(e.target.value)}
          input={<OutlinedInput label="Select User" />}
          MenuProps={{
            PaperProps: { style: { maxHeight: 200, width: 250 } },
          }}
        >
          {allUsers.map((user) => (
            <MenuItem key={user.id} value={user.id}>
              {user.fullName}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {/* Buttons */}
      <div className="flex justify-between items-center mt-6">
        <button
          onClick={onClose}
          className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg shadow hover:bg-gray-400 transition"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          disabled={loading}
          className={`px-4 py-2 rounded-lg shadow transition ${loading ? "bg-gray-400 cursor-not-allowed" : "bg-blue-500 text-white hover:bg-blue-600"
            }`}
        >
          {loading ? "Processing..." : "Confirm"}
        </button>
      </div>
    </div>
  </div>
);



const FilesSection = ({ isAdmin }) => {
  const language = useSelector((state) => state.language.language) || "en";
  const [files, setFiles] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [errorCheckOut, setErrorCheckOut] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [newFile, setNewFile] = useState(null);
  const [fileIdForCheckOut, setFileIdForCheckOut] = useState(null);
  const [addFileModal, setAddFileModal] = useState(false);
  const { id, title } = useParams();
  const [addFileData, setAddFileData] = useState({ name: "", filePath: null, groupId: id });
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState("");
  const fetchFiles = async () => {
    setLoading(true);
    try {
      const { response } = await Helper.Get({
        url: `${api_Routes.File.GetAllfile}?groupId=${id}`,
        hasToken: true,
      });
      setFiles(response);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch files. Please try again later.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchFiles();
  }, []);

  const handleFileSelection = (fileId) => {
    setSelectedFiles((prevSelectedFiles) =>
      prevSelectedFiles.includes(fileId)
        ? prevSelectedFiles.filter((id) => id !== fileId) // Remove if already selected
        : [...prevSelectedFiles, fileId] // Add if not already selected
    );
  };
  const handleUpdate = async (fileId, newStatus) => {
    try {
      // Define the API endpoint with query parameters
      const url = `http://localhost:8080/file/updateFile?fileId=${encodeURIComponent(fileId)}&requestStatus=${encodeURIComponent(newStatus)}&groupId=${encodeURIComponent(id)}`;

      // Make the GET request
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to update file status.");
      }

      const data = await response.json();
      console.log("Status updated successfully:", data);

      fetchFiles();
    } catch (error) {
      console.error("Error updating file status:", error);
    }
  };
  const handleSendSelectedFiles = async () => {
    try {
      setLoading(true);
      const { response, message } = await Helper.Post({
        url: `http://localhost:8080/file/inCheckFiles`,
        hasToken: true,
        data: {
          fileIds: selectedFiles,
        },
      });
      if (response) {
        fetchFiles();
        setError(null);
        setSelectedFiles([]);
      } else {
        setError(message || "Failed to send selected files. Please try again.");
      }
    } catch (err) {
      console.error("Failed to send selected files:", err);
      setError("Failed to send selected files. Please try again.");
    } finally {
      setLoading(false);
    }
  };
  const handleCheckOut = async () => {
    const formData = new FormData();
    formData.append("fileId", fileIdForCheckOut);
    formData.append("newFile", newFile);

    try {
      setLoading(true);
      const response = await fetch("http://localhost:8080/file/outCheckFile", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: formData,
      });
      if (!response.ok) {
        setErrorCheckOut('An error occurred: File name and extension must match the reserved file.')
        throw new Error("Failed to send file.");
      }
      fetchFiles();

      console.log("File sent successfully!");
      setShowModal(false);
    } catch (err) {
      console.error("Error sending file:", err);
      setErrorCheckOut('An error occurred: File name and extension must match the reserved file.')
    } finally {
      setLoading(false);
    }
  };
  const handleFileDownload = async (id, name) => {
    try {
      const url = `http://localhost:8080/file/download/${id}`;

      const response = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to download file.");
      }
      fetchFiles();

      const blob = await response.blob();

      const downloadUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = downloadUrl;

      link.download = `${name}`;
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(downloadUrl);

      console.log("File downloaded successfully!");
    } catch (error) {
      console.error("Error downloading file:", error);
    }
  };
  const getFileExtension = (filePath) => {
    // Use regex to extract extension after the last dot
    const match = filePath.match(/\.([0-9a-z]+)$/i);
    return match ? match[1] : ""; // Return the extension or an empty string
  };
  const getFileName = (filePath) => {
    // Use regex to extract the filename after the last slash
    const match = filePath.match(/[^/\\]+$/); // Matches the part after the last '/' or '\'
    return match ? match[0] : ""; // Return the filename or an empty string
  };

  const handleFileDelete = async (fileId) => {
    try {
      // Construct the API URL with query parameters
      const url = `http://localhost:8080/file/deleteFile?fileId=${fileId}&groupId=${id}`;

      const response = await fetch(url, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to delete file.");
      }


      fetchFiles();
    } catch (error) {
      console.error("Error deleting file:", error);
    }
  };
  const handleAddFile = async () => {
    const formData = new FormData();
    formData.append("name", addFileData.name);
    formData.append("filePath", addFileData.filePath);
    formData.append("groupId", id);

    try {
      setLoading(true);
      const response = await fetch("http://localhost:8080/file/addFile", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: formData,
      });
      if (!response.ok) {
        throw new Error("Failed to add file.");
      }
      console.log("File added successfully!");
      setAddFileModal(false);
      setMessage("File added successfully!");
      setSuccess(true);
      setAddFileData([])
      fetchFiles();
    } catch (err) {
      console.error("Error adding file:", err);
      setError("Failed to add file. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSnackbarClose = () => {
    setSuccess(false);
    setError("");
  };
  if (loading) {
    return language === "en" ? "Loading files..." : "جاري تحميل الملفات...";
  }

  return (
    <div className="mt-8 p-6 bg-white rounded-lg shadow-md">
      <Snackbar
        open={success}
        autoHideDuration={3000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        sx={{ marginTop: "55px" }}
      >
        <Alert
          onClose={handleSnackbarClose}
          severity="success"
          sx={{
            width: "100%",
            backgroundColor: "#28a745",
            color: "white",
            fontWeight: "bold",
            "& .MuiAlert-icon": {
              color: "#ffffff",
            },
          }}
        >
          {isAdmin ? "File added successfully!" : "File added successfully waiting approve!"}

        </Alert>
      </Snackbar>


      <h3 className="text-xl font-semibold text-gray-800 mb-4">{language === "en" ? "Files" : "الملفات"}</h3>
      {error && <div className="text-red-500 mb-2">Error: {error}</div>}
      <button
        onClick={() => setAddFileModal(true)}
        className="flex items-center px-4 py-2 rounded bg-primary mb-2 text-white font-semibold shadow  transition"
      >
        <FiPlus className="mr-2" /> {language === "en" ? "Add File" : "إضافة ملف"}
      </button>
      {showModal && (
        <div className="fixed inset-0 bg-gray-800 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 shadow-lg max-w-md w-full">
            <h4 className="text-xl font-semibold text-gray-800 mb-4 text-center">
              {language === "en" ? "Check Out File" : "تفقد الملف"}
            </h4>
            <div className="mb-4">
              <label className="block text-sm font-semibold text-gray-700">
                {language === "en" ? "Upload New File" : "رفع ملف جديد"}

              </label>
              {/* Error Section */}
              {errorCheckOut && (
                <div className="text-red-500 text-sm mb-4">{errorCheckOut}</div>
              )}
              <input
                type="file"
                onChange={(e) => setNewFile(e.target.files[0])}
                className="mt-2 block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer"
              />
            </div>
            <div className="flex justify-end space-x-4">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg shadow hover:bg-gray-400"
              >
                {language === "en" ? "Cancel" : "إلغاء"}
              </button>
              <button
                onClick={handleCheckOut}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg shadow hover:bg-blue-600"
              >
                {language === "en" ? "Submit" : "إرسال"}
              </button>
            </div>

          </div>
        </div>
      )}

      <ul className="space-y-4">

        {files.map((file) => (
            file.requestStatus && (

         <li
            key={file.id}
            className="flex justify-between items-center p-4 bg-gray-50 rounded-lg shadow"
          >
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={selectedFiles.includes(file.id)}
                onChange={() => handleFileSelection(file.id)}
                className="mr-4"
              />
              <a
                href={file.filePath}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-700 hover:underline"
              >
                {file.name}
              </a>
            </div>
            <div className="flex items-center space-x-4">

              {isAdmin && <select
                value={file.requestStatus}
                onChange={(e) => handleUpdate(file.id, e.target.value)}
                className={`px-2 py-1 rounded text-sm font-semibold 
                  
                  }`}
              >
                <option value="PENDING">
                  {language === "en" ? "PENDING" : "قيد الانتظار"}
                </option>
                <option value="APPROVED">
                  {language === "en" ? "APPROVED" : "موافق عليه"}
                </option>

              </select>}
              <span
                className={`px-2 py-1 rounded text-sm font-semibold ${file.fileStatus === "FREE"
                  ? "bg-green-100 text-green-600"
                  : "bg-yellow-100 text-yellow-600"
                  }`}
              >
                {file.fileStatus}
              </span>
              {(file.fileStatus === "IN_USE" && file.reservedByUserId == localStorage.getItem('user_id')) && (
                <button
                  onClick={() => {
                    setShowModal(true);
                    setFileIdForCheckOut(file.id);
                  }}
                  className="px-4 py-2 rounded bg-green-500 text-white font-semibold shadow hover:bg-green-600 transition"
                >
                  {language === "en" ? "Check Out" : "تفقد"}
                </button>

              )}
              {(file.fileStatus === "RESERVED" && file.reservedByUserId == localStorage.getItem('user_id')) && (
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => handleFileDownload(file.id, getFileName(file.filePath))}
                    className="px-4 py-2 rounded bg-blue-500 text-white font-semibold shadow hover:bg-blue-600 transition flex items-center"
                  >
                    <FiDownload className="mr-2" />                 {language === "en" ? "Download" : "تحميل"}


                  </button>


                </div>
              )}
              {isAdmin && <button
                onClick={() => handleFileDelete(file.id)} // Provide fileId and groupId
                className="px-4 py-2 rounded bg-red-500 text-white font-semibold shadow hover:bg-red-600 transition flex items-center"
              >
                <FiTrash className="mr-2" /> {language === "en" ? "Delete" : "حذف"}
              </button>}
              <div className="relative group">
                <Link
                  to={`/report/${file.id}`}
                  className="text-yellow-500 hover:text-yellow-600 transition flex items-center"
                >
                  <FiAlertCircle className="text-xl" />
                </Link>
                <span className="absolute left-0 bottom-full mb-2 px-2 py-1 text-sm text-white bg-black rounded opacity-0 group-hover:opacity-100 transition-opacity">
                  {language === "en" ? "Report" : "تقرير"}
                </span>

              </div>


            </div>
          </li>
            )
        ))}
      </ul>
      <button
        onClick={handleSendSelectedFiles}
        disabled={selectedFiles.length === 0}
        className={`px-4 py-2 rounded bg-primary text-white font-semibold mt-4 shadow transition ${selectedFiles.length === 0 ? "opacity-50 cursor-not-allowed" : ""
          }`}
      >
        {language === "en" ? "Send Selected Files" : "إرسال الملفات المحددة"}
      </button>


      {addFileModal && (
        <div className="fixed inset-0 bg-gray-800 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 shadow-lg max-w-md w-full">
            <h4 className="text-xl font-semibold text-gray-800 mb-4 text-center">
              {language === "en" ? "Add New File" : "إضافة ملف جديد"}
            </h4>
            <div className="mb-4">
              <label className="block text-sm font-semibold text-gray-700">
                {language === "en" ? "File Name" : "اسم الملف"}
              </label>
              <input
                type="text"
                value={addFileData.name}
                onChange={(e) => setAddFileData({ ...addFileData, name: e.target.value })}
                className="mt-2 block w-full text-sm text-gray-900 border border-gray-300 rounded-lg"
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-semibold text-gray-700">
                {language === "en" ? "File Upload" : "رفع الملف"}
              </label>
              <input
                type="file"
                onChange={(e) => setAddFileData({ ...addFileData, filePath: e.target.files[0] })}
                className="mt-2 block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer"
              />
            </div>
            <div className="flex justify-end space-x-4">
              <button
                onClick={() => setAddFileModal(false)}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg shadow hover:bg-gray-400"
              >
                {language === "en" ? "Cancel" : "إلغاء"}
              </button>
              <button
                onClick={handleAddFile}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg shadow hover:bg-blue-600"
              >
                {language === "en" ? "Submit" : "إرسال"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};









const Loader = () => (
  <div className="flex justify-center">
    <div className="loader animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
  </div>
);

const ErrorMessage = ({ message }) => (
  <p className="text-red-600">{message}</p>
);

const AddButton = ({ onClick }) => (
  <button
    onClick={onClick}
    className="absolute top-4 right-4 bg-primary text-white p-3 rounded-full shadow-lg transition flex items-center justify-center"
    title="Add User"
  >
    <IoMdAdd className="text-2xl" />
  </button>
);

const UserCard = ({ user, isAdmin, groupId,language }) => (

  <div className="relative flex items-center bg-gray-100 p-4 rounded-lg shadow hover:shadow-lg transition transform hover:scale-105">
    {isAdmin && <Link to={`/report-user/${groupId}/${user.id}`} >
      <div className="relative flex-shrink-0 group">
        <FaFileAlt className="text-blue-500 h-6 w-6" />

        {/* Report Tooltip */}
        <span className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 bg-black font-bold text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                 {language === "en" ? "Report" : "تقرير"}

        </span>
      </div>
    </Link>}
    <div className="ml-4">
      <h4 className="text-lg font-semibold text-gray-800 flex items-center">
        {user.fullName}
      </h4>
      <p className="text-sm text-gray-500">{user.roleType}</p>
    </div>
  </div >
);

export default GroupDetails;
