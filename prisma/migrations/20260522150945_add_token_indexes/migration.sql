-- CreateIndex
CREATE INDEX `PasswordResetToken_expiresAt_idx` ON `PasswordResetToken`(`expiresAt`);

-- CreateIndex
CREATE INDEX `VerificationToken_expiresAt_idx` ON `VerificationToken`(`expiresAt`);
