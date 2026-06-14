import { yupResolver } from '@hookform/resolvers/yup'
import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import ConfirmDialog from '../../components/ConfirmDialog'
import DataTable from '../../components/DataTable'
import { useNotification } from '../../context/NotificationContext'
import * as storeService from '../../services/storeService'
import * as userService from '../../services/userService'
import {
  getErrorMessage,
  getStoreId,
  getUserId,
  normalizeList,
  normalizeRole,
  ROLES,
} from '../../utils/helpers'
import { storeSchema } from '../../utils/validators'

export default function StoreManagement() {
  const { showError, showSuccess } = useNotification()
  const [loading, setLoading] = useState(true)
  const [stores, setStores] = useState([])
  const [owners, setOwners] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingStore, setEditingStore] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(storeSchema),
    defaultValues: { name: '', address: '', ownerId: '' },
  })

  const loadStores = useCallback(async () => {
    setLoading(true)
    try {
      const data = searchQuery.trim()
        ? await storeService.searchStores(searchQuery.trim())
        : await storeService.getStores()
      setStores(normalizeList(data))
    } catch (error) {
      showError(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }, [searchQuery, showError])

  const loadOwners = useCallback(async () => {
    try {
      let ownerList = await userService.getStoreOwners()
      ownerList = ownerList.filter((user) => normalizeRole(user.role) === ROLES.OWNER)

      // Fallback: if no owners returned, fetch all users and filter client-side
      if (!ownerList.length) {
        const allData = await userService.getUsers()
        const allFetched = normalizeList(allData)
        ownerList = allFetched.filter((user) => normalizeRole(user.role) === ROLES.OWNER)
      }

      setOwners(ownerList)
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }, [showError])

  useEffect(() => {
    loadStores()
  }, [loadStores])

  useEffect(() => {
    loadOwners()
  }, [loadOwners])

  const handleOpenEdit = useCallback((store) => {
    setEditingStore(store)
    reset({
      name: store.name || '',
      address: store.address || '',
      ownerId: store.ownerId ?? store.owner?.id ?? store.owner?._id ?? '',
    })
    setDialogOpen(true)
  }, [reset])

  const handleOpenCreate = () => {
    setEditingStore(null)
    reset({ name: '', address: '', ownerId: '' })
    setDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setDialogOpen(false)
    setEditingStore(null)
  }

  const onSubmit = async (values) => {
    setSubmitting(true)
    try {
      if (editingStore) {
        await storeService.updateStore(getStoreId(editingStore), values)
        showSuccess('Store updated successfully')
      } else {
        await storeService.createStore(values)
        showSuccess('Store created successfully')
      }
      handleCloseDialog()
      await loadStores()
    } catch (error) {
      showError(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await storeService.deleteStore(getStoreId(deleteTarget))
      showSuccess('Store deleted successfully')
      setDeleteTarget(null)
      await loadStores()
    } catch (error) {
      showError(getErrorMessage(error))
    } finally {
      setDeleting(false)
    }
  }

  const columns = useMemo(
    () => [
      { id: 'name', label: 'Name' },
      { id: 'email', label: 'Email' },
      { id: 'address', label: 'Address' },
      {
        id: 'owner',
        label: 'Owner',
        sortable: false,
        render: (row) => row.owner?.name || row.ownerName || row.ownerId || '—',
      },
      {
        id: 'rating',
        label: 'Rating',
        render: (row) => {
          const value = row.rating ?? row.average ?? row.averageRating ?? 0
          return Number(value).toFixed(1)
        },
      },
      {
        id: 'actions',
        label: 'Actions',
        sortable: false,
        render: (row) => (
          <Box>
            <IconButton aria-label="Edit store" onClick={() => handleOpenEdit(row)}>
              <EditIcon fontSize="small" />
            </IconButton>
            <IconButton aria-label="Delete store" onClick={() => setDeleteTarget(row)}>
              <DeleteIcon fontSize="small" color="error" />
            </IconButton>
          </Box>
        ),
      },
    ],
    [handleOpenEdit],
  )

  const tableRows = useMemo(
    () =>
      stores.map((store) => ({
        ...store,
        id: getStoreId(store),
      })),
    [stores],
  )

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Store Management
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Create, edit, and delete stores
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenCreate}>
          Add Store
        </Button>
      </Box>

      <Box display="flex" gap={2} mb={3}>
        <TextField
          label="Search stores"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          size="small"
          sx={{ minWidth: 280 }}
        />
        <Button variant="outlined" onClick={loadStores}>
          Search
        </Button>
      </Box>

      {loading ? (
        <Box display="flex" justifyContent="center" py={6}>
          <CircularProgress />
        </Box>
      ) : (
        <DataTable columns={columns} rows={tableRows} defaultOrderBy="name" />
      )}

      <Dialog open={dialogOpen} onClose={handleCloseDialog} fullWidth maxWidth="sm">
        <DialogTitle>{editingStore ? 'Edit Store' : 'Add Store'}</DialogTitle>
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <TextField
              fullWidth
              label="Name"
              margin="dense"
              {...register('name')}
              error={Boolean(errors.name)}
              helperText={errors.name?.message}
            />
            <TextField
              fullWidth
              label="Email"
              margin="dense"
              {...register('email')}
              error={Boolean(errors.email)}
              helperText={errors.email?.message}
            />
            <TextField
              fullWidth
              label="Address"
              margin="dense"
              multiline
              rows={2}
              {...register('address')}
              error={Boolean(errors.address)}
              helperText={errors.address?.message}
            />
            <TextField
              fullWidth
              select
              label="Owner"
              margin="dense"
              defaultValue=""
              {...register('ownerId')}
              error={Boolean(errors.ownerId)}
              helperText={errors.ownerId?.message}
            >
              {owners.length === 0 ? (
                <MenuItem value="">No owners available</MenuItem>
              ) : (
                owners.map((owner) => (
                  <MenuItem key={getUserId(owner)} value={String(getUserId(owner))}>
                    {owner.name} ({owner.email})
                  </MenuItem>
                ))
              )}
            </TextField>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={submitting}>
              {submitting ? 'Saving...' : editingStore ? 'Update' : 'Create'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Store"
        message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Box>
  )
}
