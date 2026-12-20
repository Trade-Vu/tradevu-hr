import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function TakeSurveyCard({
  survey,
  surveyResponses,
  setSurveyResponses,
  onCancel,
  onSubmit,
  isPending,
}) {
  return (
    <Card className="border-slate-200 shadow-xl">
      <CardHeader className="border-b border-slate-200 bg-gradient-to-r from-teal-50 to-cyan-50">
        <CardTitle>{survey.title}</CardTitle>
        {survey.description && <p className="text-sm text-slate-600 mt-2">{survey.description}</p>}
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        {survey.questions.map((q, index) => (
          <div key={index} className="space-y-2">
            <Label>
              {index + 1}. {q.question} {q.required && <span className="text-red-500">*</span>}
            </Label>

            {q.type === "text" && (
              <Textarea
                value={surveyResponses[q.question] || ""}
                onChange={(e) =>
                  setSurveyResponses((prev) => ({ ...prev, [q.question]: e.target.value }))
                }
                rows={3}
              />
            )}

            {q.type === "rating" && (
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <Button
                    key={rating}
                    type="button"
                    variant={surveyResponses[q.question] === rating.toString() ? "default" : "outline"}
                    onClick={() =>
                      setSurveyResponses((prev) => ({ ...prev, [q.question]: rating.toString() }))
                    }
                  >
                    {rating}
                  </Button>
                ))}
              </div>
            )}

            {q.type === "multiple_choice" && (
              <Select
                value={surveyResponses[q.question]}
                onValueChange={(value) =>
                  setSurveyResponses((prev) => ({ ...prev, [q.question]: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select an option" />
                </SelectTrigger>
                <SelectContent>
                  {q.options.map((option, i) => (
                    <SelectItem key={i} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {q.type === "yes_no" && (
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant={surveyResponses[q.question] === "Yes" ? "default" : "outline"}
                  onClick={() => setSurveyResponses((prev) => ({ ...prev, [q.question]: "Yes" }))}
                >
                  Yes
                </Button>
                <Button
                  type="button"
                  variant={surveyResponses[q.question] === "No" ? "default" : "outline"}
                  onClick={() => setSurveyResponses((prev) => ({ ...prev, [q.question]: "No" }))}
                >
                  No
                </Button>
              </div>
            )}
          </div>
        ))}

        <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button onClick={() => onSubmit(survey.id)} disabled={isPending}>
            {isPending ? "Submitting..." : "Submit Response"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
