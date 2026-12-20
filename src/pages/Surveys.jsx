import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { MessageSquare, Plus } from "lucide-react";
import SurveyStatsGrid from "@/components/surveys/SurveyStatsGrid";
import CreateSurveyForm from "@/components/surveys/CreateSurveyForm";
import TakeSurveyCard from "@/components/surveys/TakeSurveyCard";
import SurveyListGrid from "@/components/surveys/SurveyListGrid";

const INITIAL_SURVEY_FORM = {
  title: "",
  description: "",
  survey_type: "engagement",
  questions: [{ question: "", type: "text", options: [], required: true }],
  anonymous: true,
  status: "draft",
};

export default function Surveys() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [employee, setEmployee] = useState(null);
  const [showSurveyForm, setShowSurveyForm] = useState(false);
  const [selectedSurvey, setSelectedSurvey] = useState(null);
  const [surveyResponses, setSurveyResponses] = useState({});
  const [formData, setFormData] = useState(INITIAL_SURVEY_FORM);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = { email: "mock_user@example.com", role: "admin" };
        setUser(currentUser);
        setEmployee({ id: "emp_1", email: currentUser.email });
      } catch (error) {
        console.error("Error loading user:", error);
      }
    };
    loadUser();
  }, []);

  const { data: surveys = [] } = useQuery({
    queryKey: ["surveys"],
    queryFn: async () => [],
    initialData: [],
  });

  const { data: responses = [] } = useQuery({
    queryKey: ["survey-responses"],
    queryFn: async () => [],
    initialData: [],
  });

  const isAdmin = user?.role === "admin";

  const createSurveyMutation = useMutation({
    mutationFn: async (data) => {
      console.log("Mock create survey", data);
      return {
        ...data,
        id: `survey_${Date.now()}`,
        responses_count: 0,
        start_date: new Date().toISOString().split("T")[0],
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["surveys"] });
      setShowSurveyForm(false);
      setFormData(INITIAL_SURVEY_FORM);
    },
  });

  const submitResponseMutation = useMutation({
    mutationFn: async (data) => {
      console.log("Mock submit response", data);
      const sentiment = { score: 0.8 };
      return { ...data, id: `resp_${Date.now()}`, sentiment_score: sentiment.score };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["survey-responses"] });
      queryClient.invalidateQueries({ queryKey: ["surveys"] });
      setSelectedSurvey(null);
      setSurveyResponses({});
    },
  });

  const generateInsightsMutation = useMutation({
    mutationFn: async (surveyId) => {
      console.log("Mock generate insights for survey", surveyId);
      return {
        id: surveyId,
        ai_summary: "This is a mock AI generated summary of the survey responses.",
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["surveys"] });
    },
  });

  const addQuestion = () => {
    setFormData((prev) => ({
      ...prev,
      questions: [...prev.questions, { question: "", type: "text", options: [], required: true }],
    }));
  };

  const removeQuestion = (index) => {
    setFormData((prev) => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== index),
    }));
  };

  const updateQuestion = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      questions: prev.questions.map((q, i) => (i === index ? { ...q, [field]: value } : q)),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    createSurveyMutation.mutate(formData);
  };

  const handleSurveyResponse = (surveyId) => {
    const survey = surveys.find((s) => s.id === surveyId);
    const responseData = survey.questions.map((q) => ({
      question: q.question,
      answer: surveyResponses[q.question] || "",
    }));

    submitResponseMutation.mutate({
      survey_id: surveyId,
      employee_id: survey.anonymous ? null : employee?.id,
      responses: responseData,
      submitted_date: new Date().toISOString(),
    });
  };

  const activeSurveysCount = surveys.filter((s) => s.status === "active").length;
  const totalResponses = responses.length;
  const avgSentiment =
    responses.length > 0
      ? responses.reduce((sum, r) => sum + (r.sentiment_score || 0), 0) / responses.length
      : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-cyan-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm mb-4">
              <MessageSquare className="w-4 h-4 text-teal-600" />
              <span className="text-sm font-medium text-slate-700">Employee Engagement</span>
            </div>
            <p className="text-lg text-slate-600">Create surveys and gather employee feedback</p>
          </div>
          {isAdmin && (
            <Button
              onClick={() => setShowSurveyForm(!showSurveyForm)}
              className="bg-gradient-to-r from-teal-600 to-cyan-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Survey
            </Button>
          )}
        </div>

        <SurveyStatsGrid
          totalSurveys={surveys.length}
          activeSurveysCount={activeSurveysCount}
          totalResponses={totalResponses}
          avgSentiment={avgSentiment}
        />

        {showSurveyForm && isAdmin && (
          <CreateSurveyForm
            formData={formData}
            setFormData={setFormData}
            addQuestion={addQuestion}
            removeQuestion={removeQuestion}
            updateQuestion={updateQuestion}
            onSubmit={handleSubmit}
            onCancel={() => setShowSurveyForm(false)}
            isPending={createSurveyMutation.isPending}
          />
        )}

        {selectedSurvey && !isAdmin && (
          <TakeSurveyCard
            survey={selectedSurvey}
            surveyResponses={surveyResponses}
            setSurveyResponses={setSurveyResponses}
            onCancel={() => setSelectedSurvey(null)}
            onSubmit={handleSurveyResponse}
            isPending={submitResponseMutation.isPending}
          />
        )}

        {!selectedSurvey && (
          <SurveyListGrid
            surveys={surveys}
            isAdmin={isAdmin}
            onSelectSurvey={setSelectedSurvey}
            onGenerateInsights={(id) => generateInsightsMutation.mutate(id)}
            isGeneratingInsights={generateInsightsMutation.isPending}
          />
        )}
      </div>
    </div>
  );
}
