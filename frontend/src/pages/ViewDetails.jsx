import React from 'react'
import BookingList from '../components/BookingList'

const ViewDetails = () => {

  return (
    <div>
        <div className="max-w-4xl mx-auto px-4 py-10 md:py-14">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900">
            Hostel <span className="text-brand-600">Registration</span>
          </h1>
          <p className="mt-2 text-slate-500 max-w-lg mx-auto">
            Registration Details
          </p>
        </header>

        <BookingList />
        </div>

        <footer className="text-center my-10 text-sm text-slate-400">
          Made by 24 Batch <br />
          &copy; Copyright 2026 <span className="text-violet-500 font-bold">PeraCom</span>
        </footer>
    </div>
  )
}

export default ViewDetails