import { BadRequestException, Body, Controller, Get, Headers, Param, Patch, Post, Query, Req, SetMetadata, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Request } from 'express';
import { StaffRole } from '@prisma/client';
import { StaffGuard, STAFF_ROLES } from '../restaurant/staff.guard';
import { EducationService } from './education.service';
import { ApplicationDecisionDto, ApplicationDto, ApplicationStatusDto, AttendanceDateDto, AttendanceDto, ContactInquiryDto, ContactStatusDto, CreateClassDto, CreateCourseDto, CreateEventDto, CreateFacultyDto, CreateGuardianDto, CreateInvoiceDto, CreateNoticeDto, CreateSessionDto, CreateStudentDto, GuardianLoginDto, PublicProgramsQueryDto, RecordPaymentDto, StudentActiveDto, StudentLoginDto, UpdateCourseDto, UpdateEventDto, UpdateFacultyDto, UpdateNoticeDto } from './education.dto';

type StaffRequest = Request & { staffUser: { id: string; role: StaffRole } };
const bearer = (value: string | undefined) => { if (!value || !/^Bearer [a-f0-9]{64}$/.test(value)) throw new BadRequestException('A valid student session is required.'); return value.slice(7); };

@Controller('education')
export class EducationController {
  constructor(private readonly education: EducationService) {}
  @Get('programs') programs(@Query() query: PublicProgramsQueryDto) { return this.education.programs(query.q, query.page, query.limit); }
  @Get('programs/:slug') program(@Param('slug') slug: string) { return this.education.program(slug); }
  @Get('faculty') faculty() { return this.education.faculty(); }
  @Get('notices') notices() { return this.education.publicNotices(); }
  @Get('events') events() { return this.education.publicEvents(); }
  @Post('applications') @Throttle({ default: { ttl: 60000, limit: 3 } }) apply(@Body() input: ApplicationDto) { return this.education.apply(input); }
  @Post('applications/status') @Throttle({ default: { ttl: 60000, limit: 8 } }) status(@Body() input: ApplicationStatusDto) { return this.education.applicationStatus(input.reference, input.tracker); }
  @Post('contact') @Throttle({ default: { ttl: 60000, limit: 4 } }) contact(@Body() input: ContactInquiryDto) { return this.education.contact(input); }
}

@Controller('education/admin')
@UseGuards(StaffGuard)
@SetMetadata(STAFF_ROLES, [StaffRole.ADMIN])
export class EducationAdminController {
  constructor(private readonly education: EducationService) {}
  @Get('applications') applications() { return this.education.applications(); }
  @Get('contact') inquiries() { return this.education.adminInquiries(); }
  @Patch('contact/:id') inquiryStatus(@Param('id') id: string,@Body() input: ContactStatusDto,@Req() req: StaffRequest) { return this.education.setInquiryStatus(id,input,req.staffUser.id); }
  @Patch('applications/:id') decide(@Param('id') id: string, @Body() input: ApplicationDecisionDto, @Req() req: StaffRequest) { return this.education.decideApplication(id, input, req.staffUser.id); }
  @Post('applications/:id/student') student(@Param('id') id: string, @Body() input: CreateStudentDto, @Req() req: StaffRequest) { return this.education.createStudentFromApplication(id, input.initialPassword, req.staffUser.id); }
  @Post('sessions') session(@Body() input: CreateSessionDto, @Req() req: StaffRequest) { return this.education.createSession(input, req.staffUser.id); }
  @Post('courses') course(@Body() input: CreateCourseDto, @Req() req: StaffRequest) { return this.education.createCourse(input, req.staffUser.id); }
  @Patch('courses/:id') updateCourse(@Param('id') id:string,@Body() input:UpdateCourseDto,@Req() req:StaffRequest){return this.education.updateCourse(id,input,req.staffUser.id);}
  @Post('classes') createClass(@Body() input: CreateClassDto, @Req() req: StaffRequest) { return this.education.createClass(input, req.staffUser.id); }
  @Post('faculty') createFaculty(@Body() input: CreateFacultyDto, @Req() req: StaffRequest) { return this.education.createFaculty(input, req.staffUser.id); }
  @Get('faculty') adminFaculty() { return this.education.adminFaculty(); }
  @Patch('faculty/:id') updateFaculty(@Param('id') id:string,@Body() input:UpdateFacultyDto,@Req() req:StaffRequest){return this.education.updateFaculty(id,input,req.staffUser.id);}
  @Post('notices') notice(@Body() input: CreateNoticeDto, @Req() req: StaffRequest) { return this.education.createNotice(input, req.staffUser.id); }
  @Get('notices') notices(){return this.education.adminNotices();}
  @Patch('notices/:id') updateNotice(@Param('id') id:string,@Body() input:UpdateNoticeDto,@Req() req:StaffRequest){return this.education.updateNotice(id,input,req.staffUser.id);}
  @Post('events') event(@Body() input: CreateEventDto, @Req() req: StaffRequest) { return this.education.createEvent(input, req.staffUser.id); }
  @Get('events') events(){return this.education.adminEvents();}
  @Patch('events/:id') updateEvent(@Param('id') id:string,@Body() input:UpdateEventDto,@Req() req:StaffRequest){return this.education.updateEvent(id,input,req.staffUser.id);}
  @Get('courses') courses() { return this.education.adminCourses(); }
  @Get('sessions') sessions() { return this.education.adminSessions(); }
  @Get('students') students() { return this.education.adminStudents(); }
  @Get('invoices') invoices() { return this.education.adminInvoices(); }
  @Post('students/:id/invoices') invoice(@Param('id') id: string, @Body() input: CreateInvoiceDto, @Req() req: StaffRequest) { if (input.studentId !== id) throw new BadRequestException('Invoice student does not match route.'); return this.education.createInvoice(input, req.staffUser.id); }
  @Post('students/:id/guardian') guardian(@Param('id') id: string, @Body() input: CreateGuardianDto, @Req() req: StaffRequest) { return this.education.createGuardian(id,input,req.staffUser.id); }
  @Patch('students/:id') studentAccess(@Param('id') id: string, @Body() input: StudentActiveDto, @Req() req: StaffRequest) { return this.education.setStudentActive(id,input.active,req.staffUser.id); }
  @Post('invoices/:id/payments') payment(@Param('id') id: string, @Body() input: RecordPaymentDto, @Req() req: StaffRequest) { return this.education.recordPayment(id, input, req.staffUser.id); }
}

@Controller('education/student')
export class EducationStudentController {
  constructor(private readonly education: EducationService) {}
  @Post('auth/login') @Throttle({ default: { ttl: 60000, limit: 5 } }) login(@Body() input: StudentLoginDto) { return this.education.login(input.email, input.password); }
  @Get('me') dashboard(@Headers('authorization') value: string) { return this.education.studentDashboard(bearer(value)); }
  @Post('auth/logout') logout(@Headers('authorization') value: string) { return this.education.logout(bearer(value)); }
}

@Controller('education/guardian')
export class EducationGuardianController {
  constructor(private readonly education: EducationService) {}
  @Post('auth/login') @Throttle({ default: { ttl: 60000, limit: 5 } }) login(@Body() input: GuardianLoginDto) { return this.education.guardianLogin(input); }
  @Get('me') dashboard(@Headers('authorization') value: string) { return this.education.guardianDashboard(bearer(value)); }
  @Post('auth/logout') logout(@Headers('authorization') value: string) { return this.education.guardianLogout(bearer(value)); }
}

@Controller('education/teacher')
@UseGuards(StaffGuard)
@SetMetadata(STAFF_ROLES, [StaffRole.ADMIN, StaffRole.MANAGER])
export class EducationTeacherController {
  constructor(private readonly education: EducationService) {}
  @Get('classes') classes(@Req() req: StaffRequest) { return this.education.teacherClasses(req.staffUser.id); }
  @Get('classes/:id/students') roster(@Param('id') id: string, @Query() query: AttendanceDateDto, @Req() req: StaffRequest) { return this.education.teacherRoster(req.staffUser.id,id,query.date); }
  @Post('classes/:id/attendance') attendance(@Param('id') id: string, @Body() input: AttendanceDto, @Req() req: StaffRequest) { return this.education.recordAttendance(req.staffUser.id,id,input); }
}
