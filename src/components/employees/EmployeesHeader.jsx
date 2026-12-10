import React from "react";
import { ArrowLeft, Plus, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function EmployeesHeader({
  showAddForm,
  totalEmployees,
  onBackToDirectory,
  onOpenImportDialog,
  onOpenAddForm,
  itemVariants,
}) {
  return (
    <motion.div
      variants={itemVariants}
      className="flex flex-col gap-4 pb-5 border-b border-slate-200/80 sm:flex-row sm:items-end sm:justify-between"
    >
      <div className="flex items-start gap-3 min-w-0">
        {showAddForm && (
          <Button
            variant="outline"
            size="icon"
            className="mt-0.5 rounded-xl border-slate-200 hover:bg-slate-50 shrink-0"
            onClick={onBackToDirectory}
          >
            <ArrowLeft className="w-4 h-4 text-slate-600" />
          </Button>
        )}
        <div className="min-w-0">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-slate-900">
            {showAddForm ? "Add Employee" : "Employees"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {showAddForm
              ? "Add a new team member to your organization."
              : `Manage your ${totalEmployees} employee${totalEmployees !== 1 ? "s" : ""} across departments.`}
          </p>
        </div>
      </div>

      {!showAddForm && (
        <div className="flex flex-col xs:flex-row sm:flex-row gap-2.5 w-full sm:w-auto shrink-0">
          <Button
            onClick={onOpenImportDialog}
            variant="outline"
            className="w-full sm:w-auto border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50"
          >
            <Upload className="w-4 h-4 mr-2" />
            Import CSV
          </Button>
          <Button
            onClick={onOpenAddForm}
            className="w-full sm:w-auto text-white bg-slate-900 rounded-lg shadow-xs hover:bg-slate-800"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Employee
          </Button>
        </div>
      )}
    </motion.div>
  );
}
