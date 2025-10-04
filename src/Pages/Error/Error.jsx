import React from 'react';
import './Error.css';

export default function ErrorPage() {

  return (
    <>

      <div className="error-page">
        <div className="error-container">
          <h1 className="error-code">404</h1>
          <h2 className="error-title">Page Not Found</h2>
          <p className="error-message">
            The page you are looking for doesn't exist or has been moved.
          </p>
          <button className="btn-home" onClick={() => window.location.href = '/'}>
            Go Back Home
          </button>
        </div>
      </div>
    </>
  );
}