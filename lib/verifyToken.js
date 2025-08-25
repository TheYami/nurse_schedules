import jwt from 'jsonwebtoken';

export function verifyToken(req) {
    const authHeader = req.headers.authorization;
    if(!authHeader){
        return null
    }

    const token = authHeader.split(' ')[1];
    try{
        const decode = jwt.verify(token, process.env.JWT_SECRET);
        return decode;
    }catch (error) {
        console.error('Token verification error:', error);
        return null;
    }
}