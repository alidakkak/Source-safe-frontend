import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { jsPDF } from "jspdf"; // استيراد مكتبة jsPDF
import "jspdf-autotable"; // استيراد مكتبة autotable
import Papa from "papaparse"; // استيراد مكتبة PapaParse لتحويل البيانات إلى CSV
import { useSelector } from "react-redux";

const ReportTable = () => {
  const { id } = useParams(); // استخراج المعرف من عنوان URL
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const language = useSelector((state) => state.language.language) || "en"; // جلب اللغة من Redux

  useEffect(() => {
    // Fetch البيانات من API مع التوكن
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token"); // الحصول على التوكن من localStorage
        const response = await fetch(`http://localhost:8080/report/file/${id}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`, // إرسال التوكن في رأس الطلب
          },
        });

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
  }, [id]); // يتم إعادة الجلب إذا تغير المعرف

  const exportToPDF = () => {
    const doc = new jsPDF();

    // إضافة عنوان
    doc.text(language === "en" ? "Report Table" : "جدول التقارير", 14, 16);

    // إضافة جدول البيانات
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

    // حفظ ملف PDF
    doc.save("report.pdf");
  };

  const exportToCSV = () => {
    // تحويل البيانات إلى CSV باستخدام PapaParse
    const csv = Papa.unparse(data);

    // إنشاء رابط لتحميل الملف
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "report.csv";
    link.click();
  };

  if (loading) {
    return <div>{language === "en" ? "Loading..." : "جاري التحميل..."}</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <button
        onClick={exportToPDF}
        className="px-4 py-2 bg-blue-500 text-white rounded mb-4"
      >
        {language === "en" ? "Export to PDF" : "تصدير إلى PDF"}
      </button>
      <button
        onClick={exportToCSV}
        className="px-4 py-2 bg-green-500 text-white rounded mb-4 ml-4"
      >
        {language === "en" ? "Export to CSV" : "تصدير إلى CSV"}
      </button>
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

export default ReportTable;
