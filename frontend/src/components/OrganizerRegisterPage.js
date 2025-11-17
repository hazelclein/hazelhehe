import React, { useState, useEffect } from 'react';
import './OrganizerRegisterPage.css';
import api from '../services/api';

const OrganizerRegisterPage = () => {
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    organizationName: '',
    organizationType: '',
    phone: '',
    address: '',
    city: '',
    country: '',
    website: '',
    description: '',
    taxId: '',
    businessLicense: '',
    contactPerson: '',
    contactEmail: '',
    contactPhone: ''
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const currentUser = api.auth.getCurrentUser();
    if (!currentUser) {
      alert('Please login first to become an organizer');
      window.location.hash = 'login';
      return;
    }
    
    if (currentUser.role === 'organizer') {
      alert('You are already an organizer!');
      window.location.hash = 'organizer/dashboard';
      return;
    }
    
    setUser(currentUser);
    
    // Pre-fill contact email with user's email
    setFormData(prev => ({
      ...prev,
      contactEmail: currentUser.email
    }));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Required fields validation
    if (!formData.organizationName.trim()) {
      newErrors.organizationName = 'Organization name is required';
    }
    
    if (!formData.organizationType) {
      newErrors.organizationType = 'Organization type is required';
    }
    
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\+?[1-9]\d{1,14}$/.test(formData.phone.trim())) {
      newErrors.phone = 'Please enter a valid phone number';
    }
    
    if (!formData.address.trim()) {
      newErrors.address = 'Address is required';
    }
    
    if (!formData.city.trim()) {
      newErrors.city = 'City is required';
    }
    
    if (!formData.country.trim()) {
      newErrors.country = 'Country is required';
    }
    
    if (!formData.contactPerson.trim()) {
      newErrors.contactPerson = 'Contact person name is required';
    }
    
    if (!formData.contactEmail.trim()) {
      newErrors.contactEmail = 'Contact email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.contactEmail.trim())) {
      newErrors.contactEmail = 'Please enter a valid email address';
    }
    
    if (!formData.contactPhone.trim()) {
      newErrors.contactPhone = 'Contact phone is required';
    } else if (!/^\+?[1-9]\d{1,14}$/.test(formData.contactPhone.trim())) {
      newErrors.contactPhone = 'Please enter a valid phone number';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Call API to register as organizer
      const response = await fetch('http://localhost:5002/api/organizer/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          organizationName: formData.organizationName,
          organizationType: formData.organizationType,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          country: formData.country,
          website: formData.website,
          description: formData.description,
          taxId: formData.taxId,
          businessLicense: formData.businessLicense,
          contactPerson: formData.contactPerson,
          contactEmail: formData.contactEmail,
          contactPhone: formData.contactPhone
        })
      });

      const data = await response.json();

      if (response.ok) {
        alert('Registration successful! You are now an organizer.');
        // Update user role in localStorage
        const updatedUser = { ...user, role: 'organizer' };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        window.location.hash = 'organizer/dashboard';
      } else {
        // Show specific error message from backend
        alert(data.message || 'Registration failed. Please try again.');
      }
    } catch (error) {
      console.error('Registration error:', error);
      alert('An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="organizer-register-page">
      {/* Background */}
      <div className="register-bg">
        <div className="gradient-orb orb-1"></div>
        <div className="gradient-orb orb-2"></div>
      </div>

      {/* Header */}
      <header className="register-header">
        <div className="container">
          <a href="#" className="logo">
            <span className="logo-text">EVENTNIN</span>
          </a>
          <a href="#create" className="btn-back">← Back to Create</a>
        </div>
      </header>

      {/* Main Content */}
      <section className="register-content">
        <div className="container">
          <div className="register-card">
            <div className="register-header-content">
              <h1>Become an Event Organizer</h1>
              <p>Complete your profile to start creating and managing events</p>
            </div>

            <form className="register-form" onSubmit={handleSubmit}>
              <div className="form-section">
                <h3>Organization Information</h3>
                
                <div className="form-row">
                  <div className="form-group required">
                    <label htmlFor="organizationName">Organization Name *</label>
                    <input
                      type="text"
                      id="organizationName"
                      name="organizationName"
                      value={formData.organizationName}
                      onChange={handleChange}
                      placeholder="Enter your organization name"
                      required
                      disabled={isSubmitting}
                      className={errors.organizationName ? 'error' : ''}
                    />
                    {errors.organizationName && <span className="field-error">{errors.organizationName}</span>}
                  </div>

                  <div className="form-group required">
                    <label htmlFor="organizationType">Organization Type *</label>
                    <select
                      id="organizationType"
                      name="organizationType"
                      value={formData.organizationType}
                      onChange={handleChange}
                      required
                      disabled={isSubmitting}
                      className={errors.organizationType ? 'error' : ''}
                    >
                      <option value="">Select type</option>
                      <option value="company">Company</option>
                      <option value="individual">Individual</option>
                      <option value="non-profit">Non-Profit</option>
                      <option value="government">Government</option>
                      <option value="educational">Educational Institution</option>
                    </select>
                    {errors.organizationType && <span className="field-error">{errors.organizationType}</span>}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group required">
                    <label htmlFor="phone">Phone Number *</label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+1 (555) 123-4567"
                      required
                      disabled={isSubmitting}
                      className={errors.phone ? 'error' : ''}
                    />
                    {errors.phone && <span className="field-error">{errors.phone}</span>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="website" className="optional">Website</label>
                    <input
                      type="url"
                      id="website"
                      name="website"
                      value={formData.website}
                      onChange={handleChange}
                      placeholder="https://www.example.com"
                      disabled={isSubmitting}
                    />
                    <span className="field-hint">Include https:// at the beginning</span>
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Location</h3>
                
                <div className="form-group required">
                  <label htmlFor="address">Address *</label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Street address"
                    required
                    disabled={isSubmitting}
                    className={errors.address ? 'error' : ''}
                  />
                  {errors.address && <span className="field-error">{errors.address}</span>}
                </div>

                <div className="form-row">
                  <div className="form-group required">
                    <label htmlFor="city">City *</label>
                    <input
                      type="text"
                      id="city"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="City"
                      required
                      disabled={isSubmitting}
                      className={errors.city ? 'error' : ''}
                    />
                    {errors.city && <span className="field-error">{errors.city}</span>}
                  </div>

                  <div className="form-group required">
                    <label htmlFor="country">Country *</label>
                    <input
                      type="text"
                      id="country"
                      name="country"
                      value={formData.country}
                      onChange={handleChange}
                      placeholder="Country"
                      required
                      disabled={isSubmitting}
                      className={errors.country ? 'error' : ''}
                    />
                    {errors.country && <span className="field-error">{errors.country}</span>}
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Tax & Legal Information</h3>
                
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="taxId">Tax ID (Optional)</label>
                    <input
                      type="text"
                      id="taxId"
                      name="taxId"
                      value={formData.taxId}
                      onChange={handleChange}
                      placeholder="Tax identification number"
                      disabled={isSubmitting}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="businessLicense">Business License (Optional)</label>
                    <input
                      type="text"
                      id="businessLicense"
                      name="businessLicense"
                      value={formData.businessLicense}
                      onChange={handleChange}
                      placeholder="Business license number"
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Contact Person</h3>
                
                <div className="form-row">
                  <div className="form-group required">
                    <label htmlFor="contactPerson">Contact Person Name *</label>
                    <input
                      type="text"
                      id="contactPerson"
                      name="contactPerson"
                      value={formData.contactPerson}
                      onChange={handleChange}
                      placeholder="Full name of contact person"
                      required
                      disabled={isSubmitting}
                      className={errors.contactPerson ? 'error' : ''}
                    />
                    {errors.contactPerson && <span className="field-error">{errors.contactPerson}</span>}
                  </div>

                  <div className="form-group required">
                    <label htmlFor="contactEmail">Contact Email *</label>
                    <input
                      type="email"
                      id="contactEmail"
                      name="contactEmail"
                      value={formData.contactEmail}
                      onChange={handleChange}
                      placeholder="contact@organization.com"
                      required
                      disabled={isSubmitting || true} // Make readonly since it's pre-filled
                      className={errors.contactEmail ? 'error' : ''}
                    />
                    <span className="field-hint">Pre-filled with your account email</span>
                    {errors.contactEmail && <span className="field-error">{errors.contactEmail}</span>}
                  </div>
                </div>

                <div className="form-group required">
                  <label htmlFor="contactPhone">Contact Phone *</label>
                  <input
                    type="tel"
                    id="contactPhone"
                    name="contactPhone"
                    value={formData.contactPhone}
                    onChange={handleChange}
                    placeholder="+1 (555) 123-4567"
                    required
                    disabled={isSubmitting}
                    className={errors.contactPhone ? 'error' : ''}
                  />
                  {errors.contactPhone && <span className="field-error">{errors.contactPhone}</span>}
                </div>
              </div>

              <div className="form-section">
                <h3>About Your Organization</h3>
                
                <div className="form-group">
                  <label htmlFor="description">Description</label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Tell us about your organization and what events you plan to create..."
                    rows="5"
                    disabled={isSubmitting}
                  ></textarea>
                  <span className="field-hint">Minimum 50 characters recommended</span>
                </div>
              </div>

              <div className="form-actions">
                <button 
                  type="submit" 
                  className="btn-primary btn-submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Submitting...' : 'Complete Registration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default OrganizerRegisterPage;
