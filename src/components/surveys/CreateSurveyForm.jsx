import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Plus, Trash2 } from "lucide-react";

export default function CreateSurveyForm({
  formData,
  setFormData,
  addQuestion,
  removeQuestion,
  updateQuestion,
  onSubmit,
  onCancel,
  isPending,
}) {
  return (
    <Card className="border-slate-200 shadow-xl">
      <CardHeader className="border-b border-slate-200 bg-gradient-to-r from-teal-50 to-cyan-50">
        <CardTitle>Create New Survey</CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <form onSubmit={onSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="title">Survey Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="survey_type">Survey Type</Label>
              <Select
                value={formData.survey_type}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, survey_type: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="engagement">Engagement</SelectItem>
                  <SelectItem value="satisfaction">Satisfaction</SelectItem>
                  <SelectItem value="wellness">Wellness</SelectItem>
                  <SelectItem value="feedback">Feedback</SelectItem>
                  <SelectItem value="pulse">Pulse Check</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              rows={2}
            />
          </div>

          {/* Questions */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Questions</Label>
              <Button type="button" onClick={addQuestion} size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Add Question
              </Button>
            </div>

            {formData.questions.map((q, index) => (
              <Card key={index} className="border-slate-200">
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Question text"
                        value={q.question}
                        onChange={(e) => updateQuestion(index, "question", e.target.value)}
                        className="flex-1"
                      />
                      <Select
                        value={q.type}
                        onValueChange={(value) => updateQuestion(index, "type", value)}
                      >
                        <SelectTrigger className="w-40">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="text">Text</SelectItem>
                          <SelectItem value="rating">Rating</SelectItem>
                          <SelectItem value="multiple_choice">Multiple Choice</SelectItem>
                          <SelectItem value="yes_no">Yes/No</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => removeQuestion(index)}
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>

                    {q.type === "multiple_choice" && (
                      <Input
                        placeholder="Options (comma-separated)"
                        value={q.options.join(", ")}
                        onChange={(e) =>
                          updateQuestion(
                            index,
                            "options",
                            e.target.value.split(",").map((o) => o.trim())
                          )
                        }
                      />
                    )}

                    <div className="flex items-center gap-2">
                      <Switch
                        checked={q.required}
                        onCheckedChange={(checked) => updateQuestion(index, "required", checked)}
                      />
                      <Label>Required</Label>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
            <div>
              <Label>Anonymous Responses</Label>
              <p className="text-xs text-slate-500">Don&apos;t track who responded</p>
            </div>
            <Switch
              checked={formData.anonymous}
              onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, anonymous: checked }))}
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isPending}>
              {isPending ? "Creating..." : "Create Survey"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
