import React from "react";
import { FaGlobe } from "react-icons/fa"; // For a globe icon
import { useSelector, useDispatch } from "react-redux";
import { setLanguage } from "../Redux/LangReducer"
import Profie from "../UI/Header/Profie";

const Head = () => {
  const language = useSelector((state) => state.language.language); // Access language from Redux
  const dispatch = useDispatch();

  const handleLanguageChange = (lang) => {
    dispatch(setLanguage(lang)); // Dispatch action to update language
    localStorage.setItem("language", lang); // Optional: Sync with localStorage
  };

  return (
    <nav
      className={`px-4 md:px-10 py-2 z-50 flex items-center justify-between h-[4rem] bg-white shadow-md`}
    >
      {/* Left Section */}
      <div className="flex items-center space-x-4">
        <FaGlobe className="text-gray-600 text-lg" />
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleLanguageChange("en")}
            className={`px-3 py-1 rounded-full transition-all duration-300 ${
              language === "en"
                ? "bg-blue-500 text-white shadow-md"
                : "bg-gray-200 text-gray-700"
            }`}
            title="Switch to English"
          >
            🇬🇧 English
          </button>
          <button
            onClick={() => handleLanguageChange("ar")}
            className={`px-3 py-1 rounded-full transition-all duration-300 ${
              language === "ar"
                ? "bg-blue-500 text-white shadow-md"
                : "bg-gray-200 text-gray-700"
            }`}
            title="التبديل إلى العربية"
          >
            🇸🇦 العربية
          </button>
        </div>
      </div>

      {/* Right Section */}
      <Profie />
    </nav>
  );
};

export default Head;
