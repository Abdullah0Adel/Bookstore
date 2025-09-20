import { createBrowserRouter } from "react-router-dom";
import Layout from "./Layout/Layout";
import Error from "./Pages/Error/Error";
import Home from "./Pages/Home/Home";
import Shop from "./Pages/Shop/Shop";
import AboutUs from "./Pages/AboutUs/AboutUs";
import SingleBook from "./Pages/SingleBook/SingleBook";
import Profile from "./Pages/Profile/Profile";
import Login from "./Pages/Login/Login";
import Register from "./Pages/Register/Register";
import Cart from "./Pages/Cart/Cart";
import Checkout from "./Pages/Checkout/Checkout";
import OrderHistory from "./Pages/OrderHistory/OrderHistory";
import Wishlist from "./Pages/Wishlist/Wishlist";
import CategoryBooks from "./Pages/CategoryBooks/CategoryBooks";


const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    errorElement: <Error />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/shop", element: <Shop /> },
      { path: "/aboutus", element: <AboutUs /> },
      { path: "/singlebook/:id", element: <SingleBook /> },
      { path: "/profile", element: <Profile /> },
      { path: "/cart", element: <Cart />},
      { path: "/checkout", element: <Checkout />},
      { path: "/orderhistory", element: <OrderHistory />},
      { path: "/wishlist", element: <Wishlist />},
      { path: "categorybooks/:id", element: <CategoryBooks />}
    ],
  },

  { path: "/login", element: <Login /> },
  { path: "/register", element: <Register /> },
]);

export default router;