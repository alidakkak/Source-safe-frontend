import React from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux"; // استيراد useSelector من Redux

const Card = ({ id, title }) => {
  // جلب اللغة من Redux
  const language = useSelector((state) => state.language.language) || "en";

  // النصوص حسب اللغة
  const translations = {
    en: {
      viewDetails: "View Details",
    },
    ar: {
      viewDetails: "عرض التفاصيل",
    },
  };

  const t = translations[language]; // تحديد النصوص بناءً على اللغة

  return (
    <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
      <div className="p-6">
        {/* Title */}
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
        {/* Button */}
        <div className="mt-4">
          <Link
            to={`/GroupDetails/${id}/${title}`}
            className="inline-block rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-dark"
          >
            {t.viewDetails}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Card;
