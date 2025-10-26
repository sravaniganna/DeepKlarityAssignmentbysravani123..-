import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
export interface AuthedRequest extends Request { userId?: string }
export default function auth(req: AuthedRequest, res: Response, next: NextFunction){ const hdr=req.headers.authorization; if(!hdr||!hdr.startsWith('Bearer ')) return res.status(401).json({error:'Unauthorized'}); const token=hdr.split(' ')[1]; try{ const payload=jwt.verify(token, process.env.JWT_SECRET||'secret') as any; req.userId=payload.id; next(); }catch{ return res.status(401).json({error:'Invalid token'}); } }
