import React from 'react'
import { useNavigate } from 'react-router-dom'

const Error = () => {
  const navigate = useNavigate()

  return (
    <>
    <section className='w-[100vw] h-[100vh] flex items-center justify-center'>
      <div className='text-center'>
        <h1 className='text-xl md:text-3xl lg:text-5xl'>
          <span className='font-bold text-blue-500'>OOPS!</span> <br />
          <span className='font-bold text-blue-500'>404</span> Page Not Found!
        </h1>
        <button 
          className='bg-blue-500 text-white p-4 mt-8 border rounded-xl' 
          onClick={() => navigate('/')}>
            Registration Page
        </button>
      </div>
    </section>
    <footer className="text-center text-sm text-slate-400 absolute bottom-0 w-full mb-10">
        Made by 24 Batch <br />
        &copy; Copyright 2026 <span className="text-violet-500 font-bold">PeraCom</span>
      </footer>
    </>
  )
}

export default Error