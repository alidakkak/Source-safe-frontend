import React, { useState } from "react";
import Field from "../UI/Form/Input/Field";
import { Helper } from "../tools/Helper";
import { api_Routes } from "../tools/api_Routes";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux"; // Import useSelector

function Register() {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Get language from Redux store
  const language = localStorage.getItem("language")  ;

  const translations = {
    en: {
      title: "Register for Group Chat",
      description: "Please fill in the details to create an account",
      fullName: "Full Name",
      email: "Email",
      password: "Password",
      buttonText: "Register",
      successMessage: "Registration successful! Please log in.",
      errorMessage: "Registration Failed!",
      loginText: "Already have an account?",
      loginLink: "Login here",
    },
    ar: {
      title: "التسجيل في الدردشة الجماعية",
      description: "يرجى ملء التفاصيل لإنشاء حساب",
      fullName: "الاسم الكامل",
      email: "البريد الإلكتروني",
      password: "كلمة المرور",
      buttonText: "تسجيل",
      successMessage: "تم التسجيل بنجاح! يرجى تسجيل الدخول.",
      errorMessage: "فشل التسجيل!",
      loginText: "هل لديك حساب؟",
      loginLink: "تسجيل الدخول هنا",
    },
  };

  const t = translations[language]; // Get translations based on Redux language

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    const formData = new FormData(event.target);
    const inputData = {
      fullName: formData.get("FullName"),
      email: formData.get("Email"),
      password: formData.get("Password"),
    };

    try {
      const { response, message } = await Helper.Post({
        url: api_Routes.Auth.register,
        data: inputData,
      });

      if (response) {
        navigate("/");
        setSuccess(t.successMessage); // Use dynamic success message
      } else {
        throw new Error(message || t.errorMessage); // Use dynamic error message
      }
    } catch (error) {
      setError(t.errorMessage); // Use dynamic error message
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <div className="m-auto p-6 bg-white rounded-lg shadow-lg w-full max-w-xl">
        <h3 className="text-2xl font-semibold text-center mb-2">{t.title}</h3>
        <p className="text-center text-gray-600 mb-6">{t.description}</p>
        {error && <div className="text-red-500 text-center mb-4">{error}</div>}
        {success && <div className="text-green-500 text-center mb-4">{success}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field
            label={t.fullName}
            placeholder={t.fullName}
            name="FullName"
            type="text"
          />
          <Field
            label={t.email}
            placeholder={t.email}
            name="Email"
            type="email"
          />
          <Field
            label={t.password}
            placeholder={t.password}
            name="Password"
            type="password"
          />
          <button
            type="submit"
            className={`w-full py-2 px-4 rounded-lg text-white font-semibold transition duration-200 ${loading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-500 hover:bg-blue-600 focus:ring-2 focus:ring-blue-300"
              }`}
            disabled={loading}
          >
            {loading ? (
              <div className="flex items-center justify-center">
                <svg
                  className="animate-spin h-5 w-5 text-white mr-2"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8H4z"
                  ></path>
                </svg>
                {t.buttonText}...
              </div>
            ) : (
              t.buttonText
            )}
          </button>
        </form>
        <p className="text-center text-gray-500 mt-4">
          {t.loginText}{" "}
          <a href="/" className="text-blue-500 hover:underline">
            {t.loginLink}
          </a>
        </p>
      </div>
    </div>
  );
}

export default Register;
