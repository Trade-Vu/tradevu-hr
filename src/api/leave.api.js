import apiClient from './client';

export const leaveApi = {
  getLeaveTypes: async (params = {}) => {
    return apiClient.get('/leave/types', { params });
  },

  getPublicHolidays: async () => {
    return apiClient.get('/leave/holidays');
  },

  createPublicHoliday: async (data) => {
    return apiClient.post('/leave/holidays', data);
  },

  deletePublicHoliday: async (id) => {
    return apiClient.delete(`/leave/holidays/${id}`);
  },

  createLeaveType: async (dto) => {
    return apiClient.post('/leave/types', dto);
  },

  updateLeaveType: async (id, dto) => {
    return apiClient.put(`/leave/types/${id}`, dto);
  },

  deleteLeaveType: async (id) => {
    return apiClient.delete(`/leave/types/${id}`);
  },

  getAllRequests: async (params = {}) => {
    return apiClient.get('/leave/requests', { params });
  },

  getMyRequests: async (params = {}) => {
    return apiClient.get('/leave/requests/my', { params });
  },

  createRequest: async (dto) => {
    return apiClient.post('/leave/requests', dto);
  },

  reviewRequest: async (id, dto) => {
    if (String(dto?.action || '').trim().toLowerCase() === 'approved') {
      return apiClient.put(`/approvals/leave/${id}/approve`);
    }
    return apiClient.put(`/approvals/leave/${id}/reject`, {
      reason: dto?.rejectionReason || dto?.reason,
    });
  },

  cancelRequest: async (id) => {
    return apiClient.put(`/leave/requests/${id}/cancel`);
  },

  getMyBalance: async (year, asOfDate) => {
    const params = {};
    if (year) params.year = year;
    if (asOfDate) params.asOfDate = asOfDate;
    return apiClient.get('/leave/balances/my', { params });
  },

  getBalances: async (employeeId, year, asOfDate) => {
    if (!employeeId) {
      return leaveApi.getMyBalance(year, asOfDate);
    }
    const params = {};
    if (year) params.year = year;
    if (asOfDate) params.asOfDate = asOfDate;
    return apiClient.get(`/leave/balances/${employeeId}`, { params });
  },

  submitLeavePlan: async (year, plannedDates) => {
    return apiClient.post('/leave/plans', { year, plannedDates });
  },

  getMyLeavePlan: async (year) => {
    return apiClient.get('/leave/plans/my', { params: year ? { year } : {} });
  },

  getTeamLeavePlans: async (year, departmentId) => {
    return apiClient.get('/leave/plans/team', { params: { year, ...(departmentId ? { departmentId } : {}) } });
  },

  reviewLeavePlan: async (id, dto) => {
    return apiClient.put(`/leave/plans/${id}/review`, dto);
  },

  getLeaveCalendar: async (year, departmentId) => {
    return apiClient.get('/leave/calendar', { params: { year, ...(departmentId ? { departmentId } : {}) } });
  },

  getReliefRequests: async () => {
    return apiClient.get('/leave/requests/relief');
  },

  confirmReliefHandover: async (id, dto) => {
    return apiClient.put(`/leave/requests/${id}/relief-confirm`, dto);
  },

  exportLeaveReport: async (params = {}) => {
    return apiClient.post('/leave/export', params, {
      responseType: 'blob',
    });
  },

  getLeaveReportPreview: async (params = {}) => {
    return apiClient.post('/leave/export/preview', params);
  },
};

export default leaveApi;
