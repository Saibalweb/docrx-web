import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import App from './App.tsx';
import PrivateRoute from './components/navigation/PrivateRoute';
import './index.css';
import Login from './pages/Login';
import Signup from './pages/Signup';

createRoot(document.getElementById("root")!).render( <App/>
);
