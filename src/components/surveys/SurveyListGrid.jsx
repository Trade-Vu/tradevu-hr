import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BarChart3, Eye } from "lucide-react";

export default function SurveyListGrid({
  surveys,
  isAdmin,
  onSelectSurvey,
  onGenerateInsights,
  isGeneratingInsights,
}) {
  return (
    <div className="grid md:grid-cols-2 gap-6">
      {surveys.map((survey) => (
        <Card key={survey.id} className="border-slate-200 hover:shadow-lg transition-shadow">
          <CardHeader className="border-b border-slate-200">
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-xl mb-1">{survey.title}</CardTitle>
                <p className="text-sm text-slate-600">{survey.survey_type}</p>
              </div>
              <Badge
                variant="outline"
                className={
                  survey.status === "active"
                    ? "bg-green-100 text-green-700 border-green-200"
                    : survey.status === "closed"
                    ? "bg-red-100 text-red-700 border-red-200"
                    : "bg-slate-100 text-slate-700 border-slate-200"
                }
              >
                {survey.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {survey.description && (
              <p className="text-sm text-slate-600 mb-4">{survey.description}</p>
            )}
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-slate-500">
                {survey.responses_count || 0} responses
              </span>
              <span className="text-sm text-slate-500">
                {survey.questions?.length || 0} questions
              </span>
            </div>

            {survey.ai_summary && (
              <div className="mb-4 p-4 bg-teal-50 border border-teal-200 rounded-lg">
                <p className="text-xs font-medium text-teal-900 mb-2">AI Insights:</p>
                <p className="text-sm text-teal-800 whitespace-pre-wrap">{survey.ai_summary}</p>
              </div>
            )}

            <div className="flex gap-2">
              {!isAdmin && survey.status === "active" && (
                <Button className="flex-1" onClick={() => onSelectSurvey(survey)}>
                  Take Survey
                </Button>
              )}
              {isAdmin && (
                <>
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => onGenerateInsights(survey.id)}
                    disabled={isGeneratingInsights || (survey.responses_count || 0) === 0}
                  >
                    <BarChart3 className="w-4 h-4 mr-2" />
                    {isGeneratingInsights ? "Analyzing..." : "AI Insights"}
                  </Button>
                  <Button variant="outline" size="sm">
                    <Eye className="w-4 h-4" />
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
