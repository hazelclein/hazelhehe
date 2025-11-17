import React, { useState } from 'react';
import './ForgotPasswordPage.css';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Password reset request for:', email);
    setIsSubmitted(true);
    // Add your forgot password logic here
  };

  return (
    <div className="forgot-password-page">
      {/* Left Side - Image Section */}
      <div className="forgot-left">
        <div className="forgot-brand">
          <div className="brand-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M9 22V12H15V22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="brand-name">EVENTNIN</span>
        </div>

        <div className="forgot-hero-content">
          <h1 className="forgot-hero-title">Don't Worry!</h1>
          <p className="forgot-hero-description">
            We'll help you reset your password and get you back to discovering 
            amazing events in no time. Just enter your email address below.
          </p>
          
          <div className="carousel-dots">
            <span className="dot"></span>
            <span className="dot"></span>
            <span className="dot active"></span>
          </div>
        </div>

        <div className="forgot-image-overlay"></div>
      </div>

      {/* Right Side - Form Section */}
      <div className="forgot-right">
        <div className="forgot-header">
          <a href="#login" className="btn-back-login">Back to Login</a>
        </div>

        <div className="forgot-form-container">
          {!isSubmitted ? (
            <>
              <div className="forgot-icon">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M7 11V7a5 5 0 0110 0v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              
              <h2 className="forgot-title">Forgot Password?</h2>
              <p className="forgot-subtitle">
                No worries, we'll send you reset instructions to your email.
              </p>

              <form onSubmit={handleSubmit} className="forgot-form">
                <div className="form-group">
                  <label htmlFor="email">Email Address</label>
                  <input
                    type="email"
                    id="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" className="btn-reset-submit">
                  Reset Password
                </button>

                <div className="back-to-login">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <a href="#login">Back to Login</a>
                </div>
              </form>
            </>
          ) : (
            <div className="success-message">
              <div className="success-icon">
                <svg width="80" height="80" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                  <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              
              <h2 className="success-title">Check Your Email</h2>
              <p className="success-subtitle">
                We've sent a password reset link to <strong>{email}</strong>
              </p>
              <p className="success-info">
                Didn't receive the email? Check your spam folder or 
                <button onClick={() => setIsSubmitted(false)} className="btn-resend">
                  click here to resend
                </button>
              </p>

              <a href="#login" className="btn-back-login-full">
                Back to Login
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
