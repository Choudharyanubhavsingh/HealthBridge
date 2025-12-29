import validator from 'validator';
import bcrypt from 'bcrypt';
import userModel from '../models/userModel.js';
import jwt from 'jsonwebtoken';
import {v2 as cloudinary} from 'cloudinary';
import doctorModel from '../models/doctorModel.js';
import appointmentModel from '../models/appointmentModel.js';
import razorpay from 'razorpay';



// API to register user
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check for missing fields
        if (!name || !email || !password) {
            return res.json({ success: false, message: "Missing Details" });
        }

        // Email validation
        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: "Invalid Email" });
        }

        // Password strength validation
        if (password.length < 8) {
            return res.json({
                success: false,
                message: "Password must be at least 8 characters long"
            });
        }

        // Hash the password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const userData={
            name,
            email,
            password: hashedPassword   
        }

        const newUser= new userModel(userData);
        const user= await newUser.save();

        const token = jwt.sign({ id:user._id},process.env.JWT_SECRET )

        res.json({success:true,token})



    } catch (error) {
        console.error(error);
        return res.json({ success: false, message: error.message });
    }
}

//Api for user login

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await userModel.findOne({ email });
        if (!user) {
            return res.json({ success: false, message: "User does not exist" });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (isMatch) {
            const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
            return res.json({ success: true, token });
        } else {
            return res.json({ success: false, message: "Invalid credentials" });
        }

    } catch (error) {
        console.log(error);
        return res.json({ success: false, message: error.message });
    }
}

// API for user profile data

const getProfile = async (req, res) => {
  try {
    const userId = req.userId;

    const userData = await userModel
      .findById(userId)
      .select("-password");

    res.json({ success: true, userData });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// API to update user Profile

const updateProfile = async (req, res) => {
  try {
    const userId = req.userId; // set by authUser
    const { name, phone, address, dob, gender } = req.body;
    const imageFile = req.file;

    if (!name || !phone || !address || !dob || !gender) {
      return res.json({ success: false, message: "Missing Details" });
    }

    // parse address only if it's a JSON string
    let addressParsed = address;
    try {
      if (typeof address === 'string') addressParsed = JSON.parse(address);
    } catch (e) {
      // ignore parse error and keep original string if parsing fails,
      // or return an error if you require a JSON object
      return res.json({ success: false, message: "Invalid address format" });
    }

    await userModel.findByIdAndUpdate(userId, { name, phone, address: addressParsed, dob, gender });

    if (imageFile) {
      // upload image to cloudinary (note: ensure you imported cloudinary as cloudinary and configured it)
      const imageUpload = await cloudinary.uploader.upload(imageFile.path, { resource_type: 'image' });
      const imageURL = imageUpload.secure_url;
      await userModel.findByIdAndUpdate(userId, { image: imageURL });
    }

    res.json({ success: true, message: "Profile updated" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
}

// API to book appointment

const bookAppointment = async (req, res) => {
  try {
    const userId = req.userId;
    const { docId, slotDate, slotTime } = req.body;

    // 🔴 REQUIRED FIX (TIME NORMALIZATION)
    const normalizedSlotTime = slotTime.toLowerCase();

    const docData = await doctorModel.findById(docId).select("-password");

    if (!docData.available) {
      return res.json({ success: false, message: "Doctor is not available" });
    }

    let slots_booked = docData.slots_booked || {};

    if (slots_booked[slotDate]) {
      if (slots_booked[slotDate].includes(normalizedSlotTime)) {
        return res.json({ success: false, message: "Slot not available" });
      } else {
        slots_booked[slotDate].push(normalizedSlotTime);
      }
    } else {
      slots_booked[slotDate] = [];
      slots_booked[slotDate].push(normalizedSlotTime);
    }

    const userData = await userModel.findById(userId).select("-password");
    delete docData.slots_booked;

    const appointmentData = {
      userId,
      docId,
      userData,
      docData,
      amount: docData.fees,
      slotDate,
      slotTime, // keep original format for UI
      date: Date.now()
    };

    const newAppointment = new appointmentModel(appointmentData);
    await newAppointment.save();

    // ✅ SAVE SLOTS IN DOCTOR
    await doctorModel.findByIdAndUpdate(docId, { slots_booked });

    res.json({ success: true, message: "Appointment booked successfully" });

  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// API to get user Appointments

const listAppointments = async (req, res) => {
    try {
        const userId = req.userId; // ✅ FIX
        const appointments = await appointmentModel.find({ userId });

        res.json({ success: true, appointments });
    }
    catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

// API to cancle the appointmemt

const cancelAppointment = async (req, res) => {
  try {
    const userId = req.userId;
    const { appointmentId } = req.body;

    const appointmentData = await appointmentModel.findById(appointmentId);

    // verify appointment belongs to user
    if (appointmentData.userId.toString() !== userId) {
      return res.json({ success: false, message: "Unauthorized action" });
    }

    // ❌ findByIdAndDelete cannot update
    // ✅ soft delete fix
    await appointmentModel.findByIdAndUpdate(
      appointmentId,
      { cancelled: true }
    );

    // release slot in doctor model
    const { docId, slotDate, slotTime } = appointmentData;
    const doctorData = await doctorModel.findById(docId);

    let slots_booked = doctorData.slots_booked;
    slots_booked[slotDate] = slots_booked[slotDate].filter(
      e => e !== slotTime.toLowerCase()
    );

    await doctorModel.findByIdAndUpdate(docId, { slots_booked });

    res.json({ success: true, message: "Appointment cancelled successfully" });

  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
}

const razorpayInstance = new razorpay({
    key_id:process.env.RAZORPAY_KEY_ID,
    key_secret:process.env.RAZORPAY_KEY_SECRET
})

// Api to make pament of appointment using Razorpay
const paymentRazorpay = async (req, res) => {

    try{
      const{ appointmentId}= req.body;
      const appointmentData= await appointmentModel.findById(appointmentId);

      if(!appointmentData || appointmentData.cancelled){
        return res.json({success:false,message:"Appointment Cancelled or not found"});
      }
      // Creating options for razorpay order
      const options={
        amount: appointmentData.amount * 100, // amount in the smallest currency unit
        currency: process.env.CURRENCY,
        receipt: appointmentId
      }
      
      const order= await razorpayInstance.orders.create(options);
      
      res.json({success:true,order })

    }catch(error){
      console.log(error);
      res.json({success:false,message:error.message})
    }  

}

// API to verify payment of razorpay

const verifyRazorpay = async (req, res) => {
    try {
      const{razorpay_order_id} = req.body;
      const orderInfo = await razorpayInstance.orders.fetch(razorpay_order_id);

      if(orderInfo.status === 'paid'){
        await appointmentModel.findByIdAndUpdate(orderInfo.receipt, { payment: true })
        res.json({ success: true, message: "Payment verified successfully" })

      } else{
        res.json({ success: false, message: "Payment not verified" })
      }

    } catch (error) {
      console.log(error);
      res.json({ success: false, message: error.message })
    }
  }

export { registerUser, loginUser,getProfile,updateProfile,bookAppointment,listAppointments,cancelAppointment,paymentRazorpay,verifyRazorpay };
