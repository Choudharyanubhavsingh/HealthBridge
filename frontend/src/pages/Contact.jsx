import React from 'react'
import { assets } from '../assets/assets'

const Contact = () => {
  return (
    <div>

        <div className='text-center text-2xl pt-10 text-gray-500'>
            <p>CONTACT <span className='text-gray-700 font-semibold'>US</span></p>
        </div>

        {/* ↓ reduced margin and gap */}
        <div className='my-6 flex flex-col md:flex-row items-center justify-center gap-4 mb-20 text-sm'>

           <img 
              className="w-full max-w-[280px] md:max-w-[320px] rounded-lg object-contain" 
              src={assets.contact_image} 
              alt="Contact"
            />

            <div className='flex flex-col justify-center items-start gap-4'>
                <p className='font-semibold text-lg text-gray-600'>OUR OFFICE</p>
                <p className='text-gray-500'>54709 Willms Station <br />Suite 350, Washington, USA</p>
                <p className='text-gray-500'>Tel: (415) 555-0132 <br />Email: greatstackdev@gmial.com</p>
                <p className='font-semibold text-lg text-gray-600'>Careers at PRESCRIPTO</p>
                <p className='text-gray-500'>Learn more about our teams and job openings.</p>
                <button className='border border-black px-8 py-3 text-sm hover:bg-black hover:text-white transition-all duration-500'>Explore Jobs</button>
            </div>

        </div>

    </div>
  )
}

export default Contact
