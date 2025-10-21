import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();
import User from "../models/user.js";

const router=express.Router();

router.post("/register",async(req,res)=>{

    try {
        const {name,email,password}=req.body;
            if(!name||!email||!password){
                return res.status(400).json({message:"All fields are required"});
            }
            const user=await User.findOne({email});
            if(user){
                return res.status(400).json({message:"User already exists"});
            }
            const hashedPassword=await bcrypt.hash(password,10);
            const newUser=new User({name,email,password:hashedPassword});
            const savedUser=await newUser.save();
            res.status(201).json({message:"User registered successfully",savedUser});
          
          

        
    } catch (error) {
        console.log(error);
        res.status(500).json({message:"Internal server error"});
    }
    
})
 
router.post("/login",async(req,res)=>{
    const {email,password}=req.body;
    try {
        const user=await User.findOne({email});
        if(!user){
            return res.status(400).json({message:"User not found"});
        }
        const isPasswordValid=await bcrypt.compare(password,user.password);
        if(!isPasswordValid){
            return res.status(400).json({message:"Invalid password"});
        }
        const token = jwt.sign({
            _id:user._id,
            name:user.name,
            email:user.email,
            password:user.password
        },process.env.jwt_secret,{
            expiresIn:"1D"
        });
        res.status(200).json({message:"User logged in successfully",token});
        
        
    } catch (error) {
        console.log(error);
        res.status(500).json({message:"Internal server error"});
    }
    
})

export default router;
