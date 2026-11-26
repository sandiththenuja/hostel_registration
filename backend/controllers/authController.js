import jwt from "jsonwebtoken"
import {User} from "../models/User.js"

const generateToken = (id) => {
    return jwt.sign({id}, process.env.JWT_SECRET, {
        expiresIn: "7d"
    })
}

export const registerUser = async(req, res) => {
    const {name, password} = req.body

    try {
        if(!name|| !password){
            return res.status(400).json({message: "Fill all fields"})
        }

        // check user exists
        const userExists = await User.findOne({name})
        if(userExists){
            return res.status(400).json({message: "User already exuxts"})
        }

        const user = await User.create({name, password})

        if(user){
            res.status(201).json({
                message: "User registered successfully", 
                token: generateToken(user._id)})
        }else{
            res.status(400).json({message: "Invalid user data"})
        }
    } catch (error) {
        res.status(500).json({message: "Server Error", error: error.message})
    }
}

export const loginUser = async(req, res) => {
    const {name, password} = req.body

    try {
        const user = await User.findOne({name}).select("+password")

        if(user && (await user.matchPassword(password))){
            res.json({
                message: "Login successfull",
                _id: user._id,
                name: user.name,
                token: generateToken(user._id)
            })
        }else{
            res.status(401).json({message: "Invalid data"})
        }

        
    } catch (error) {
        res.status(500).json({message: "Server Error", error: error.message})
    }
}

