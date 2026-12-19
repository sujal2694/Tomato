import React, { useState } from "react";
import "./Home.css";
import Header from "../../Header/Header";
import ExploreMenu from "../../ExploreMenu/ExploreMenu";
import FoodDisplay from "../../FoodDisplay/FoodDisplay";
import AppDownload from "../../AppDownload/AppDownload";
import { useScrollReveal } from "../../../hooks/useScrollReveal";

const Home = () => {
  const [category, setCategory] = useState("All");
  const menuRevealRef = useScrollReveal();
  const displayRevealRef = useScrollReveal();
  const appRevealRef = useScrollReveal();

  return (
    <div>
      <Header />
      <div ref={menuRevealRef}>
        <ExploreMenu category={category} setCategory={setCategory} />
      </div>
      <div ref={displayRevealRef}>
        <FoodDisplay category={category} />
      </div>
      <div ref={appRevealRef}>
        <AppDownload />
      </div>
    </div>
  );
};

export default Home;
