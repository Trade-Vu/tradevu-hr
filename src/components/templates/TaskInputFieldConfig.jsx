import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  TASK_INPUT_TYPES,
  SINGLE_INPUT_SUBTYPES,
  COMPLETION_RULES,
  COMPLETION_RULE_LABELS,
} from "@/constants/onboardingTaskTypes";
import CompanyLibraryAssetSelector from "./CompanyLibraryAssetSelector";

const FIELD_LABEL = "text-xs font-medium text-slate-700";
const CONTROL =
  "h-10 text-sm bg-white border-slate-200 rounded-lg px-3.5 focus:border-slate-400 focus:ring-2 focus:ring-slate-900/5 placeholder:text-slate-400 transition-colors w-full";

export default function TaskInputFieldConfig({
  task,
  onChange,
  isUploadingTemplate,
  onTemplateUpload,
  onRemoveTemplate,
}) {
  return (
    <div className="pt-5 border-t border-slate-100 space-y-5">
      <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
        Response & Completion
      </h4>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className={FIELD_LABEL}>
            Input Type <span className="text-rose-500">*</span>
          </Label>
          <Select value={task.taskType} onValueChange={(val) => onChange("taskType", val)}>
            <SelectTrigger className={CONTROL}>
              <SelectValue placeholder="Select input type" />
            </SelectTrigger>
            <SelectContent className="text-sm">
              <SelectItem value={TASK_INPUT_TYPES.CHECKBOX}>Checkbox / Acknowledgment</SelectItem>
              <SelectItem value={TASK_INPUT_TYPES.INPUT}>Text / Number / Date Input</SelectItem>
              <SelectItem value={TASK_INPUT_TYPES.MULTI_SELECT}>Multiple Choice</SelectItem>
              <SelectItem value={TASK_INPUT_TYPES.FILE_UPLOAD}>File Upload</SelectItem>
              <SelectItem value={TASK_INPUT_TYPES.DOCUMENT_SIGNING}>Template Download & Upload</SelectItem>
              <SelectItem value={TASK_INPUT_TYPES.ASSET_CONFIRMATION}>Assigned Asset Confirmation</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className={FIELD_LABEL}>Field Label</Label>
          <Input
            placeholder="e.g. Emergency Contact Name"
            value={task.inputLabel}
            onChange={(e) => onChange("inputLabel", e.target.value)}
            className={CONTROL}
          />
        </div>
      </div>

      {/* Text/Number/Date Sub-options */}
      {task.taskType === TASK_INPUT_TYPES.INPUT && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3.5 bg-slate-50/70 rounded-xl border border-slate-200/80">
          <div className="space-y-1.5">
            <Label className={FIELD_LABEL}>Data Type</Label>
            <Select value={task.inputSubType} onValueChange={(val) => onChange("inputSubType", val)}>
              <SelectTrigger className="h-9 text-sm bg-white border-slate-200 rounded-lg">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="text-sm">
                <SelectItem value={SINGLE_INPUT_SUBTYPES.TEXT}>Text</SelectItem>
                <SelectItem value={SINGLE_INPUT_SUBTYPES.NUMBER}>Number</SelectItem>
                <SelectItem value={SINGLE_INPUT_SUBTYPES.DATE}>Date</SelectItem>
                <SelectItem value={SINGLE_INPUT_SUBTYPES.SHORT_ANSWER}>Paragraph</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className={FIELD_LABEL}>Placeholder</Label>
            <Input
              placeholder="e.g. Jane Doe"
              value={task.inputPlaceholder}
              onChange={(e) => onChange("inputPlaceholder", e.target.value)}
              className="h-9 text-sm bg-white border-slate-200 rounded-lg"
            />
          </div>
        </div>
      )}

      {/* Multi-Select Options */}
      {task.taskType === TASK_INPUT_TYPES.MULTI_SELECT && (
        <div className="p-3.5 bg-slate-50/70 rounded-xl border border-slate-200/80 space-y-3">
          <div className="space-y-1.5">
            <Label className={FIELD_LABEL}>
              Choices (Comma-separated) <span className="text-rose-500">*</span>
            </Label>
            <Input
              placeholder="e.g. MacBook Pro, Dell XPS, ThinkPad"
              value={task.optionsText}
              onChange={(e) => onChange("optionsText", e.target.value)}
              className="h-9 text-sm bg-white border-slate-200 rounded-lg"
            />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <Checkbox
              id="allow-multi"
              checked={task.allowMultiple}
              onCheckedChange={(checked) => onChange("allowMultiple", Boolean(checked))}
            />
            <span className="text-xs font-medium text-slate-700">Allow multiple selections</span>
          </label>
        </div>
      )}

      {/* Completion Rule */}
      <div className="space-y-1.5">
        <Label className={FIELD_LABEL}>Completion Rule</Label>
        <Select value={task.completionRule} onValueChange={(val) => onChange("completionRule", val)}>
          <SelectTrigger className={CONTROL}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="text-sm">
            <SelectItem value={COMPLETION_RULES.AUTO_ON_SUBMIT}>
              {COMPLETION_RULE_LABELS[COMPLETION_RULES.AUTO_ON_SUBMIT]}
            </SelectItem>
            <SelectItem value={COMPLETION_RULES.REQUIRES_HR_REVIEW}>
              {COMPLETION_RULE_LABELS[COMPLETION_RULES.REQUIRES_HR_REVIEW]}
            </SelectItem>
            <SelectItem value={COMPLETION_RULES.MANUAL_CHECK}>
              {COMPLETION_RULE_LABELS[COMPLETION_RULES.MANUAL_CHECK]}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Attachment & Upload Requirement */}
      <div className="p-3.5 bg-slate-50/70 rounded-xl border border-slate-200/80 space-y-3">
        <CompanyLibraryAssetSelector
          selectedAssetId={task.companyAssetId}
          templateName={task.templateName}
          templateUrl={task.templateUrl}
          onSelectAsset={(asset) => {
            onChange("templateName", asset.name);
            onChange("templateUrl", asset.fileUrl);
            onChange("companyAssetId", asset.id);
            onChange("isUploadRequired", true);
          }}
          onClearAsset={() => {
            onChange("templateName", "");
            onChange("templateUrl", "");
            onChange("companyAssetId", null);
            onRemoveTemplate();
          }}
          isUploadingTemplate={isUploadingTemplate}
          onTemplateUpload={onTemplateUpload}
        />

        <label className="flex items-center gap-2 pt-2 border-t border-slate-200/70 cursor-pointer">
          <Checkbox
            id="require-upload"
            checked={
              task.isUploadRequired ||
              task.taskType === TASK_INPUT_TYPES.FILE_UPLOAD ||
              task.taskType === TASK_INPUT_TYPES.DOCUMENT_SIGNING
            }
            onCheckedChange={(checked) => onChange("isUploadRequired", Boolean(checked))}
            disabled={
              task.taskType === TASK_INPUT_TYPES.FILE_UPLOAD ||
              task.taskType === TASK_INPUT_TYPES.DOCUMENT_SIGNING
            }
          />
          <span className="text-xs font-medium text-slate-700">Require document upload</span>
        </label>
      </div>
    </div>
  );
}
