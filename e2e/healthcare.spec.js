const { test, expect } = require('@playwright/test');
const { AxeBuilder } = require('@axe-core/playwright');
const { PrismaClient } = require('@prisma/client');
const { randomBytes, scryptSync, randomUUID } = require('node:crypto');
process.env.DATABASE_URL??='postgresql://personal_projects:local_password@localhost:5432/personal_projects?schema=public';
test.use({baseURL:'http://127.0.0.1:3110'});
const db=new PrismaClient();
let inquiryId;

test('clinic site explains appointment status and handles unpublished clinic content safely',async({page})=>{
 await page.goto('/');
 await expect(page.getByRole('heading',{name:/Care that meets you/})).toBeVisible();
 await expect(page.getByText('Our services are being prepared.')).toBeVisible();
 await expect(page.getByText('Clinician profiles will appear here.')).toBeVisible();
 await expect(page.getByRole('link',{name:'Clinic team access ↗'})).toHaveAttribute('href','/admin.html');
 await expect(page.getByRole('button',{name:'Request a visit'})).toBeVisible();
 const results=await new AxeBuilder({page}).analyze();expect(results.violations).toEqual([]);
});

test('general inquiries persist and patient login is presented as a separate flow',async({page})=>{
 await page.goto('/#contact');
 await page.locator('#inquiry-form [name="name"]').fill('General Inquiry Test');
 await page.locator('#inquiry-form [name="email"]').fill(`clinic-${Date.now()}@example.test`);
 await page.locator('#inquiry-form [name="message"]').fill('Could you please confirm the clinic opening hours?');
 const posted=page.waitForResponse(r=>r.url().includes('/api/healthcare/inquiries')&&r.request().method()==='POST');
 await page.getByRole('button',{name:/Send a general question/}).click();
 const inquiryResponse=await posted;expect(inquiryResponse.status()).toBe(201);inquiryId=(await inquiryResponse.json()).id;
 await expect(page.getByRole('status')).toContainText('Your general question was received');
 await page.getByRole('button',{name:/Patient sign in/}).click();
 await expect(page.getByRole('dialog')).toBeVisible();
 await expect(page.getByRole('heading',{name:/Your next step/})).toBeVisible();
});

test('clinic workspace requires staff authentication and meets basic accessibility checks',async({page})=>{
 await page.goto('/admin.html');
 await expect(page.getByRole('heading',{name:/Care team workspace/})).toBeVisible();
 await expect(page.getByLabel('Work email')).toBeVisible();
 await expect(page.getByLabel('Password')).toBeVisible();
 await expect(page.getByRole('button',{name:/Sign in/})).toBeVisible();
 const results=await new AxeBuilder({page}).analyze();expect(results.violations).toEqual([]);
});

test('assigned receptionist can review and confirm an appointment in the staff workspace',async({page})=>{
 const id=randomUUID(),salt=randomBytes(16).toString('hex'),password='clinic-e2e-staff-password-123',user=await db.staffUser.create({data:{email:`clinic-ui-${id}@example.test`,passwordHash:`${salt}:${scryptSync(password,salt,64).toString('hex')}`,role:'MANAGER'}});let department,doctor,patient,slot,appointment;
 try{
  await db.healthcareReceptionist.create({data:{staffUserId:user.id,displayName:'Fixture Receptionist'}});
  department=await db.healthcareDepartment.create({data:{name:`Test Care ${id.slice(0,6)}`,slug:`test-care-${id.slice(0,8)}`,summary:'Synthetic department fixture for browser coverage.',published:true}});
  doctor=await db.healthcareDoctor.create({data:{staffUserId:null,departmentId:department.id,name:'Synthetic Clinician',slug:`synthetic-${id.slice(0,8)}`,credentials:'Automated test fixture',biography:'A synthetic profile used only by isolated browser tests.',published:true}});
  patient=await db.healthcarePatient.create({data:{name:'Synthetic Patient',email:`patient-${id}@example.test`,passwordHash:`${salt}:${scryptSync(password,salt,64).toString('hex')}`}});
  slot=await db.healthcareAvailabilitySlot.create({data:{doctorId:doctor.id,startsAt:new Date(Date.now()+8*86400000),endsAt:new Date(Date.now()+8*86400000+30*60000),timezone:'UTC',active:false}});
  appointment=await db.healthcareAppointment.create({data:{patientId:patient.id,doctorId:doctor.id,slotId:slot.id,status:'REQUESTED'}});
  await page.goto('/admin.html');await page.getByLabel('Work email').fill(user.email);await page.getByLabel('Password').fill(password);await page.getByRole('button',{name:/Sign in/}).click();
  await expect(page.getByRole('heading',{name:'Appointment requests'})).toBeVisible();await expect(page.getByText('Synthetic Patient')).toBeVisible();const results=await new AxeBuilder({page}).analyze();expect(results.violations).toEqual([]);await page.getByRole('button',{name:'Confirm'}).click();await expect(page.locator('.status-confirmed')).toContainText('CONFIRMED');
 }finally{
  if(appointment)await db.healthcareAppointment.delete({where:{id:appointment.id}});if(slot)await db.healthcareAvailabilitySlot.delete({where:{id:slot.id}});if(patient)await db.healthcarePatient.delete({where:{id:patient.id}});if(doctor)await db.healthcareDoctor.delete({where:{id:doctor.id}});if(department)await db.healthcareDepartment.delete({where:{id:department.id}});await db.healthcareReceptionist.deleteMany({where:{staffUserId:user.id}});await db.staffSession.deleteMany({where:{userId:user.id}});await db.staffUser.delete({where:{id:user.id}});
 }
});

test.afterAll(async()=>{if(inquiryId)await db.healthcareInquiry.deleteMany({where:{id:inquiryId}});await db.$disconnect();});
