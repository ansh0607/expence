import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

export const authMiddleware=(req,res,next)=>{
    const token=req.header("Authorization");
    if(!token){
        return res.status(401).json({message:"Unauthorized"});
    }
    try {
        const tok = token.split(" ")[1];
        const decoded = jwt.verify(tok,process.env.jwt_secret);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({message:"Unauthorized"});
    }
}