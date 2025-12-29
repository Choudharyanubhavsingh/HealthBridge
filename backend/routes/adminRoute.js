import express from "express";
import { addDoctor,allDoctors,loginAdmin,appointmemtsAdmin,appointmemtCancle,adminDashbord } from "../controllers/adminController.js";
import upload from "../middlewares/multer.js";
import authAdmin from "../middlewares/authAdmin.js";
import { changeAvailability } from "../controllers/doctorController.js";

const adminRouter = express.Router();

// URL:  POST http://localhost:4000/api/admin/add-doctor
adminRouter.post("/add-doctor",authAdmin, upload.single("image"), addDoctor);
// REAL route for admin login
adminRouter.post("/login", loginAdmin)
adminRouter.post('/all-doctors',authAdmin, allDoctors)
// router.get('/test', (req, res) => res.send('ADMIN API WORKING'));
adminRouter.post('/change-availability',authAdmin,changeAvailability)
adminRouter.get('/appointments',authAdmin,appointmemtsAdmin)
adminRouter.post('/cancle-appointment',authAdmin,appointmemtCancle)
adminRouter.get('/dashboard',authAdmin,adminDashbord)

export default adminRouter;
