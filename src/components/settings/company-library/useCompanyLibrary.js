import { useState, useMemo, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { companyLibraryApi, organizationsApi, employeesApi } from '@/api';
import { queryKeys } from '@/constants/queryKeys';
import { useDepartments } from '@/hooks/useDepartmentsQuery';
import { uploadToCloudinary } from '@/utils/cloudinary';
import { validateAssetFile, getFileExtension } from '@/lib/fileFormatUtils';
import { toTitleCase } from '@/lib/utils';
import {
  DEFAULT_EMPLOYMENT_TYPES,
  DEFAULT_EMPLOYEE_CLASSES,
  formatApiError,
} from './libraryConstants';

export const INITIAL_FOLDER_FORM = {
  name: '',
  description: '',
  color: 'indigo',
  isPublic: true,
  allowedClasses: [],
  allowedEmploymentTypes: [],
  allowedDepartmentIds: [],
  allowedUserIds: [],
};

export function useCompanyLibrary() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [editingFolder, setEditingFolder] = useState(null);
  const [folderForm, setFolderForm] = useState(INITIAL_FOLDER_FORM);

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadTargetFolderId, setUploadTargetFolderId] = useState('');
  const [assetName, setAssetName] = useState('');
  const [assetDescription, setAssetDescription] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [previewAsset, setPreviewAsset] = useState(null);
  const [editingAsset, setEditingAsset] = useState(null);
  const [editAssetName, setEditAssetName] = useState('');

  const [viewMode, setViewMode] = useState(() => {
    try {
      return localStorage.getItem('company_library_view_mode') || 'grid';
    } catch {
      return 'grid';
    }
  });

  const handleViewModeChange = (mode) => {
    setViewMode(mode);
    try {
      localStorage.setItem('company_library_view_mode', mode);
    } catch {
      // ignore storage errors
    }
  };

  const { data: folders = [], isLoading: loadingFolders } = useQuery({
    queryKey: queryKeys.companyLibrary.folders(search),
    queryFn: () => companyLibraryApi.getFolders(search),
  });

  const { data: allAssets = [] } = useQuery({
    queryKey: queryKeys.companyLibrary.assets({ search }),
    queryFn: () => companyLibraryApi.getAssets({ search }),
  });

  const rootAssets = useMemo(() => allAssets.filter((a) => !a.folderId), [allAssets]);

  const { data: orgData } = useQuery({
    queryKey: queryKeys.organization.me(),
    queryFn: async () => {
      const res = await organizationsApi.getMyOrganization();
      return res?.data || res;
    },
  });

  const { data: departmentsData = [] } = useDepartments();

  const { data: employeesData = [] } = useQuery({
    queryKey: queryKeys.employees.allList(),
    queryFn: () => employeesApi.getAllEmployees(),
  });

  const availableClasses = useMemo(() => {
    const orgClasses = orgData?.employeeClasses || orgData?.settings?.employeeClasses;
    return Array.isArray(orgClasses) && orgClasses.length > 0 ? orgClasses : DEFAULT_EMPLOYEE_CLASSES;
  }, [orgData]);

  const availableEmploymentTypes = useMemo(() => {
    const orgTypes = orgData?.employmentTypes || orgData?.settings?.employmentTypes;
    return Array.isArray(orgTypes) && orgTypes.length > 0 ? orgTypes : DEFAULT_EMPLOYMENT_TYPES;
  }, [orgData]);

  const departments = useMemo(
    () => (departmentsData || []).map((d) => ({ id: d._id || d.id, name: toTitleCase(d.name || '') })),
    [departmentsData]
  );

  const employeeOptions = useMemo(() => {
    return (employeesData || []).map((emp) => {
      const userId =
        typeof emp.userId === 'object' && emp.userId !== null
          ? emp.userId._id || emp.userId.id
          : emp.userId || emp.id || emp._id;
      const fullName =
        emp.fullName || `${emp.firstName || ''} ${emp.lastName || ''}`.trim() || emp.email || 'Unknown Employee';
      return {
        id: String(userId),
        employeeId: String(emp.id || emp._id),
        name: fullName,
        email: emp.email || '',
        subtitle: emp.jobTitle || emp.role || '',
      };
    });
  }, [employeesData]);

  const currentFolder = useMemo(() => {
    if (!selectedFolder) return null;
    return folders.find((f) => f.id === selectedFolder.id) || selectedFolder;
  }, [folders, selectedFolder]);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent('breadcrumb-extra', { detail: currentFolder?.name || null }));
    return () => window.dispatchEvent(new CustomEvent('breadcrumb-extra', { detail: null }));
  }, [currentFolder?.name]);

  useEffect(() => {
    const handleReset = () => setSelectedFolder(null);
    window.addEventListener('breadcrumb-reset', handleReset);
    return () => window.removeEventListener('breadcrumb-reset', handleReset);
  }, []);

  const invalidateLibrary = () => queryClient.invalidateQueries({ queryKey: queryKeys.companyLibrary.all });

  const createFolderMutation = useMutation({
    mutationFn: (dto) => companyLibraryApi.createFolder(dto),
    onSuccess: () => {
      invalidateLibrary();
      toast.success('Asset folder created successfully');
      setIsFolderModalOpen(false);
      setFolderForm(INITIAL_FOLDER_FORM);
      setEditingFolder(null);
    },
    onError: (err) => toast.error(formatApiError(err, 'Failed to create folder')),
  });

  const updateFolderMutation = useMutation({
    mutationFn: ({ id, data }) => companyLibraryApi.updateFolder(id, data),
    onSuccess: () => {
      invalidateLibrary();
      toast.success('Folder updated successfully');
      setIsFolderModalOpen(false);
      setFolderForm(INITIAL_FOLDER_FORM);
      setEditingFolder(null);
    },
    onError: (err) => toast.error(formatApiError(err, 'Failed to update folder')),
  });

  const deleteFolderMutation = useMutation({
    mutationFn: (id) => companyLibraryApi.deleteFolder(id),
    onSuccess: () => {
      invalidateLibrary();
      toast.success('Folder deleted');
      if (selectedFolder) setSelectedFolder(null);
    },
    onError: (err) => toast.error(formatApiError(err, 'Failed to delete folder')),
  });

  const createAssetMutation = useMutation({
    mutationFn: (dto) => companyLibraryApi.createAsset(dto),
    onSuccess: () => {
      invalidateLibrary();
      toast.success('Document uploaded to library');
      setIsUploadModalOpen(false);
      setUploadFile(null);
      setUploadTargetFolderId('');
      setAssetName('');
      setAssetDescription('');
    },
    onError: (err) => toast.error(formatApiError(err, 'Failed to save document')),
  });

  const updateAssetMutation = useMutation({
    mutationFn: ({ id, data }) => companyLibraryApi.updateAsset(id, data),
    onSuccess: () => {
      invalidateLibrary();
      toast.success('Document updated');
      setEditingAsset(null);
    },
    onError: (err) => toast.error(formatApiError(err, 'Failed to update document')),
  });

  const deleteAssetMutation = useMutation({
    mutationFn: (id) => companyLibraryApi.deleteAsset(id),
    onSuccess: () => {
      invalidateLibrary();
      toast.success('Document deleted');
    },
    onError: (err) => toast.error(formatApiError(err, 'Failed to delete document')),
  });

  const openCreateFolder = () => {
    setEditingFolder(null);
    setFolderForm(INITIAL_FOLDER_FORM);
    setIsFolderModalOpen(true);
  };

  const openEditFolder = (folder, e) => {
    e?.stopPropagation();
    setEditingFolder(folder);
    setFolderForm({
      name: folder.name || '',
      description: folder.description || '',
      color: folder.color || 'indigo',
      isPublic: folder.isPublic ?? true,
      allowedClasses: folder.allowedClasses || [],
      allowedEmploymentTypes: folder.allowedEmploymentTypes || [],
      allowedDepartmentIds: folder.allowedDepartmentIds || [],
      allowedUserIds: folder.allowedUserIds || [],
    });
    setIsFolderModalOpen(true);
  };

  const handleFolderSubmit = (e) => {
    e.preventDefault();
    if (!folderForm.name.trim()) {
      toast.error('Folder name is required');
      return;
    }
    const payload = {
      name: folderForm.name.trim(),
      description: folderForm.description.trim() || undefined,
      color: folderForm.color,
      isPublic: folderForm.isPublic,
      allowedClasses: folderForm.isPublic ? [] : folderForm.allowedClasses,
      allowedEmploymentTypes: folderForm.isPublic ? [] : folderForm.allowedEmploymentTypes,
      allowedDepartmentIds: folderForm.isPublic ? [] : folderForm.allowedDepartmentIds,
      allowedUserIds: folderForm.isPublic ? [] : folderForm.allowedUserIds,
    };
    if (editingFolder) updateFolderMutation.mutate({ id: editingFolder.id, data: payload });
    else createFolderMutation.mutate(payload);
  };

  const openUploadModal = () => {
    setUploadFile(null);
    setUploadTargetFolderId(currentFolder?.id || '');
    setAssetName('');
    setAssetDescription('');
    setIsUploadModalOpen(true);
  };

  const handleDropzoneFileSelect = (file) => {
    if (!file) return;
    const validation = validateAssetFile(file);
    if (!validation.valid) {
      toast.error(validation.error);
      return;
    }
    setUploadFile(file);
    if (!assetName.trim()) {
      setAssetName(file.name.substring(0, file.name.lastIndexOf('.')) || file.name);
    }
  };

  const handleClearUploadFile = () => {
    setUploadFile(null);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const validation = validateAssetFile(file);
    if (!validation.valid) {
      toast.error(validation.error);
      return;
    }
    setUploadFile(file);
    setUploadTargetFolderId(currentFolder?.id || '');
    setAssetName(file.name.substring(0, file.name.lastIndexOf('.')) || file.name);
    setIsUploadModalOpen(true);
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!uploadFile) return toast.error('Please choose a file');
    if (!assetName.trim()) return toast.error('Please provide a display name');

    try {
      setIsUploading(true);
      const cloudRes = await uploadToCloudinary(uploadFile);
      const ext = getFileExtension(uploadFile.name);
      let targetFolderId = currentFolder?.id || uploadTargetFolderId;

      if (!targetFolderId) {
        const generalFolder = folders.find((f) => f.name?.toLowerCase() === 'general');
        if (generalFolder) {
          targetFolderId = generalFolder.id;
        } else {
          const created = await companyLibraryApi.createFolder({
            name: 'General',
            description: 'General company documents and files',
            color: 'slate',
            isPublic: true,
          });
          targetFolderId = created?.id || created?._id;
        }
      }

      await createAssetMutation.mutateAsync({
        folderId: targetFolderId,
        name: assetName.trim(),
        ...(assetDescription.trim() ? { description: assetDescription.trim() } : {}),
        fileUrl: cloudRes.secure_url,
        fileType: ext || cloudRes.format || 'pdf',
        ...(uploadFile.type ? { mimeType: uploadFile.type } : {}),
        fileSize: uploadFile.size,
      });
    } catch (err) {
      if (!createAssetMutation.isError) toast.error(formatApiError(err, 'File upload failed'));
    } finally {
      setIsUploading(false);
    }
  };

  return {
    search, setSearch,
    folders, rootAssets, loadingFolders,
    currentFolder, setSelectedFolder,
    viewMode, handleViewModeChange,
    isFolderModalOpen, setIsFolderModalOpen,
    editingFolder, folderForm, setFolderForm,
    availableClasses, availableEmploymentTypes, departments, employeeOptions,
    openCreateFolder, openEditFolder, handleFolderSubmit,
    isSavingFolder: createFolderMutation.isPending || updateFolderMutation.isPending,
    isUploadModalOpen, setIsUploadModalOpen,
    uploadFile, uploadTargetFolderId, setUploadTargetFolderId,
    assetName, setAssetName, assetDescription, setAssetDescription,
    isUploading, isCreatingAsset: createAssetMutation.isPending,
    openUploadModal, handleDropzoneFileSelect, handleClearUploadFile,
    handleFileSelect, handleUploadSubmit,
    previewAsset, setPreviewAsset,
    editingAsset, setEditingAsset, editAssetName, setEditAssetName,
    isUpdatingAsset: updateAssetMutation.isPending,
    handleRenameSubmit: (e) => {
      e.preventDefault();
      if (!editAssetName.trim()) return;
      updateAssetMutation.mutate({ id: editingAsset.id, data: { name: editAssetName.trim() } });
    },
    deleteTarget, setDeleteTarget,
    isDeleting: deleteFolderMutation.isPending || deleteAssetMutation.isPending,
    handleConfirmDelete: async () => {
      if (!deleteTarget) return;
      try {
        if (deleteTarget.type === 'folder') await deleteFolderMutation.mutateAsync(deleteTarget.id);
        else await deleteAssetMutation.mutateAsync(deleteTarget.id);
        setDeleteTarget(null);
      } catch {
        // Handled in mutation onError
      }
    },
  };
}
