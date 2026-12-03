import React from 'react';
import { Routes, Route } from 'react-router-dom';
import DevHome from './pages/DevHome';
import DevProjectPage from './pages/DevProjectPage';
import DevAbout from './pages/DevAbout';
import DevContact from './pages/DevContact';
import DevNotFound from './pages/DevNotFound';

export default function DevApp() {
  return (
    <Routes>
      <Route path="/" element={<DevHome />} />
      <Route path="/about" element={<DevAbout />} />
      <Route path="/contact" element={<DevContact />} />
      <Route path="/:slug" element={<DevProjectPage />} />
      <Route path="*" element={<DevNotFound />} />
    </Routes>
  );
}
