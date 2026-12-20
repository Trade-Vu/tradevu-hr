import React from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AlertTriangle, Loader2, Users } from "lucide-react";

export default function DeleteDepartmentDialog({ deptToDelete, isPending, onCancel, onConfirm }) {
  return (
    <AlertDialog
      open={Boolean(deptToDelete)}
      onOpenChange={(open) => {
        if (!open && !isPending) {
          onCancel();
        }
      }}
    >
      <AlertDialogContent className="sm:max-w-[440px]">
        <AlertDialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-red-100 text-red-600 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <AlertDialogTitle className="text-lg font-bold text-slate-900">
                Delete Department
              </AlertDialogTitle>
              <p className="text-xs text-slate-500 font-medium">This action deactivates the department</p>
            </div>
          </div>
          <AlertDialogDescription asChild>
            <div className="pt-2 text-sm text-slate-600 space-y-3">
              <p>
                Are you sure you want to delete{" "}
                <strong className="text-slate-900 font-semibold">{deptToDelete?.name}</strong>
                {deptToDelete?.code ? ` (${deptToDelete.code})` : ""}?
              </p>

              {deptToDelete?.employees?.length > 0 ? (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs flex items-start gap-2.5">
                  <Users className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-amber-800">
                      {deptToDelete.employees.length} Assigned Employee
                      {deptToDelete.employees.length > 1 ? "s" : ""}
                    </p>
                    <p className="mt-0.5 text-amber-700 leading-relaxed">
                      Deactivating this department will remove it from active lists and settings. Employee
                      records will be preserved but won&apos;t belong to an active department.
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  This department will be marked as inactive and removed from selection menus.
                </p>
              )}
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="mt-4 gap-2 sm:gap-0">
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            className="bg-red-600 hover:bg-red-700 text-white font-medium shadow-sm transition-colors"
            disabled={isPending}
            onClick={(e) => {
              e.preventDefault();
              if (deptToDelete?.id) {
                onConfirm(deptToDelete.id);
              }
            }}
          >
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Deleting...
              </>
            ) : (
              "Delete Department"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
