import React, { useState } from 'react';
import LandingPage from './components/LandingPage';
import LoginPage from './components/LoginPage';
import SignInPage from './components/SignInPage';
import ForgotPasswordPage from './components/ForgotPasswordPage';
import EventsPage from './components/EventsPage';
import EventDetailPage from './components/EventDetailPage';
import PaymentPage from './components/PaymentPage';
import UserSettingsPage from './components/UserSettingsPage';
import BlogsPage from './components/BlogsPage';
import BlogDetailPage from './components/BlogDetailPage';
import AdminLoginPage from './components/AdminLoginPage';
import AdminDashboard from './components/AdminDashboard';
import AdminEvents from './components/AdminEvents';
import AdminUsers from './components/AdminUsers';
import AdminCategories from './components/AdminCategories';
import AdminOrganizers from './components/AdminOrganizers';
import AdminBannedOrganizers from './components/AdminBannedOrganizers';
import AdminReports from './components/AdminReports';
import AdminBlogs from './components/AdminBlogs';
import OrganizerBlogs from './components/OrganizerBlogs';
import WishlistPage from './components/WishlistPage';
import UserHistoryPage from './components/UserHistoryPage';
import MyTicketsPage from './components/MyTicketsPage';
import ContactPage from './components/ContactPage';
import CreatePage from './components/CreatePage';
import OrganizerRegisterPage from './components/OrganizerRegisterPage';
import OrganizerDashboard from './components/OrganizerDashboard';
import OrganizerEvents from './components/OrganizerEvents';
import PaymentSuccessPage from './components/PaymentSuccessPage';
import AboutPage from './components/AboutPage';

import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('landing');
  const [eventId, setEventId] = useState(null);
  const [blogId, setBlogId] = useState(null);

  // Simple routing based on hash
  React.useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1);
      if (hash === 'admin/login') {
        setCurrentPage('admin-login');
      } else if (hash === 'admin/dashboard') {
        setCurrentPage('admin-dashboard');
      } else if (hash === 'admin/events') {
        setCurrentPage('admin-events');
      } else if (hash === 'admin/users') {
        setCurrentPage('admin-users');
      } else if (hash === 'admin/categories') {
        setCurrentPage('admin-categories');
      } else if (hash === 'admin/organizers') {
        setCurrentPage('admin-organizers');
      } else if (hash === 'admin/banned-organizers') {
        setCurrentPage('admin-banned-organizers');
      } else if (hash === 'admin/reports') {
        setCurrentPage('admin-reports');
      } else if (hash === 'admin/blogs') {
        setCurrentPage('admin-blogs');
      } else if (hash === 'login') {
        setCurrentPage('login');
      } else if (hash === 'signin' || hash === 'register') {
        setCurrentPage('signin');
      } else if (hash === 'forgot' || hash === 'forgot-password') {
        setCurrentPage('forgot');
      } else if (hash === 'events') {
        setCurrentPage('events');
      } else if (hash === 'blogs') {
        setCurrentPage('blogs');
      } else if (hash.startsWith('blog/')) {
        const id = hash.split('/')[1];
        setBlogId(id);
        setCurrentPage('blog-detail');
      } else if (hash === 'settings') {
        setCurrentPage('settings');
      } else if (hash === 'wishlist') {
        setCurrentPage('wishlist');
      } else if (hash === 'event-history') {
        setCurrentPage('event-history');
      } else if (hash === 'my-tickets') {
        setCurrentPage('my-tickets');
      } else if (hash === 'contact') {
        setCurrentPage('contact');
      } else if (hash === 'create') {
        setCurrentPage('create');
      } else if (hash === 'organizer/register') {
        setCurrentPage('organizer-register');
      } else if (hash === 'organizer/dashboard' || hash === 'organizer/profile') {
        setCurrentPage('organizer-dashboard');
      } else if (hash === 'organizer/events') {
        setCurrentPage('organizer-events');
      } else if (hash === 'organizer/blogs') {
        setCurrentPage('organizer-blogs');
      } else if (hash === 'about') {
        setCurrentPage('about');
      } else if (hash.startsWith('event-detail/')) {
        const id = hash.split('/')[1];
        setEventId(id);
        setCurrentPage('event-detail');
      } else if (hash.startsWith('payment/')) {
        const id = hash.split('/')[1];
        setEventId(id);
        setCurrentPage('payment');
      } else if (hash.startsWith('payment-success/')) {
        const id = hash.split('/')[1];
        setEventId(id);
        setCurrentPage('payment-success');
      } else {
        setCurrentPage('landing');
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const renderPage = () => {
    switch(currentPage) {
      case 'admin-login':
        return <AdminLoginPage />;
      case 'admin-dashboard':
        return <AdminDashboard />;
      case 'admin-events':
        return <AdminEvents />;
      case 'admin-users':
        return <AdminUsers />;
      case 'admin-categories':
        return <AdminCategories />;
      case 'admin-organizers':
        return <AdminOrganizers />;
      case 'admin-banned-organizers':
        return <AdminBannedOrganizers />;
      case 'admin-reports':
        return <AdminReports />;
      case 'admin-blogs':
        return <AdminBlogs />;
      case 'login':
        return <LoginPage />;
      case 'signin':
        return <SignInPage />;
      case 'forgot':
        return <ForgotPasswordPage />;
      case 'events':
        return <EventsPage />;
      case 'blogs':
        return <BlogsPage />;
      case 'blog-detail':
        return <BlogDetailPage blogId={blogId} />;
      case 'wishlist':
        return <WishlistPage />;
      case 'event-history':
        return <UserHistoryPage />;
      case 'my-tickets':
        return <MyTicketsPage />;
      case 'event-detail':
        return <EventDetailPage eventId={eventId} />;
      case 'payment':
        return <PaymentPage eventId={eventId} />;
      case 'payment-success':
        return <PaymentSuccessPage eventId={eventId} />;
      case 'settings':
        return <UserSettingsPage />;
      case 'contact':
        return <ContactPage />;
      case 'create':
        return <CreatePage />;
      case 'organizer-register':
        return <OrganizerRegisterPage />;
      case 'organizer-dashboard':
        return <OrganizerDashboard />;
      case 'organizer-events':
        return <OrganizerEvents />;
      case 'organizer-blogs':
        return <OrganizerBlogs />;
      case 'about':
        return <AboutPage />;
      default:
        return <LandingPage />;
    }
  };

  return (
    <div className="App">
      {renderPage()}
    </div>
  );
}

export default App;