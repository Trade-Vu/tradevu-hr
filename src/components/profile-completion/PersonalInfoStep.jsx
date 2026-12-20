import React, { useState } from "react";
import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";
import countryList from "country-list";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

const SORTED_COUNTRIES = countryList.getNames().sort((a, b) => a.localeCompare(b));

export default function PersonalInfoStep({
  formData,
  setFormData,
  workEmail,
  isPrivateEmailSameAsWork,
}) {
  const [nationalityOpen, setNationalityOpen] = useState(false);

  return (
    <div className="grid gap-4 md:grid-cols-1">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label>
            Private Email <span className="text-red-500">*</span>
          </Label>
          {workEmail && (
            <span className="text-[11px] text-slate-400">
              Work email: <span className="font-mono text-slate-600 font-medium">{workEmail}</span>
            </span>
          )}
        </div>
        <Input
          type="email"
          value={formData.privateEmail}
          onChange={(e) => setFormData((p) => ({ ...p, privateEmail: e.target.value }))}
          placeholder="you@personal-domain.com"
          className={
            isPrivateEmailSameAsWork ? "border-rose-400 focus-visible:ring-rose-400 bg-rose-50/20" : ""
          }
        />
        {isPrivateEmailSameAsWork ? (
          <p className="text-xs text-rose-500 font-medium mt-1">
            Private email cannot be the same as your work / login email ({workEmail}). Please provide a
            personal email.
          </p>
        ) : (
          <p className="text-[11px] text-slate-400 mt-1">
            Must be your personal email address (e.g. Gmail, Yahoo, iCloud), different from your organization
            work email.
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label>
          Phone Number <span className="text-red-500">*</span>
        </Label>
        <PhoneInput
          international
          defaultCountry="US"
          value={formData.phone}
          onChange={(val) => setFormData((p) => ({ ...p, phone: val || "" }))}
          inputComponent={Input}
          placeholder="+1234567890"
          className="flex gap-2"
        />
      </div>

      <div className="space-y-2">
        <Label>
          Date of Birth <span className="text-red-500">*</span>
        </Label>
        <Input
          type="date"
          value={formData.dateOfBirth}
          onChange={(e) => setFormData((p) => ({ ...p, dateOfBirth: e.target.value }))}
        />
      </div>

      <div className="space-y-2">
        <Label>
          Gender <span className="text-red-500">*</span>
        </Label>
        <Select
          value={formData.gender}
          onValueChange={(val) => setFormData((p) => ({ ...p, gender: val }))}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select Gender" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Male">Male</SelectItem>
            <SelectItem value="Female">Female</SelectItem>
            <SelectItem value="Other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>
          Marital Status <span className="text-red-500">*</span>
        </Label>
        <Select
          value={formData.maritalStatus}
          onValueChange={(val) => setFormData((p) => ({ ...p, maritalStatus: val }))}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Single">Single</SelectItem>
            <SelectItem value="Married">Married</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>
          Nationality <span className="text-red-500">*</span>
        </Label>
        <Popover open={nationalityOpen} onOpenChange={setNationalityOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={nationalityOpen}
              className="justify-between w-full font-normal"
            >
              {formData.nationality || "Select Nationality"}
              <ChevronsUpDown className="w-4 h-4 ml-2 opacity-50 shrink-0" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[300px] p-0" align="start">
            <Command>
              <CommandInput placeholder="Search nationality..." />
              <CommandList>
                <CommandEmpty>No nationality found.</CommandEmpty>
                <CommandGroup>
                  {SORTED_COUNTRIES.map((country) => (
                    <CommandItem
                      key={country}
                      value={country}
                      onSelect={(currentValue) => {
                        setFormData((p) => ({ ...p, nationality: currentValue }));
                        setNationalityOpen(false);
                      }}
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          formData.nationality === country ? "opacity-100" : "opacity-0"
                        )}
                      />
                      {country}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
