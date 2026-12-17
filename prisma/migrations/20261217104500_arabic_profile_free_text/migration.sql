-- AlterTable
ALTER TABLE "PatientProfile" ADD COLUMN     "addressAr" TEXT,
ADD COLUMN     "allergiesAr" TEXT,
ADD COLUMN     "chronicDiseasesAr" TEXT,
ADD COLUMN     "dentalConcernsAr" TEXT,
ADD COLUMN     "medicationsAr" TEXT,
ADD COLUMN     "symptomsAr" TEXT;

-- AlterTable
ALTER TABLE "StudentProfile" ADD COLUMN     "clinicalExperienceAr" TEXT,
ADD COLUMN     "qualificationsAr" TEXT;

