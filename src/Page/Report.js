import React from "react";
import PanelHead from "../UI/Panel/PanelHead";
import PanelBody from "../UI/Panel/PanelBody";
import ReportTable from "../UI/Report/ReportTable";

const Home = ({ language }) => {
  return (
    <div>
      <PanelHead title={language === "en" ? "Reports" : "التقارير"} />
      <PanelBody content={<ReportTable language={language} />} />
    </div>
  );
};

export default Home;
