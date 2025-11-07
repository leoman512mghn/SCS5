import { useState, useEffect } from 'react';
import { LoginPage } from './components/LoginPage';
import { HomePage } from './components/HomePage';
import { ProfilePage } from './components/ProfilePage';
import { AnnouncementsPage } from './components/AnnouncementsPage';
import { AdminPanel } from './components/AdminPanel';
import { TopBuyersPage } from './components/TopBuyersPage';

type Page = 'home' | 'profile' | 'announcements' | 'topbuyers';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [admin, setAdmin] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState<Page>('home');

  // Load user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('scorpion_user');
    const savedAdmin = localStorage.getItem('scorpion_admin');
    
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        console.error('Error parsing saved user:', error);
        localStorage.removeItem('scorpion_user');
      }
    }
    
    if (savedAdmin) {
      try {
        setAdmin(JSON.parse(savedAdmin));
      } catch (error) {
        console.error('Error parsing saved admin:', error);
        localStorage.removeItem('scorpion_admin');
      }
    }
  }, []);

  const handleLogin = (userData: any) => {
    setUser(userData);
    localStorage.setItem('scorpion_user', JSON.stringify(userData));
  };

  const handleAdminLogin = (adminData: any) => {
    setAdmin(adminData);
    localStorage.setItem('scorpion_admin', JSON.stringify(adminData));
  };

  const handleLogout = () => {
    setUser(null);
    setAdmin(null);
    setCurrentPage('home');
    localStorage.removeItem('scorpion_user');
    localStorage.removeItem('scorpion_admin');
  };

  // Show login page if neither user nor admin is logged in
  if (!user && !admin) {
    return (
      <LoginPage 
        onLogin={handleLogin} 
        onAdminLogin={handleAdminLogin}
      />
    );
  }

  // Show admin panel if admin is logged in
  if (admin) {
    return (
      <AdminPanel 
        admin={admin} 
        onLogout={handleLogout}
      />
    );
  }

  // Show user pages
  if (currentPage === 'profile') {
    return (
      <ProfilePage 
        user={user} 
        onBack={() => setCurrentPage('home')}
      />
    );
  }

  if (currentPage === 'announcements') {
    return (
      <AnnouncementsPage 
        user={user} 
        onBack={() => setCurrentPage('home')}
      />
    );
  }

  if (currentPage === 'topbuyers') {
    return (
      <TopBuyersPage 
        onBack={() => setCurrentPage('home')}
      />
    );
  }

  return (
    <HomePage 
      user={user} 
      onLogout={handleLogout}
      onOpenProfile={() => setCurrentPage('profile')}
      onOpenAnnouncements={() => setCurrentPage('announcements')}
      onOpenTopBuyers={() => setCurrentPage('topbuyers')}
    />
  );
}
