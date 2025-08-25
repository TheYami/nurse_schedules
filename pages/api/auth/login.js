import { pool } from "@/lib/db";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export default async function handler(req, res){
    if (req.method !== 'POST'){
        return res.status(405).json({message: "Method not allowed"});
    }

    const {email, password} = req.body

    try{
        const result = await pool.query('SELECT * FROM users WHERE email = $1', [email])
        const user = result.rows[0]

        if(!user){
            return res.status(401).json({message: "Invalid email or password"})
        }

        const passwordMath = await bcrypt.compare(password, user.password)
        if(!passwordMath){
            return res.status(401).json({message: "Invalid password"})
        }

        const token = jwt.sign({
            userId : user.id,
            role : user.role
        },process.env.JWT_SECRET,{expiresIn: '1d'})

        res.status(200).json({token, role: user.role, message: "Login successful"})
    } catch (error) {
        console.error('Login error:', error)
        res.status(500).json({ message: 'Server error' })
  }
}