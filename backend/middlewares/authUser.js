import jwt from "jsonwebtoken";

// user authentication middleware 
const authUser = async (req, res, next) => {
  try {
    const { token } = req.headers;

    if (!token) {
      return res.json({ success: false, message: "Unauthorized Access" });
    }

    const token_decode = jwt.verify(token, process.env.JWT_SECRET);

    // ✅ DO NOT TOUCH req.body
    req.userId = token_decode.id;

    next();
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};

export default authUser;
