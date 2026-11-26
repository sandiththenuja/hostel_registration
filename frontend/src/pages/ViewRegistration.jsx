import React from 'react'
import axiosInstance from '../libs/axiosInstance'
import BookingPaid from '../components/BookingPaid'
import { useAuth } from "../context/AuthContext";
import { useNavigate } from 'react-router-dom';

const ViewRegistration = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const handleDownload = async() => {
    try {
      const response = await axiosInstance.get('/api/reports/registration', {
        responseType: "blob"
      })

      // create url for blob
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement("a")
      link.href = url
      link.setAttribute("download", "hostel_registration.xlsx")
      document.body.appendChild(link)
      link.click()
      link.parentNode.removeChild(link)
      window.URL.revokeObjectURL(url)

    } catch (error) {
      console.error("Error downloading", error);
    }
  }

  return (
    <div>
        <div className="max-w-4xl mx-auto px-4 py-10 md:py-14">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900">
            Hostel <span className="text-brand-600">Registration</span>
          </h1>
          <p className="mt-2 text-slate-500 max-w-lg mx-auto">
            Review activity and download registration report.
          </p>
        </header>

        <div className='flex items-center justify-center gap-3'>
          <button className='text-center bg-blue-500 p-3 my-3 rounded-xl text-white' onClick={handleDownload}>Export</button>
          <button type="button" onClick={handleLogout} className="bg-slate-100 text-slate-700 text-center p-3 my-3 rounded-xl">Sign out</button>
        </div>

        <BookingPaid />
        </div>

        <footer className="text-center my-10 text-sm text-slate-400">
          Made by 24 Batch <br />
          &copy; Copyright 2026 <span className="text-violet-500 font-bold">PeraCom</span>
        </footer>
    </div>
  )
}

export default ViewRegistration