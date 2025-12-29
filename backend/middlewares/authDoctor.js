import jwt from "jsonwebtoken";

// doctor authentication middleware 
const authDoctor = async (req, res, next) => {
  try {
    const { dtoken } = req.headers;

    if (!dtoken) {
      return res.json({ success: false, message: "Unauthorized Access" });
    }

    const token_decode = jwt.verify(dtoken, process.env.JWT_SECRET);

    // ✅ DO NOT TOUCH req.body
    req.docId = token_decode.id;

    next();
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};

export default authDoctor;
