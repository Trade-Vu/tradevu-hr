import React, { useState, useEffect } from "react";
import apiClient from "@/api/client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import { useAuth } from "@/lib/AuthContext";
import { uploadToCloudinary } from "@/utils/cloudinary";
import { isFeatureEnabled } from "@/lib/featureFlags";
import { getRefId } from "@/lib/utils";
import { useDepartments } from "@/hooks/useDepartmentsQuery";
import { parseEmployeeCSV } from "@/components/profile-completion/csvParser";
import PersonalInfoStep from "@/components/profile-completion/PersonalInfoStep";
import IdentityVerificationStep from "@/components/profile-completion/IdentityVerificationStep";
import EmployeeCsvImportStep from "@/components/profile-completion/EmployeeCsvImportStep";
import ProfileWizardFooter from "@/components/profile-completion/ProfileWizardFooter";

export default function ProfileCompletionWizard() {
  const { user, checkAppState } = useAuth();
  const employeeId = getRefId(user?.employeeId) || getRefId(user?.employee);
  const isHRAdmin = user?.role === "HR_ADMIN";
  const hasCSVStep = isHRAdmin && isFeatureEnabled("CSV_IMPORT");
  const totalSteps = hasCSVStep ? 3 : 2;
  const [step, setStep] = useState(1);

  const [csvFile, setCsvFile] = useState(null);
  const [csvPreview, setCsvPreview] = useState([]);
  const [csvError, setCsvError] = useState("");
  const [isImporting, setIsImporting] = useState(false);
  const [importResults, setImportResults] = useState(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [identityType, setIdentityType] = useState("nationalId");
  const [identityNumber, setIdentityNumber] = useState("");

  const [formData, setFormData] = useState({
    phone: "",
    privateEmail: "",
    dateOfBirth: "",
    gender: "",
    maritalStatus: "",
    nationality: "",
    nationalId: "",
    passportNumber: "",
  });

  const [documentData, setDocumentData] = useState({
    name: "ID Document",
    category: "Identity",
    file: null,
  });

  const { data: employeeDataObj } = useQuery({
    queryKey: ["employee", employeeId],
    queryFn: async () => {
      const res = await apiClient.get(`/employees/${employeeId}`);
      return { employee: res?.data || res };
    },
    enabled: !!employeeId,
  });

  const { data: departments = [] } = useDepartments({ enabled: hasCSVStep });

  useEffect(() => {
    if (!employeeDataObj?.employee) return;
    const emp = employeeDataObj.employee;
    let formattedDob = "";
    if (emp.dateOfBirth) {
      try {
        const d = new Date(Number(emp.dateOfBirth) || emp.dateOfBirth);
        if (!isNaN(d.getTime())) {
          formattedDob = d.toISOString().split("T")[0];
        }
      } catch {
        // Ignore date parse errors
      }
    }

    setFormData((prev) => ({
      ...prev,
      phone: emp.phone || prev.phone,
      privateEmail: emp.privateEmail || prev.privateEmail,
      dateOfBirth: formattedDob || prev.dateOfBirth,
      gender: emp.gender
        ? emp.gender.charAt(0).toUpperCase() + emp.gender.slice(1).toLowerCase()
        : prev.gender,
      maritalStatus: emp.maritalStatus
        ? emp.maritalStatus.charAt(0).toUpperCase() + emp.maritalStatus.slice(1).toLowerCase()
        : prev.maritalStatus,
      nationality: emp.nationality || prev.nationality,
      nationalId: emp.nationalId || prev.nationalId,
      passportNumber: emp.passportNumber || prev.passportNumber,
    }));

    if (emp.nationalId) {
      setIdentityType("nationalId");
      setIdentityNumber(emp.nationalId);
    } else if (emp.passportNumber) {
      setIdentityType("passport");
      setIdentityNumber(emp.passportNumber);
    }
  }, [employeeDataObj]);

  const workEmail = (user?.email || employeeDataObj?.employee?.email || "").trim().toLowerCase();
  const isPrivateEmailSameAsWork = Boolean(
    formData.privateEmail &&
      workEmail &&
      formData.privateEmail.trim().toLowerCase() === workEmail
  );

  const handleNext = () => {
    if (step !== 1) return;
    if (
      !formData.phone ||
      !formData.privateEmail ||
      !formData.dateOfBirth ||
      !formData.gender ||
      !formData.maritalStatus ||
      !formData.nationality
    ) {
      toast.error("Please fill in all personal information fields");
      return;
    }
    if (isPrivateEmailSameAsWork) {
      toast.error("Private email cannot be the same as your work / login email");
      return;
    }
    setStep(2);
  };

  const handleBack = () => setStep((prev) => prev - 1);

  const handleCSVFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setCsvFile(file);
    setCsvError("");
    setImportResults(null);
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = parseEmployeeCSV(event.target.result, departments);
        setCsvPreview(parsed.slice(0, 5));
      } catch (err) {
        setCsvError(err.message);
        setCsvPreview([]);
        setCsvFile(null);
      }
    };
    reader.readAsText(file);
  };

  const handleCSVImport = async () => {
    if (!csvFile) {
      toast.error("Please select a CSV file first");
      return;
    }
    try {
      setIsImporting(true);
      const text = await csvFile.text();
      const employees = parseEmployeeCSV(text, departments);
      const res = await apiClient.post("/employees/bulk-import", { employees });
      const createdCount = res?.data?.created ?? res?.created ?? employees.length;
      setImportResults(employees);
      toast.success(`Successfully imported ${createdCount} employees!`);
    } catch (err) {
      console.error("CSV import error:", err);
      toast.error(err.message || "Failed to import employees. Please check your CSV format.");
    } finally {
      setIsImporting(false);
    }
  };

  const handleSubmit = async () => {
    if (!identityNumber) {
      toast.error("Please enter your identity document number");
      return;
    }
    if (!documentData.file) {
      toast.error("Please select a document to upload");
      return;
    }

    try {
      setIsSubmitting(true);
      await apiClient.patch(`/employees/${employeeId}`, {
        phone: formData.phone,
        privateEmail: formData.privateEmail,
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender?.toUpperCase(),
        maritalStatus: formData.maritalStatus?.toUpperCase(),
        nationality: formData.nationality,
        nationalId: identityType === "nationalId" ? identityNumber : undefined,
        passportNumber: identityType === "passport" ? identityNumber : undefined,
      });

      const uploadResult = await uploadToCloudinary(documentData.file);
      if (!uploadResult || !uploadResult.secure_url) {
        console.error("Cloudinary uploadResult:", uploadResult);
        throw new Error("Failed to upload document to cloud storage: missing secure_url");
      }

      await apiClient.post("/documents", {
        employeeId,
        name: documentData.name,
        category: "id",
        fileUrl: uploadResult.secure_url,
        fileType: documentData.file.name.split(".").pop() || "pdf",
        fileSize: documentData.file.size,
      });

      if (hasCSVStep) {
        toast.success("Identity verified! Now let's import your employees.");
        setStep(3);
      } else {
        await apiClient.post("/users/clear-profile-gate");
        toast.success("Profile completed successfully!");
        await checkAppState();
      }
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Failed to complete profile. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFinishAfterCSV = async () => {
    try {
      setIsSubmitting(true);
      await apiClient.post("/users/clear-profile-gate");
      toast.success("Setup complete! Taking you to your dashboard...");
      await checkAppState();
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Failed to finalize setup. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-slate-50">
      <div className="w-full max-w-2xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-slate-900">Welcome to Tradevu!</h1>
          <p className="mt-2 text-slate-600">Please complete your employee profile to get started.</p>
        </div>

        <Card className="shadow-sm border-slate-200">
          <CardHeader>
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-slate-500">
                Step {step} of {totalSteps}
              </span>
              <div className="flex gap-1">
                {Array.from({ length: totalSteps }, (_, i) => i + 1).map((i) => (
                  <div
                    key={i}
                    className={`h-2 w-16 rounded-full ${i <= step ? "bg-indigo-600" : "bg-slate-200"}`}
                  />
                ))}
              </div>
            </div>
            <CardTitle>
              {step === 1
                ? "Personal Information"
                : step === 2
                ? "Identity Verification"
                : "Import Employees"}
            </CardTitle>
            <CardDescription>
              {step === 1 && "Please provide your basic contact and demographic details."}
              {step === 2 &&
                "Please select an identity document type, provide its number, and upload a clear copy."}
              {step === 3 &&
                "Upload a CSV file to bulk-import your existing employees into the system."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {step === 1 && (
              <PersonalInfoStep
                formData={formData}
                setFormData={setFormData}
                workEmail={workEmail}
                isPrivateEmailSameAsWork={isPrivateEmailSameAsWork}
              />
            )}

            {step === 2 && (
              <IdentityVerificationStep
                identityType={identityType}
                setIdentityType={setIdentityType}
                identityNumber={identityNumber}
                setIdentityNumber={setIdentityNumber}
                documentData={documentData}
                setDocumentData={setDocumentData}
              />
            )}

            {step === 3 && hasCSVStep && (
              <EmployeeCsvImportStep
                importResults={importResults}
                csvFile={csvFile}
                csvError={csvError}
                csvPreview={csvPreview}
                onFileChange={handleCSVFileChange}
              />
            )}

            <ProfileWizardFooter
              step={step}
              hasCSVStep={hasCSVStep}
              importResults={importResults}
              csvFile={csvFile}
              csvError={csvError}
              isSubmitting={isSubmitting}
              isImporting={isImporting}
              onBack={handleBack}
              onNext={handleNext}
              onSubmit={handleSubmit}
              onCsvImport={handleCSVImport}
              onFinishAfterCsv={handleFinishAfterCSV}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
