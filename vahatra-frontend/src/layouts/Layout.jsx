// src/layouts/Layout.jsx
import React from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex bg-gray-100">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200 z-40">
        <Sidebar />
      </aside>

      {/* Contenu principal */}
      <div className="flex-1 ml-64">
        <Header />
        <main className="pt-22 px-2 sm:px-4">{children}</main>
      </div>
    </div>
  );
}
