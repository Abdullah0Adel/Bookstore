import React, { useState } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { Link, useNavigate } from 'react-router-dom';
import styles from './Register.module.css';
import toast from 'react-hot-toast';
import API_LINK from '../../API/API';

const Register = () => {
  const [apiError, setApiError] = useState('');
  const navigate = useNavigate();

    const getAuthToken = () => {
    return localStorage.getItem('token');
  };

  const token = getAuthToken();
  if (token) {
    // Redirect to profile page if already logged in
    navigate('/');
  }

  // Validation schema
  const validationSchema = Yup.object({
    username: Yup.string()
      .min(3, 'Username must be at least 3 characters')
      .required('Username is required'),
    email: Yup.string()
      .email('Invalid email address')
      .required('Email is required'),
    password: Yup.string()
      .min(6, 'Password must be at least 6 characters')
      .required('Password is required'),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref('password'), null], 'Passwords must match')
      .required('Confirm password is required')
  });

  // Handle form submission
  const handleSubmit = async (values, { setSubmitting }) => {
    setApiError('');
    try {
      const response = await fetch(`${API_LINK}/api/auth/local/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: values.username,
          email: values.email,
          password: values.password,
        }),
      });

      const data = await response.json();

      if (data.error) {
        setApiError(data.error.message || 'Registration failed. Please try again.');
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
        toast.success(`Welcome, ${data.user.username}!`);
      }
    } catch (error) {
      setApiError('Network error. Please try again later.');
      console.error('Registration error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.authContainer}>
      <div className={styles.authCard}>
        <h2>Create Account</h2>
        
        {apiError && <div className={styles.apiError}>{apiError}</div>}
        
        <Formik
          initialValues={{
            username: '',
            email: '',
            password: '',
            confirmPassword: ''
          }}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          {({ isSubmitting }) => (
            <Form>
              <div className={styles.formGroup}>
                <label htmlFor="username">Username</label>
                <Field
                  type="text"
                  id="username"
                  name="username"
                  className={styles.formControl}
                />
                <ErrorMessage name="username" component="div" className={styles.errorMsg} />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="email">Email</label>
                <Field
                  type="email"
                  id="email"
                  name="email"
                  className={styles.formControl}
                />
                <ErrorMessage name="email" component="div" className={styles.errorMsg} />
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

              <div className={styles.formGroup}>
                <label htmlFor="confirmPassword">Confirm Password</label>
                <Field
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  className={styles.formControl}
                />
                <ErrorMessage name="confirmPassword" component="div" className={styles.errorMsg} />
              </div>

              <button 
                type="submit" 
                className={styles.submitButton}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Registering...' : 'Register'}
              </button>
            </Form>
          )}
        </Formik>
        
        <div className={styles.authFooter}>
          Already have an account? <Link to="/login" className={styles.authLink}>Login</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;