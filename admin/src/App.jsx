import React,{ useContext } from 'react'
import Login from './pages/login.jsx'
import { ToastContainer, toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { AdminContext } from './context/AdminContext.jsx'
import Navbar from './components/Navbar.jsx'
import Sidebar from './components/Sidebar.jsx'
import { Routes } from 'react-router-dom'
import { Route } from 'react-router-dom'
import Dashboard from './pages/Admin/Dashboard.jsx'
import AllApointments from './pages/Admin/AllApointments.jsx'
import AddDoctor from './pages/Admin/AddDoctor.jsx'
import DoctorsList from './pages/Admin/DoctorsList.jsx'
import { DoctorContext } from './context/DoctorContext.jsx'
import DoctorDashboard from './pages/Doctor/doctorDashboard.jsx'
import DoctorProfile from './pages/Doctor/doctorProfile.jsx'
import DoctorAppointments from './pages/Doctor/doctorAppointments.jsx'

const App = () => {

const {aToken} = useContext(AdminContext)
const {dToken} = useContext(DoctorContext)

  return aToken || dToken ? (
    <div className='bg-[#F8F9FD]'>
      <ToastContainer/>
      <Navbar/>
      <div className='flex items-start'>
        <Sidebar/>
        <Routes>
          // Admin Routes
          <Route path='/' element={<></>}/>
          <Route path='/admin-dashboard' element={<Dashboard />} />
          <Route path='/all-apointments' element={<AllApointments />} />
          <Route path='/add-doctor' element={<AddDoctor />} />
          <Route path='/doctors-list' element={<DoctorsList />} />

          // Doctor Routes
          <Route path='/doctor-dashboard' element={<DoctorDashboard/>} />
          <Route path='/doctor-profile' element={<DoctorProfile/>} />
          <Route path='/doctor-appointments' element={<DoctorAppointments/>} />
        </Routes>
      </div>
    </div>
  ):(
    <>
    <Login/>
    <ToastContainer/>
    </>
  )
}

export default App