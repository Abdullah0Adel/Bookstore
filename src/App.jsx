import './App.css'
import { RouterProvider } from 'react-router-dom';
import router from './routes';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import 'swiper/css/effect-fade';
import { Toaster } from 'react-hot-toast';
import { CartProvider } from './Context/CartContext';
import { WishlistProvider } from './Context/WishlistContext';
import { ReviewProvider } from './Context/ReviewContext';

function App() {

  return (
      <CartProvider>
        <WishlistProvider>
          <ReviewProvider>
          <RouterProvider router={router} />
          <Toaster />
          </ReviewProvider>
        </WishlistProvider>
      </CartProvider>
  );
}

export default App

//bookstore@strapi.com
//Bookstore123

// npm i react-router-dom aos axios bootstrap framer-motion js-cookie lucide-react motion react-bootstrap react-hot-toast react-dom react-icons