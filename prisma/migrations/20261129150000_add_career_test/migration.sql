-- CreateTable
CREATE TABLE "CareerTestAttempt" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "age" INTEGER,
    "answers" JSONB NOT NULL,
    "interestScores" JSONB NOT NULL,
    "aptitudeScores" JSONB NOT NULL,
    "code" TEXT NOT NULL,
    "consentAt" TIMESTAMP(3),
    "parentConsent" BOOLEAN NOT NULL DEFAULT false,
    "parentPhone" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CareerTestAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CareerTestAttempt_userId_idx" ON "CareerTestAttempt"("userId");

-- AddForeignKey
ALTER TABLE "CareerTestAttempt" ADD CONSTRAINT "CareerTestAttempt_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
