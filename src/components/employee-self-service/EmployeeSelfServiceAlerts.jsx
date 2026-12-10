import React from 'react';
import { Send, AlertCircle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * Renders at most ONE prioritized, compact action bar for blocking profile states.
 * Informational updates (STATUS_CHANGE, PROMOTION) live in the top-bar NotificationBell,
 * and pending onboarding tasks are surfaced via the Action Queue KPI card.
 */
export default function EmployeeSelfServiceAlerts({
  isDraft,
  hasBeenRejected,
  rejectionReason,
  isPendingApproval,
  isSubmittingProfile,
  onSubmitForReview,
}) {
  if (isDraft && hasBeenRejected) {
    return (
      <div className="flex flex-col gap-3 rounded-xl border border-amber-200/90 bg-white px-4 py-3.5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3 min-w-0">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
            <AlertCircle className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900">Profile Revisions Requested</p>
            <p className="mt-0.5 text-xs text-slate-600">
              {rejectionReason || 'Please review and update your profile details, then resubmit for approval.'}
            </p>
          </div>
        </div>
        <Button
          size="sm"
          className="h-8 shrink-0 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium self-start sm:self-auto"
          onClick={onSubmitForReview}
          disabled={isSubmittingProfile}
        >
          <Send className="w-3.5 h-3.5 mr-1.5" />
          {isSubmittingProfile ? 'Submitting...' : 'Resubmit Profile'}
        </Button>
      </div>
    );
  }

  if (isDraft) {
    return (
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3 min-w-0">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
            <AlertCircle className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900">Complete &amp; Submit Your Profile</p>
            <p className="mt-0.5 text-xs text-slate-500">
              Finish your personal details and submit your profile for HR review.
            </p>
          </div>
        </div>
        <Button
          size="sm"
          className="h-8 shrink-0 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium self-start sm:self-auto"
          onClick={onSubmitForReview}
          disabled={isSubmittingProfile}
        >
          <Send className="w-3.5 h-3.5 mr-1.5" />
          {isSubmittingProfile ? 'Submitting...' : 'Submit for Review'}
        </Button>
      </div>
    );
  }

  if (isPendingApproval) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3 shadow-2xs">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
          <Clock className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900">Profile Under Review</p>
          <p className="text-xs text-slate-500">
            Your profile has been submitted and is awaiting HR Admin approval.
          </p>
        </div>
      </div>
    );
  }

  return null;
}
