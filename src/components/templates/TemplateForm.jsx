import React from "react";
import { Button } from "@/components/ui/button";
import { CheckSquare, AlertCircle, Plus } from "lucide-react";

import TemplateScopeSection from "./TemplateScopeSection";
import TemplateTaskItem from "./TemplateTaskItem";
import TemplateTaskEditor from "./TemplateTaskEditor";
import TemplateDocumentsSection from "./TemplateDocumentsSection";
import TemplateAssetRequirements from "./TemplateAssetRequirements";
import { useTemplateForm } from "./useTemplateForm";

export default function TemplateForm({
  initialData = null,
  onSubmit,
  onCancel,
  isSubmitting,
  orgData = null,
  departments = [],
}) {
  const isEditing = Boolean(initialData && (initialData._id || initialData.id));

  const {
    formData,
    setFormData,
    editingTaskIndex,
    isTaskDialogOpen,
    newTask,
    isUploadingTemplate,
    newDocument,
    setNewDocument,
    resolvedEmploymentTypes,
    resolvedEmployeeClasses,
    handleTaskFieldChange,
    handleOpenCreateTask,
    handleEditTask,
    handleCloseTaskDialog,
    handleTemplateUpload,
    handleRemoveAttachedTemplate,
    saveTask,
    removeTask,
    addDocument,
    removeDocument,
    handleSubmit,
  } = useTemplateForm({ initialData, onSubmit, orgData });

  return (
    <>
    <form id="onboarding-template-form" onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-5 pb-24">
      {/* 1. Scope & Targeting Rules */}
      <TemplateScopeSection
        formData={formData}
        setFormData={setFormData}
        resolvedEmployeeClasses={resolvedEmployeeClasses}
        resolvedEmploymentTypes={resolvedEmploymentTypes}
        departments={departments}
      />

      <TemplateAssetRequirements formData={formData} setFormData={setFormData} />

      {/* 2. Tasks & Activities Section */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 shrink-0">
              <CheckSquare className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-semibold text-slate-900 tracking-tight font-heading">
              Tasks
            </h2>
            <span className="text-xs text-slate-500">({formData.tasks.length})</span>
          </div>
          <Button
            type="button"
            onClick={handleOpenCreateTask}
            className="h-8 px-3 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg shadow-2xs cursor-pointer flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Task</span>
          </Button>
        </div>

        {/* List of Configured Tasks */}
        {formData.tasks.length > 0 ? (
          <div className="space-y-3">
            {formData.tasks.map((task, index) => (
              <TemplateTaskItem
                key={index}
                task={task}
                index={index}
                isBeingEdited={editingTaskIndex === index}
                onEdit={handleEditTask}
                onRemove={removeTask}
              />
            ))}
          </div>
        ) : (
          <div className="p-7 border border-dashed border-slate-200 rounded-xl text-center bg-slate-50/40 space-y-2.5">
            <p className="text-xs font-medium text-slate-600">No tasks added yet</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleOpenCreateTask}
              className="h-8 text-xs font-medium border-slate-200 hover:bg-white text-slate-700 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 mr-1 text-slate-500" />
              Add Task
            </Button>
          </div>
        )}
      </div>

      {/* 3. Standard Paperwork Documents */}
      <TemplateDocumentsSection
        requiredDocuments={formData.required_documents}
        newDocument={newDocument}
        setNewDocument={setNewDocument}
        onAddDocument={addDocument}
        onRemoveDocument={removeDocument}
      />

      <div className="h-16 sm:h-4" aria-hidden="true" />

      {/* 4. Sticky Form Action Footer */}
      <div className="fixed sm:sticky bottom-0 sm:bottom-3 left-0 right-0 z-30 py-3 px-4 sm:px-6 bg-white/95 backdrop-blur-md border border-slate-200/90 sm:rounded-xl shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div className="text-xs text-slate-500 hidden sm:flex items-center gap-2">
            <span>{formData.tasks.length} {formData.tasks.length === 1 ? "task" : "tasks"}</span>
            <span className="text-slate-300">·</span>
            <span>{(formData.assets || []).length} equipment</span>
            <span className="text-slate-300">·</span>
            <span>{formData.required_documents.length} documents</span>
          </div>
          <div className="flex items-center gap-2.5 ml-auto">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isSubmitting}
              className="h-9 px-4 text-xs font-semibold text-slate-700 border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-9 px-5 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg shadow-xs cursor-pointer"
            >
              {isSubmitting
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Create Template"}
            </Button>
          </div>
        </div>
      </div>
    </form>

    {/* Task Modal Dialog (rendered outside parent form to prevent nested submit bubbling) */}
    <TemplateTaskEditor
      open={isTaskDialogOpen}
      onClose={handleCloseTaskDialog}
      newTask={newTask}
      onChange={handleTaskFieldChange}
      editingTaskIndex={editingTaskIndex}
      onSave={saveTask}
      isUploadingTemplate={isUploadingTemplate}
      onTemplateUpload={handleTemplateUpload}
      onRemoveTemplate={handleRemoveAttachedTemplate}
    />
    </>
  );
}