// src/Layout.jsx
import React from 'react';
import Navbar from './components/Navbar/Navbar'
import styles from './Layout.module.css'
import { Toaster } from "react-hot-toast";

const Layout = ({ children }) => {
  return (
    <div className={styles.layout}>
      <Toaster position="top-center" />
      <Navbar />
      <div className={styles.children}>
        <main>{children}</main>
      </div>
    </div>
  );
};

export default Layout;
