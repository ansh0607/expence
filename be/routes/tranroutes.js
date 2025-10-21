import express from "express";
import dotenv from "dotenv";
dotenv.config();
import Transaction from "../models/tran.js";
import { authMiddleware } from "../middelware/authmiddelware.js";
const router=express.Router();

router.post("/addtransaction",authMiddleware,async(req,res)=>{
    try {
        const {type,amount,description,category}=req.body;
        const transaction=new Transaction({
            type,
            amount,
            description,
            category,
            user:req.user._id
        })
        const savedTransaction=await transaction.save();
        res.status(201).json({message:"Transaction added successfully",savedTransaction});
    } catch (error) {
        console.log(error);
        res.status(500).json({message:"Internal server error"});
    }
})


router.get("/gettransactions",authMiddleware,async(req,res)=>{
    try {
        const transactions=await Transaction.find({user:req.user._id});
        res.status(200).json({message:"Transactions fetched successfully",transactions});
    } catch (error) {
        console.log(error);
        res.status(500).json({message:"Internal server error"});
    }
})

export default router;