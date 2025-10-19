import React from "react";
import PanelHead from "../UI/Panel/PanelHead";
import PanelBody from "../UI/Panel/PanelBody";
import GroupTable from "../UI/Groups/GroupTable";
import { useSelector } from "react-redux";

const Home = () => {
  const language = useSelector((state) => state.language.language) || "en";

  const translations = {
    en: {
      title: "My Groups",
    },
    ar: {
      title: "مجموعاتي",
    },
  };

  const t = translations[language]; // Get translations based on language

  return (
    <div>
      <PanelHead title={t.title} /> {/* Use dynamic title */}
      <PanelBody content={<GroupTable />} />
    </div>
  );
};

export default Home;
