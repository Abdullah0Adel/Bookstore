import styles from './Logout.module.css'
import { useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import toast from 'react-hot-toast';

function Logout() {
      const navigate = useNavigate();
    

        const handleLogoutClick = () => {
            localStorage.setItem('token', '');
            localStorage.setItem('user', '');
            // Remove token from cookies
            Cookies.remove('token');
            Cookies.remove('user');
            // Optionally, you can clear all cookies
            // Cookies.removeAll();
            // Optionally, you can clear local storage
            // localStorage.clear();
            // Optionally, you can redirect to a different page
            // For example, redirect to the login page
            toast.success('Logout successful');
            navigate('/login')
        }
  return (
    <div>
        <button onClick={handleLogoutClick} className={styles.logoutButton}>
            Logout
        </button>
    </div>
  )
}
//I shouldn't write the handleLogoutClick() it will make when get the profile page it will directly navigate to login  [the correct way] => onClick={handleLogoutClick} 
export default Logout
