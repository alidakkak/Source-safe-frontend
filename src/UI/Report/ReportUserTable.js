import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { jsPDF } from "jspdf";
import "jspdf-autotable";
import Papa from "papaparse";
import { useSelector } from "react-redux";

const ReportUserTable = () => {
  const { groupId, memberId } = useParams(); // Retrieve groupId and memberId from the URL
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const language = useSelector((state) => state.language.language) || "en"; // جلب اللغة من Redux


  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token"); // Get the token from localStorage
        const response = await fetch(
          `http://localhost:8080/report/user?groupId=${groupId}&memberId=${memberId}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`, // Send the token in the request header
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch data");
        }

        const result = await response.json();
        setData(result);
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [groupId, memberId]); // Refetch when groupId or memberId changes

  const exportToPDF = () => {
    const doc = new jsPDF();

    // Add title
    doc.text(language === "en" ? "User Report" : "تقرير المستخدم", 14, 16);

    // Add table
    const tableColumn = language === "en"
      ? ["Action Type", "File Name", "User Name", "Created At"]
      : ["نوع الإجراء", "اسم الملف", "اسم المستخدم", "تاريخ الإنشاء"];
    const tableRows = data.map((item) => [
      item.actionType,
      item.fileName,
      item.userName,
      item.createdAt,
    ]);

    doc.autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 20,
    });

    // Save the PDF
    doc.save("user_report.pdf");
  };

  const exportToCSV = () => {
    // Convert data to CSV using PapaParse
    const csv = Papa.unparse(data);

    // Create a link to download the file
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "user_report.csv";
    link.click();
  };

  if (loading) {
    return <div>{language === "en" ? "Loading..." : "جاري التحميل..."}</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">
        {language === "en" ? "User Report" : "تقرير المستخدم"}
      </h1>
      <div className="mb-4">
        <button
          onClick={exportToPDF}
          className="px-4 py-2 bg-blue-500 text-white rounded mr-4"
        >
          {language === "en" ? "Export to PDF" : "تصدير إلى PDF"}
        </button>
        <button
          onClick={exportToCSV}
          className="px-4 py-2 bg-green-500 text-white rounded"
        >
          {language === "en" ? "Export to CSV" : "تصدير إلى CSV"}
        </button>
      </div>
      <table className="min-w-full border-collapse border border-gray-300">
        <thead>
          <tr className="bg-gray-200">
            <th className="border text-center border-gray-300 px-4 py-2">
              {language === "en" ? "Action Type" : "نوع الإجراء"}
            </th>
            <th className="border border-gray-300 px-4 py-2 text-center">
              {language === "en" ? "File Name" : "اسم الملف"}
            </th>
            <th className="border border-gray-300 px-4 py-2 text-center">
              {language === "en" ? "User Name" : "اسم المستخدم"}
            </th>
            <th className="border border-gray-300 px-4 py-2 text-center">
              {language === "en" ? "Created At" : "تاريخ الإنشاء"}
            </th>
          </tr>
        </thead>
        <tbody>
          {data.map((item, index) => (
            <tr key={index} className="hover:bg-gray-100">
              <td className="border border-gray-300 px-4 py-2">{item.actionType}</td>
              <td className="border border-gray-300 px-4 py-2">{item.fileName}</td>
              <td className="border border-gray-300 px-4 py-2">{item.userName}</td>
              <td className="border border-gray-300 px-4 py-2">{item.createdAt}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ReportUserTable;
