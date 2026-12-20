import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload } from "lucide-react";

export default function IdentityVerificationStep({
  identityType,
  setIdentityType,
  identityNumber,
  setIdentityNumber,
  documentData,
  setDocumentData,
}) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-1">
        <div className="space-y-2">
          <Label>
            Document Type <span className="text-red-500">*</span>
          </Label>
          <Select value={identityType} onValueChange={setIdentityType}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select Document Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="nationalId">National ID (NIN)</SelectItem>
              <SelectItem value="passport">Passport</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>
            Document Number <span className="text-red-500">*</span>
          </Label>
          <Input
            value={identityNumber}
            onChange={(e) => setIdentityNumber(e.target.value)}
            placeholder={identityType === "nationalId" ? "Enter NIN" : "Enter Passport Number"}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>
          Upload Document <span className="text-red-500">*</span>
        </Label>
        <div className="p-6 text-center transition-colors border-2 border-dashed rounded-lg border-slate-300 hover:bg-slate-50">
          <input
            type="file"
            id="document-upload"
            className="hidden"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(e) => {
              const file = e.target.files[0];
              if (file) {
                setDocumentData((p) => ({ ...p, file }));
              }
            }}
          />
          <Label htmlFor="document-upload" className="flex flex-col items-center cursor-pointer">
            <div className="flex items-center justify-center w-12 h-12 mb-3 text-indigo-600 bg-indigo-100 rounded-full">
              <Upload className="w-6 h-6" />
            </div>
            <span className="text-sm font-medium text-slate-700">
              {documentData.file ? documentData.file.name : "Click to select a file"}
            </span>
            <span className="mt-1 text-xs text-slate-500">PDF, JPG, or PNG up to 10MB</span>
          </Label>
        </div>
      </div>
    </div>
  );
}
