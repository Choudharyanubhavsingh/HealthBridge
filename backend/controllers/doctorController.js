import doctorModel from "../models/doctorModel.js";
import bcrypt from 'bcrypt'
import jwt from "jsonwebtoken";
import appointmentModel from "../models/appointmentModel.js";

const doctorList = async (req, res) => {
    try {
        const doctors = await doctorModel
            .find({})
            .select("-password -email");

        res.json({ success: true, doctors });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

const changeAvailability = async (req, res) => {
    try {
        const { docId } = req.body;
        const docData = await doctorModel.findById(docId);

        await doctorModel.findByIdAndUpdate(
            docId,
            { available: !docData.available }
        );

        res.json({
            success: true,
            message: "Availability status changed successfully"
        });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
}
// API login for doctor

const loginDoctor = async (req, res) => {
    try {
        const { email, password } = req.body;
        const doctor = await doctorModel.findOne({ email})
        if(!doctor){
            return res.json({ success: false, message: "Invalid credentials" });
        }

        const isMatch = await bcrypt.compare(password, doctor.password);

        if(isMatch){
            const token = jwt.sign({ id: doctor._id }, process.env.JWT_SECRET)
            res.json({ success: true, token });
        }
        else {
            res.json({ success: false, message: "Invalid credentials" });
        }
    }
    catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
}

// API to get doctor appointments for doctor panel

const appointmentsDoctor = async (req, res) => {
  try {
    const docId = req.docId; // ✅ FROM TOKEN

    const appointments = await appointmentModel.find({ docId });

    res.json({ success: true, appointments });
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};


// API to mark appointment as completed by doctor panel

const appointmentComplete = async (req, res) => {
    try {
        const  docId=req.docId;
        const {appointmentId } = req.body;

        const appointmentData = await appointmentModel.findById(appointmentId);
        if(appointmentData && appointmentData.docId.toString() === docId){
            await appointmentModel.findByIdAndUpdate(appointmentId, { isCompleted:true })
            return res.json({ success: true, message: "Appointment marked as completed" });
        }   
        else{
            return res.json({ success: false, message: "Mark Fail" });
        }
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
}

// API to mark appointment as not-completed by doctor panel

const appointmentCancel = async (req, res) => {
    try {
        const docId=req.docId;
        const {appointmentId } = req.body;

        const appointmentData = await appointmentModel.findById(appointmentId);
        if(appointmentData && appointmentData.docId.toString() === docId){
            await appointmentModel.findByIdAndUpdate(appointmentId, { cancelled:true })
            return res.json({ success: true, message: "Appointment cancelled" });
        }   
        else{
            return res.json({ success: false, message: "Cancellation Falied" });
        }
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
}

// API to get dashboard data for doctor panel 

const doctorDashboard = async (req, res) => {
    try {
        const docId = req.docId; // ✅ FROM TOKEN
        const appointments = await appointmentModel.find({ docId });
         let earnings = 0;
         appointments.map((item)=>{
            if(item.isCompleted ||item.payment){
                earnings+=item.amount
            }
         })
         let patient=[]

         appointments.map((item)=>{
            if(!patient.includes(item.userId.toString())){
                patient.push(item.userId.toString())
            }
            })

            const dashData={
                earnings,
                appointments:appointments.length,
                patients:patient.length,
                latestAppointments:appointments.reverse().slice(0,5)
            }

            res.json({ success: true, dashData });



    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
}

// API to get doctor profile for doctor panal
const doctorProfile = async (req, res) => {
    try {
        const docId = req.docId; // ✅ FROM TOKEN
        const profileData = await doctorModel.findById(docId).select("-password");
        res.json({ success: true, profileData });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
}

// API to update doctor profile from doctor panal
const updateDoctorProfile = async (req, res) => {
    try {
        const docId = req.docId; // ✅ FROM TOKEN
        const {fees,address,available}=req.body;
        await doctorModel.findByIdAndUpdate(docId,{fees,address,available})
        res.json({ success: true, message: "Profile updated successfully" })
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
}

export { doctorList,
    changeAvailability, 
    loginDoctor, 
    appointmentsDoctor, 
    appointmentComplete, 
    appointmentCancel, 
    doctorDashboard, 
    doctorProfile, 
    updateDoctorProfile 
}
