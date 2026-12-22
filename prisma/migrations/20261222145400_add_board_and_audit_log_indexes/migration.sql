-- CreateIndex
CREATE INDEX "Board_orgId_idx" ON "Board"("orgId");

-- CreateIndex
CREATE INDEX "AuditLog_orgId_createdAt_idx" ON "AuditLog"("orgId", "createdAt");

-- CreateIndex
CREATE INDEX "AuditLog_orgId_entityId_idx" ON "AuditLog"("orgId", "entityId");
