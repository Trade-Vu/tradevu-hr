import React, { useState, useEffect } from "react";
import { organizationsApi } from "@/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building2, Users, Rocket, CheckCircle } from "lucide-react";
import { Country, State } from 'country-state-city';
import { useNavigate } from "react-router-dom";
import { PAGE_ROUTES } from "@/constants/pageRoutes";
import { useAuth } from "@/lib/AuthContext";
import { toast } from "@/components/ui/use-toast";

export default function OrganizationSetup({ asModal = false, onComplete, onCancel }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    industry: 'technology',
    size: '1-10',
    country: 'Saudi Arabia',
    state: 'Riyadh',
    phone: '',
    email: user?.email || '',
    subscription_plan: 'trial',
  });

  const { data: orgData } = useQuery({
    queryKey: ['organization', 'me'],
    queryFn: async () => {
      try {
        return await organizationsApi.getMyOrganization();
      } catch (err) {
        console.warn("Could not fetch organization data:", err);
        return null;
      }
    },
    enabled: !!user?.organizationId,
  });

  useEffect(() => {
    if (orgData) {
      setFormData(prev => ({
        ...prev,
        industry: orgData.industry || prev.industry,
        size: orgData.companySize || orgData.size || prev.size,
        country: orgData.country || prev.country,
        state: orgData.state || prev.state,
        phone: orgData.phone || prev.phone,
        email: orgData.email || user?.email || prev.email,
      }));
    } else if (user?.email) {
      setFormData(prev => ({ ...prev, email: prev.email || user.email }));
    }
  }, [orgData, user]);

  const updateOrganizationMutation = useMutation({
    mutationFn: async (data) => {
      return organizationsApi.updateMyOrganization({
        industry: data.industry,
        companySize: data.size,
        country: data.country,
        state: data.state,
        phone: data.phone,
        email: data.email,
        setupCompleted: true,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organization', 'me'] });
      toast({
        title: "Success",
        description: "Organization details updated.",
      });
      if (onComplete) {
        onComplete();
      } else {
        setStep(3);
        setTimeout(() => {
          navigate(PAGE_ROUTES.DASHBOARD);
        }, 2000);
      }
    },
    onError: (error) => {
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update organization details.",
        variant: "destructive",
      });
      console.error("Failed to update organization:", error);
    },
  });

  const countries = Country.getAllCountries().sort((a, b) => a.name.localeCompare(b.name));
  const selectedCountryCode = countries.find(c => c.name === formData.country)?.isoCode;
  const states = selectedCountryCode ? State.getStatesOfCountry(selectedCountryCode).sort((a, b) => a.name.localeCompare(b.name)) : [];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (step === 1) {
      setStep(2);
    } else if (step === 2) {
      updateOrganizationMutation.mutate(formData);
    }
  };

  const isProfileEdit = Boolean(asModal && (orgData?.setupCompleted || (orgData?.industry && orgData?.companySize && orgData?.country)));

  const content = (
    <Card className="max-w-2xl w-full shadow-2xl border border-slate-200/80 bg-white rounded-2xl overflow-hidden relative">
      <CardHeader className="border-b border-slate-100 p-6 sm:p-7 relative">
        <div className="text-center relative">
            <div className="w-12 h-12 bg-slate-900 rounded-xl flex items-center justify-center mx-auto mb-3 shadow-sm">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <CardTitle className="text-xl sm:text-2xl font-bold mb-1 tracking-tight text-slate-900">
              {isProfileEdit ? `Company Profile — ${orgData?.name || 'Organization'}` : `Welcome to ${orgData?.name || 'Tradevu HR'}`}
            </CardTitle>
            <p className="text-xs sm:text-sm text-slate-500">
              {isProfileEdit
                ? 'Update your company industry, size, location, and contact details.'
                : "Set up your organization details to complete your workspace profile."}
            </p>
          </div>
        </CardHeader>

        <CardContent className="p-6 sm:p-8">
          {step === 3 ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">All Set! 🚀</h2>
              <p className="text-slate-600 mb-2">Your organization has been created successfully.</p>
              <p className="text-sm text-slate-500">Redirecting to dashboard...</p>
            </div>
          ) : (
            <>
              {/* Progress Steps */}
              <div className="flex items-center justify-center mb-6">
                <div className={`flex items-center ${step >= 1 ? 'text-indigo-600' : 'text-slate-400'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${step >= 1 ? 'bg-indigo-600 text-white' : 'bg-slate-200'}`}>
                    1
                  </div>
                  <span className="ml-2 text-sm font-semibold">Company Info</span>
                </div>
                <div className={`w-12 h-0.5 mx-3 ${step >= 2 ? 'bg-indigo-600' : 'bg-slate-200'}`} />
                <div className={`flex items-center ${step >= 2 ? 'text-indigo-600' : 'text-slate-400'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${step >= 2 ? 'bg-indigo-600 text-white' : 'bg-slate-200'}`}>
                    2
                  </div>
                  <span className="ml-2 text-sm font-semibold">Details</span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {step === 1 && (
                  <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="industry" className="text-sm font-semibold text-slate-700">Industry</Label>
                        <Select value={formData.industry} onValueChange={(value) => setFormData(prev => ({ ...prev, industry: value }))}>
                          <SelectTrigger className="bg-white border-slate-200 h-12 rounded-xl text-slate-900 font-medium shadow-sm focus:ring-2 focus:ring-indigo-500 focus:ring-offset-0 focus:border-indigo-500">
                            <SelectValue placeholder="Select Industry" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="technology">Technology</SelectItem>
                            <SelectItem value="healthcare">Healthcare</SelectItem>
                            <SelectItem value="education">Education</SelectItem>
                            <SelectItem value="retail">Retail</SelectItem>
                            <SelectItem value="manufacturing">Manufacturing</SelectItem>
                            <SelectItem value="finance">Finance</SelectItem>
                            <SelectItem value="hospitality">Hospitality</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="size" className="text-sm font-semibold text-slate-700">Company Size</Label>
                        <Select value={formData.size} onValueChange={(value) => setFormData(prev => ({ ...prev, size: value }))}>
                          <SelectTrigger className="bg-white border-slate-200 h-12 rounded-xl text-slate-900 font-medium shadow-sm focus:ring-2 focus:ring-indigo-500 focus:ring-offset-0 focus:border-indigo-500">
                            <SelectValue placeholder="Select Size" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1-10">1-10 employees</SelectItem>
                            <SelectItem value="11-50">11-50 employees</SelectItem>
                            <SelectItem value="51-200">51-200 employees</SelectItem>
                            <SelectItem value="201-500">201-500 employees</SelectItem>
                            <SelectItem value="501-1000">501-1000 employees</SelectItem>
                            <SelectItem value="1000+">1000+ employees</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="country" className="text-sm font-semibold text-slate-700">Country</Label>
                        <Select value={formData.country} onValueChange={(value) => setFormData(prev => ({ ...prev, country: value, state: '' }))}>
                          <SelectTrigger className="bg-white border-slate-200 h-12 rounded-xl text-slate-900 font-medium shadow-sm focus:ring-2 focus:ring-indigo-500 focus:ring-offset-0 focus:border-indigo-500">
                            <SelectValue placeholder="Select Country" />
                          </SelectTrigger>
                          <SelectContent>
                            {countries.map(c => (
                              <SelectItem key={c.isoCode} value={c.name}>{c.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="state" className="text-sm font-semibold text-slate-700">State</Label>
                        <Select value={formData.state} onValueChange={(value) => setFormData(prev => ({ ...prev, state: value }))} disabled={!formData.country || states.length === 0}>
                          <SelectTrigger className="w-full bg-white border-slate-200 h-12 rounded-xl text-slate-900 font-medium shadow-sm focus:ring-2 focus:ring-indigo-500 focus:ring-offset-0 focus:border-indigo-500">
                            <SelectValue placeholder={!formData.country ? "Select Country First" : states.length === 0 ? "No States Found" : "Select State"} />
                          </SelectTrigger>
                          <SelectContent>
                            {states.map(state => (
                              <SelectItem key={state.isoCode} value={state.name}>{state.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="phone" className="text-sm font-semibold text-slate-700">Company Phone</Label>
                        <Input
                          id="phone"
                          value={formData.phone}
                          onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                          placeholder="+966 5X XXX XXXX"
                          className="bg-white border-slate-200 h-12 rounded-xl text-slate-900 font-medium shadow-sm focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-0 focus-visible:border-indigo-500 placeholder:text-slate-400"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email" className="text-sm font-semibold text-slate-700">Company Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                          placeholder="contact@company.com"
                          className="bg-white border-slate-200 h-12 rounded-xl text-slate-900 font-medium shadow-sm focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-0 focus-visible:border-indigo-500 placeholder:text-slate-400"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex justify-between gap-2 pt-6 border-t border-slate-100 mt-6">
                  {onCancel && step === 1 && (
                    <Button type="button" variant="outline" onClick={onCancel} className="h-10 px-5 rounded-xl text-xs font-semibold border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer">
                      Cancel
                    </Button>
                  )}
                  {step > 1 && (
                    <Button type="button" variant="outline" onClick={() => setStep(step - 1)} className="h-10 px-5 rounded-xl text-xs font-semibold border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer">
                      Back
                    </Button>
                  )}
                  <Button 
                    type="submit" 
                    className="ml-auto h-10 px-6 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
                    isLoading={updateOrganizationMutation.isPending}
                  >
                    {step === 1 ? 'Continue to Details' : updateOrganizationMutation.isPending ? 'Saving...' : isProfileEdit ? 'Save Profile' : 'Complete Setup'}
                  </Button>
                </div>
              </form>
            </>
          )}
        </CardContent>
      </Card>
  );

  if (asModal) {
    return content;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-indigo-500/20 rounded-full blur-[100px] mix-blend-multiply" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-blue-500/20 rounded-full blur-[120px] mix-blend-multiply" />

      {content}
    </div>
  );
}