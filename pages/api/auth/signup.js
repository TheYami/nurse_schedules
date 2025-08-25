import {pool} from '../../../lib/db'
import bcrypt from 'bcrypt'

export default async function handler(req, res) {
    if (req.method !== "POST"){
        return res.status(405).json({message: "Method not allowed"})
    }

    const {name, email , password}  = req.body

    if (!name || !email || !password){
        return res.status(422).json({message: "Missing required fields"})
    }

    try {
        const existingEmail = await pool.query('SELECT * FROM users WHERE email = $1', [email])
        if (existingEmail.rows.length > 0){
            return res.status(422).json({message: "Email already exists"})
        }

        const hasdedPassword = await bcrypt.hash(password, 12)

        await pool.query(
            'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4)',
            [name, email, hasdedPassword, 'nurse']
        )

        return res.status(201).json({message: "User created successfully"})
    }catch(error){
        console.error("Error creating user:", error)
        return res.status(500).json({message: "Internal server error"})
    }
}