import React from "react";
import PanelHead from "../UI/Panel/PanelHead";
import PanelBody from "../UI/Panel/PanelBody";
import ReportUserTable from "../UI/Report/ReportUserTable";
import { useSelector } from "react-redux";

const Home = () => {
  const language = useSelector((state) => state.language.language) || "en"; // جلب اللغة من Redux

  return (
    <div>
      <PanelHead title={language === "en" ? "User Reports" : "تقارير المستخدمين"} />
      <PanelBody content={<ReportUserTable language={language} />} />
    </div>
  );
};

export default Home;
