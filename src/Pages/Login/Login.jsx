import React, { useState } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { Link, useNavigate } from 'react-router-dom';
import styles from './Login.module.css';
import toast from 'react-hot-toast';
import { useCart } from '../../Context/CartContext';
import API_LINK from '../../API/API';

const Login = () => {
  const [apiError, setApiError] = useState('');
  const navigate = useNavigate();
  const { mergeCartsOnLogin } = useCart();

  // Validation schema
  const validationSchema = Yup.object({
    identifier: Yup.string().required('Email or username is required'),
    password: Yup.string().required('Password is required')
  });

  // Handle form submission
  const handleSubmit = async (values, { setSubmitting }) => {
    setApiError('');
    try {
      const response = await fetch(`${API_LINK}/api/auth/local`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          identifier: values.identifier,
          password: values.password,
        }),
      });

      const data = await response.json();

      if (data.error) {
        setApiError(data.error.message || 'Failed to login. Please check your credentials.');
        return;
      }

      if (data.jwt) {
        // Store token in localStorage
        localStorage.setItem('token', data.jwt);
        localStorage.setItem('user', JSON.stringify(data.user));

        // Store token in cookies (expires in 7 days)
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + 7);
        document.cookie = `token=${data.jwt}; expires=${expiryDate.toUTCString()}; path=/`;
        document.cookie = `user=${JSON.stringify(data.user)}; expires=${expiryDate.toUTCString()}; path=/`;

        // Redirect to profile page
        navigate('/');
        if (mergeCartsOnLogin) {
        await mergeCartsOnLogin(data.user.id);
      }
        toast.success(`Welcome back, ${data.user.username}!`);
      }
    } catch (error) {
      setApiError('Network error. Please try again later.');
      console.error('Login error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.authContainer}>
      <div className={styles.authCard}>
        <h2>Login</h2>
        
        {apiError && <div className={styles.apiError}>{apiError}</div>}
        
        <Formik
          initialValues={{ identifier: '', password: '' }}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          {({ isSubmitting }) => (
            <Form>
              <div className={styles.formGroup}>
                <label htmlFor="identifier">Email or Username</label>
                <Field
                  type="text"
                  id="identifier"
                  name="identifier"
                  className={styles.formControl}
                />
                <ErrorMessage name="identifier" component="div" className={styles.errorMsg} />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="password">Password</label>
                <Field
                  type="password"
                  id="password"
                  name="password"
                  className={styles.formControl}
                />
                <ErrorMessage name="password" component="div" className={styles.errorMsg} />
              </div>

              <button 
                type="submit" 
                className={styles.submitButton} 
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Logging in...' : 'Login'}
              </button>
            </Form>
          )}
        </Formik>
        
        <div className={styles.authFooter}>
          Don't have an account? <Link to="/register" className={styles.authLink}>Register</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;