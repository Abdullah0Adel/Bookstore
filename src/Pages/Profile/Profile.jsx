import React from 'react';
import styles from './Profile.module.css';
import Logout from '../Logout/Logout';

const Profile = () => {
    const getUserData = () => {
        const userData = localStorage.getItem('user');
        return userData ? JSON.parse(userData) : null;
    }
    const user = getUserData();
    if (!user) {   
        // Redirect to login page if user data is not found
        window.location.href = '/login';
        return null;
    }

  return (
    <>
    <div className={`mt-5 ${styles.container}`}>
      <div className={`mt-5 ${styles.profileCard}`}>
        
        <div className={styles.formContainer}>
          <h2>General Information</h2>
          
          <div className={styles.formRow}>
            {/* <div className={styles.formGroup}>
              <label htmlFor="firstName">First Name</label>
              <input 
                type="text" 
                id="firstName" 
                value={``}
                readOnly 
                className={styles.formControl}
              />
            </div> */}
            <div className={styles.formGroup}>
              <label htmlFor="lastName">Name</label>
              <input 
                type="text" 
                id="lastName" 
                value={`${user.username}`} 
                readOnly 
                className={styles.formControl}
              />
            </div>
          </div>
          
          <div className={styles.formGroup}>
            <label htmlFor="email">Email</label>
            <input 
              type="email" 
              id="email" 
              value={`${user.email}`} 
              readOnly 
              className={styles.formControl}
            />
          </div>
          
          {/* <div className={styles.formGroup}>
            <label htmlFor="phone">Phone number</label>
            <input 
              type="tel" 
              id="phone" 
              value="123456789" 
              readOnly 
              className={styles.formControl}
            />
          </div>
          
          <div className={styles.formGroup}>
            <label htmlFor="address">Address</label>
            <input 
              type="text" 
              id="address" 
              value="Maadi, Cairo, Egypt." 
              readOnly 
              className={styles.formControl}
            />
          </div> */}
          
          <div>
          <Logout/>
          </div>
        </div>
      </div>
    </div>
    </>
  );
};

export default Profile;