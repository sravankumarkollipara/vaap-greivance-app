import React from "react";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-brand-navy text-white">
      <h1 className="text-5xl font-bold mb-2">404</h1>
      <p className="text-white/70 mb-6">This page doesn't exist.</p>
      <Link to="/" className="text-brand-orange font-medium hover:underline">
        Go back home
      </Link>
    </div>
  );
}
