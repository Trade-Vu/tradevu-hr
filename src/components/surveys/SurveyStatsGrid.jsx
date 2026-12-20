import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Eye, MessageSquare, TrendingUp, Users } from "lucide-react";

export default function SurveyStatsGrid({
  totalSurveys,
  activeSurveysCount,
  totalResponses,
  avgSentiment,
}) {
  return (
    <div className="grid md:grid-cols-4 gap-6">
      <Card className="border-slate-200">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-3">
            <div className="bg-teal-100 p-3 rounded-xl">
              <MessageSquare className="w-6 h-6 text-teal-600" />
            </div>
          </div>
          <div className="text-3xl font-bold text-slate-900 mb-1">{totalSurveys}</div>
          <div className="text-sm text-slate-600">Total Surveys</div>
        </CardContent>
      </Card>

      <Card className="border-slate-200">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-3">
            <div className="bg-blue-100 p-3 rounded-xl">
              <Eye className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <div className="text-3xl font-bold text-slate-900 mb-1">{activeSurveysCount}</div>
          <div className="text-sm text-slate-600">Active Surveys</div>
        </CardContent>
      </Card>

      <Card className="border-slate-200">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-3">
            <div className="bg-purple-100 p-3 rounded-xl">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <div className="text-3xl font-bold text-slate-900 mb-1">{totalResponses}</div>
          <div className="text-sm text-slate-600">Total Responses</div>
        </CardContent>
      </Card>

      <Card className="border-slate-200">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-3">
            <div className="bg-green-100 p-3 rounded-xl">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="text-3xl font-bold text-slate-900 mb-1">
            {avgSentiment > 0 ? "+" : ""}
            {(avgSentiment * 100).toFixed(0)}%
          </div>
          <div className="text-sm text-slate-600">Avg Sentiment</div>
        </CardContent>
      </Card>
    </div>
  );
}
