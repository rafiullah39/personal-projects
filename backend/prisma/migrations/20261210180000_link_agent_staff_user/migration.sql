ALTER TABLE "AgentProfile" ADD COLUMN "staffUserId" TEXT;
CREATE UNIQUE INDEX "AgentProfile_staffUserId_key" ON "AgentProfile"("staffUserId");
ALTER TABLE "AgentProfile" ADD CONSTRAINT "AgentProfile_staffUserId_fkey" FOREIGN KEY ("staffUserId") REFERENCES "StaffUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;
UPDATE "AgentProfile" AS a SET "staffUserId" = s."id" FROM "StaffUser" AS s WHERE lower(s."email") = lower(a."email");
