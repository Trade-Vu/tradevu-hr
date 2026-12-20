import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { PAGE_ROUTES } from "@/constants/pageRoutes";
import { onboardingApi, organizationsApi } from "@/api";
import { useDepartments } from "@/hooks/useDepartmentsQuery";
import { toast } from "sonner";
import { Plus, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { queryKeys } from "@/constants/queryKeys";
import TemplateList from "../components/templates/TemplateList";
import TemplateForm from "../components/templates/TemplateForm";
import CreateTemplateModal from "../components/templates/CreateTemplateModal";

export default function Templates() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const urlParams = new URLSearchParams(window.location.search);
  const action = urlParams.get('action');
  const [showCreateModal, setShowCreateModal] = useState(action === 'add');
  const [showForm, setShowForm] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);

  const { data: templates = [], isLoading } = useQuery({
    queryKey: ['templates'],
    queryFn: async () => {
      const res = await onboardingApi.getTemplates();
      return Array.isArray(res) ? res : (res?.data || []);
    },
    initialData: [],
  });

  const { data: orgData } = useQuery({
    queryKey: ['organization', 'me'],
    queryFn: async () => {
      const res = await organizationsApi.getMyOrganization();
      return res?.data || res;
    },
  });

  const { data: departments = [] } = useDepartments();

  const handleCancel = () => {
    setShowForm(false);
    setShowCreateModal(false);
    setEditingTemplate(null);
    navigate(PAGE_ROUTES.TEMPLATES);
  };

  const handleEditTemplate = (template) => {
    setEditingTemplate(template);
    setShowForm(true);
  };

  const handleCreateNew = () => {
    setEditingTemplate(null);
    setShowCreateModal(true);
  };

  const createTemplateMutation = useMutation({
    mutationFn: async (templateData) => {
      const payload = {
        name: templateData.name,
        description: templateData.description,
        department: templateData.department || templateData.role_type || 'All Departments',
        role_type: templateData.department || templateData.role_type || 'All Departments',
        employeeClass: templateData.employeeClass || 'All Classes',
        employmentType: templateData.employmentType || 'All Types',
        requiredDocuments: templateData.required_documents || [],
        assets: (templateData.assets || []).map((asset) => ({
          catalogItemId: asset.catalogItemId,
          quantity: Math.max(1, Math.floor(Number(asset.quantity) || 1)),
        })),
        allowOnboardingWithoutStock: Boolean(templateData.allowOnboardingWithoutStock),
        tasks: (templateData.tasks || []).map((t) => ({
          title: t.title,
          description: t.description,
          category: t.category || 'General',
          dueOffset: t.deadline_days || t.dueOffset || 7,
          isRequired: t.isRequired !== undefined ? t.isRequired : true,
          isUploadRequired: Boolean(t.isUploadRequired),
          taskType: t.taskType || 'checkbox',
          assignedRole: t.assignedRole || 'EMPLOYEE',
          completionRule: t.completionRule || 'auto_on_submit',
          inputConfig: t.inputConfig || null,
          templateUrl: t.templateUrl || null,
          templateName: t.templateName || null,
          companyAssetId: t.companyAssetId || null,
        })),
      };
      return await onboardingApi.createTemplate(payload);
    },
    onSuccess: (res) => {
      const created = res?.data || res;
      queryClient.invalidateQueries({ queryKey: queryKeys.templates.all });
      queryKeys.tasks.invalidateAll(queryClient);
      toast.success("Template created! Add tasks and equipment below.");
      setShowCreateModal(false);
      if (created && (created._id || created.id)) {
        setEditingTemplate(created);
        setShowForm(true);
      } else {
        handleCancel();
      }
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to create template");
    }
  });

  const updateTemplateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const payload = {
        name: data.name,
        description: data.description,
        department: data.department || data.role_type || 'All Departments',
        role_type: data.department || data.role_type || 'All Departments',
        employeeClass: data.employeeClass || 'All Classes',
        employmentType: data.employmentType || 'All Types',
        requiredDocuments: data.required_documents || [],
        assets: (data.assets || []).map((asset) => ({
          catalogItemId: asset.catalogItemId,
          quantity: Math.max(1, Math.floor(Number(asset.quantity) || 1)),
        })),
        allowOnboardingWithoutStock: Boolean(data.allowOnboardingWithoutStock),
        tasks: (data.tasks || []).map((t) => ({
          title: t.title,
          description: t.description,
          category: t.category || 'General',
          dueOffset: t.deadline_days || t.dueOffset || 7,
          isRequired: t.isRequired !== undefined ? t.isRequired : true,
          isUploadRequired: Boolean(t.isUploadRequired),
          taskType: t.taskType || 'checkbox',
          assignedRole: t.assignedRole || 'EMPLOYEE',
          completionRule: t.completionRule || 'auto_on_submit',
          inputConfig: t.inputConfig || null,
          templateUrl: t.templateUrl || null,
          templateName: t.templateName || null,
          companyAssetId: t.companyAssetId || null,
        })),
      };
      return await onboardingApi.updateTemplate(id, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.templates.all });
      queryKeys.tasks.invalidateAll(queryClient);
      queryClient.invalidateQueries({ queryKey: queryKeys.employees.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.employees.paginated() });
      toast.success("Template updated successfully! In-progress employee tasks have been updated.");
      handleCancel();
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to update template");
    }
  });

  const handleSubmit = (data) => {
    if (editingTemplate) {
      const templateId = editingTemplate._id || editingTemplate.id;
      updateTemplateMutation.mutate({ id: templateId, data });
    } else {
      createTemplateMutation.mutate(data);
    }
  };

  const isSubmitting = createTemplateMutation.isPending || updateTemplateMutation.isPending;

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("breadcrumb-extra", {
        detail: showForm ? (editingTemplate?.name || "New Template") : null,
      })
    );
    return () => {
      window.dispatchEvent(new CustomEvent("breadcrumb-extra", { detail: null }));
    };
  }, [showForm, editingTemplate?.name]);

  useEffect(() => {
    const handleReset = () => handleCancel();
    window.addEventListener("breadcrumb-reset", handleReset);
    return () => window.removeEventListener("breadcrumb-reset", handleReset);
  }, []);

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8 font-sans text-slate-900">
      {showForm ? (
        <header className="max-w-4xl mx-auto flex items-start gap-3 border-b border-slate-200/80 pb-5">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={handleCancel}
            className="h-9 w-9 rounded-lg border-slate-200 text-slate-600 hover:text-slate-900 shrink-0 cursor-pointer mt-0.5"
            title="Back to Templates"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <h1 className="font-heading text-2xl font-bold tracking-tight text-slate-900 truncate">
                {editingTemplate ? editingTemplate.name : "New Onboarding Template"}
              </h1>
              {editingTemplate && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200 shrink-0">
                  v{editingTemplate.version || "1.0"}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              {editingTemplate
                ? "Updates sync to in-progress onboarding; completed tasks remain unchanged."
                : "Define tasks, required documents, and equipment for this onboarding track."}
            </p>
          </div>
        </header>
      ) : (
        /* List Page Header */
        <header className="flex flex-col gap-4 border-b border-slate-200/80 pb-5 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="font-heading text-2xl font-bold tracking-tight text-slate-900">
              Onboarding Templates
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Reusable onboarding tracks by class, employment type, and department.
            </p>
          </div>
          <Button
            onClick={handleCreateNew}
            className="h-9 px-4 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg shadow-sm gap-1.5 cursor-pointer self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>New Onboarding Template</span>
          </Button>
        </header>
      )}

      {showForm ? (
        <TemplateForm
          initialData={editingTemplate}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isSubmitting={isSubmitting}
          orgData={orgData}
          departments={departments}
        />
      ) : (
        <TemplateList
          templates={templates}
          isLoading={isLoading}
          onEdit={handleEditTemplate}
        />
      )}

      <CreateTemplateModal
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
        onSubmit={(data) => createTemplateMutation.mutate(data)}
        isSubmitting={createTemplateMutation.isPending}
        orgData={orgData}
        departments={departments}
      />
    </div>
  );
}
