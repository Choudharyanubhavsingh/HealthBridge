import React, { useContext, useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import { assets } from '../assets/assets'
import RelatedDoctor from '../components/RelatedDoctor'
import { toast } from 'react-toastify'
import axios from 'axios'

const Appointments = () => {

  const { docId } = useParams()
  const { doctors, currencySymbol, backendURL, token, getDoctorsData } = useContext(AppContext)

  const dayOfWeek = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
  const navigate = useNavigate()

  const [docInfo, setDocInfo] = useState(null)
  const [docSlots, setDocSlots] = useState([])
  const [slotIndex, setSlotIndex] = useState(0)
  const [slotTime, setSlotTime] = useState('')

  /* ===================== FETCH DOCTOR ===================== */
  const fetchDocInfo = () => {
    const info = doctors.find(doc => doc._id === docId)
    setDocInfo(info)
  }

  /* ===================== GENERATE SLOTS ===================== */
  const getAvailableSlots = () => {
    setDocSlots([])
    let today = new Date()

    for (let i = 0; i < 7; i++) {

      let timeSlots = []
      let currentDate = new Date(today)
      currentDate.setDate(today.getDate() + i)

      let endTime = new Date(today)
      endTime.setDate(today.getDate() + i)
      endTime.setHours(21, 0, 0, 0)

      if (today.getDate() === currentDate.getDate()) {
        currentDate.setHours(currentDate.getHours() > 10 ? currentDate.getHours() + 1 : 10)
        currentDate.setMinutes(currentDate.getMinutes() > 30 ? 30 : 0)
      } else {
        currentDate.setHours(10)
        currentDate.setMinutes(0)
      }

      while (currentDate < endTime) {

        let formattedTime = currentDate.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit'
        })

        const dateKey =
          currentDate.getDate() +
          "_" +
          (currentDate.getMonth() + 1) +
          "_" +
          currentDate.getFullYear()

        const isSlotAvailable =
          !docInfo?.slots_booked?.[dateKey]?.includes(
            formattedTime.toLowerCase()
          )

        if (isSlotAvailable) {
          timeSlots.push({
            datetime: new Date(currentDate),
            time: formattedTime
          })
        }

        currentDate.setMinutes(currentDate.getMinutes() + 30)
      }

      setDocSlots(prev => [...prev, timeSlots])
    }
  }

  /* ===================== BOOK APPOINTMENT ===================== */
  const bookAppointment = async () => {

    // ✅ ONLY REQUIRED FIX (DO NOT REMOVE)
    if (!slotTime) {
      toast.error('Please select a time slot')
      return
    }

    if (!token) {
      toast.warn('Login to book appointment')
      return navigate('/login')
    }

    try {
      const date = docSlots[slotIndex][0].datetime

      const slotDate =
        date.getDate() +
        "_" +
        (date.getMonth() + 1) +
        "_" +
        date.getFullYear()

      const { data } = await axios.post(
        backendURL + '/api/user/book-appointment',
        { docId, slotDate, slotTime },
        { headers: { token } }
      )

      if (data.success) {
        toast.success(data.message)
        getDoctorsData()
        navigate('/my-appointments')
      } else {
        toast.error(data.message)
      }

    } catch (error) {
      console.log(error)
      toast.error(error.message)
    }
  }

  /* ===================== EFFECTS ===================== */
  useEffect(() => {
    fetchDocInfo()
  }, [doctors, docId])

  useEffect(() => {
    if (docInfo) {
      getAvailableSlots()
    }
  }, [docInfo])

  useEffect(() => {
    if (docSlots.length > 0) {
      const firstValidIndex = docSlots.findIndex(day => day.length > 0)
      if (firstValidIndex !== -1) {
        setSlotIndex(firstValidIndex)
        setSlotTime('')
      }
    }
  }, [docSlots])

  /* ===================== UI ===================== */
  return docInfo && (
    <div>

      {/* Doctor Info */}
      <div className='flex flex-col sm:flex-row gap-4'>
        <img className='bg-primary w-full sm:max-w-72 rounded-lg' src={docInfo.image} alt="" />

        <div className='flex-1 border rounded-lg p-8 bg-white'>
          <p className='flex items-center gap-2 text-2xl font-medium'>
            {docInfo.name}
            <img className='w-5' src={assets.verified_icon} alt="" />
          </p>

          <p className='text-sm text-gray-600 mt-1'>
            {docInfo.degree} - {docInfo.speciality}
          </p>

          <p className='text-gray-500 mt-4'>
            Appointment fee:
            <span className='text-gray-700'> {currencySymbol}{docInfo.fees}</span>
          </p>
        </div>
      </div>

      {/* Booking Slots */}
      <div className='sm:ml-72 mt-6'>
        <p className='font-medium'>Booking slots</p>

        {/* Dates */}
        <div className='flex gap-3 mt-4 overflow-x-scroll'>
          {docSlots.map((item, index) => (
            item.length > 0 && (
              <div
                key={index}
                onClick={() => setSlotIndex(index)}
                className={`text-center py-6 min-w-16 rounded-full cursor-pointer
                ${slotIndex === index ? 'bg-primary text-white' : 'border'}`}
              >
                <p>{dayOfWeek[item[0].datetime.getDay()]}</p>
                <p>{item[0].datetime.getDate()}</p>
              </div>
            )
          ))}
        </div>

        {/* Time Slots */}
        <div className='flex gap-3 mt-4 overflow-x-scroll'>
          {docSlots[slotIndex]?.map((item, index) => (
            <p
              key={index}
              onClick={() => setSlotTime(item.time)}
              className={`whitespace-nowrap px-5 py-2 rounded-full cursor-pointer
              ${item.time === slotTime ? 'bg-primary text-white' : 'border text-gray-400'}`}
            >
              {item.time.replace(':00', '').toLowerCase()}
            </p>
          ))}
        </div>

        <button
          onClick={bookAppointment}
          className='bg-primary text-white px-14 py-3 rounded-full mt-6'
        >
          Book an Appointment
        </button>
      </div>

      <RelatedDoctor docId={docId} speciality={docInfo.speciality} />
    </div>
  )
}

export default Appointments
