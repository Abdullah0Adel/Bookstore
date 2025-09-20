import { Outlet } from "react-router-dom";
import NavBar from "./NavBar/NavBar";
import Footer from "./Footer/Footer";
import { Scroll } from "lucide-react";
import ScrollToTop from "../Components/ScrollToTop/ScrollToTp";


const Layout = () => {


  return (
    <>
    <ScrollToTop />
      <NavBar />
      <Outlet />
      <Footer />
    </>
  );
};

export default Layout;
