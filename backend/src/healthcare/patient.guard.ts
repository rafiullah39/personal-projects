import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { PrismaService } from '../prisma.service';
export const patientTokenHash = (token: string) => createHash('sha256').update(token).digest('hex');
@Injectable()
export class PatientGuard implements CanActivate {
  constructor(private readonly db: PrismaService) {}
  async canActivate(context: ExecutionContext) {
    const req=context.switchToHttp().getRequest(); const header=req.headers.authorization;
    if(typeof header!=='string'||!/^Bearer [a-f0-9]{64}$/.test(header)) throw new UnauthorizedException();
    const session=await this.db.healthcarePatientSession.findUnique({where:{tokenHash:patientTokenHash(header.slice(7)),},include:{patient:true}});
    if(!session||session.expiresAt<=new Date()||!session.patient.active) throw new UnauthorizedException();
    req.patient={id:session.patient.id}; return true;
  }
}
