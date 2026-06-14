import { yupResolver } from '@hookform/resolvers/yup'
import AddIcon from '@mui/icons-material/Add'
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  Paper,
  TextField,
  Typography,
} from '@mui/material'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import DataTable from '../../components/DataTable'
import { useNotification } from '../../context/NotificationContext'
import * as userService from '../../services/userService'
import {
  getErrorMessage,
  getRoleLabel,
  getUserId,
  normalizeList,
  normalizeStats,
} from '../../utils/helpers'
import { userSchema } from '../../utils/validators'

export default function UserManagement() {
  const { showError, showSuccess } = useNotification()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [users, setUsers] = useState([])
  const [stats, setStats] = useState(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [filters, setFilters] = useState({
    name: '',
    email: '',
    address: '',
    role: '',
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(userSchema),
    defaultValues: {
      name: '',
      email: '',
      address: '',
      password: '',
      role: 'user',
    },
  })

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [usersData, statsData] = await Promise.all([
        userService.getUsers(filters),
        userService.getUserStats(),
      ])
      setUsers(normalizeList(usersData))
      setStats(normalizeStats(statsData))
    } catch (error) {
      showError(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }, [filters, showError])

  useEffect(() => {
    loadData()
  }, [loadData])

  const columns = useMemo(
    () => [
      { id: 'name', label: 'Name' },
      { id: 'email', label: 'Email' },
      {
        id: 'role',
        label: 'Role',
        render: (row) => getRoleLabel(row.role),
      },
      { id: 'address', label: 'Address' },
      {
        id: 'actions',
        label: 'Actions',
        sortable: false,
        render: (row) => (
          <Button size="small" onClick={() => navigate(`/admin/users/${getUserId(row)}`)}>
            View
          </Button>
        ),
      },
    ],
    [navigate],
  )

  const tableRows = useMemo(
    () =>
      users.map((user) => ({
        ...user,
        id: getUserId(user),
      })),
    [users],
  )

  const handleOpenDialog = () => {
    reset({
      name: '',
      email: '',
      address: '',
      password: '',
      role: 'user',
    })
    setDialogOpen(true)
  }

  const handleFilterChange = (field) => (event) => {
    setFilters((prev) => ({ ...prev, [field]: event.target.value }))
  }

  const handleCloseDialog = () => {
    setDialogOpen(false)
  }

  const onSubmit = async (values) => {
    setSubmitting(true)
    try {
      await userService.createUser(values)
      showSuccess('User created successfully')
      setDialogOpen(false)
      await loadData()
    } catch (error) {
      showError(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" py={6}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" gutterBottom>
            User Management
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Create and view platform users
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenDialog}>
          Add User
        </Button>
      </Box>

      <Paper sx={{ p: 3, mb: 3 }} variant="outlined">
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              label="Name"
              size="small"
              value={filters.name}
              onChange={handleFilterChange('name')}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              label="Email"
              size="small"
              value={filters.email}
              onChange={handleFilterChange('email')}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              label="Address"
              size="small"
              value={filters.address}
              onChange={handleFilterChange('address')}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              select
              label="Role"
              size="small"
              value={filters.role}
              onChange={handleFilterChange('role')}
            >
              <MenuItem value="">All Roles</MenuItem>
              <MenuItem value="admin">Admin</MenuItem>
              <MenuItem value="normal_user">Normal User</MenuItem>
              <MenuItem value="store_owner">Store Owner</MenuItem>
            </TextField>
          </Grid>
        </Grid>
        <Box display="flex" gap={2} mt={2}>
          <Button variant="contained" onClick={loadData}>
            Apply Filters
          </Button>
          <Button
            variant="outlined"
            onClick={() =>
              setFilters({ name: '', email: '', address: '', role: '' })
            }
          >
            Clear Filters
          </Button>
        </Box>
      </Paper>

      {stats && (
        <Grid container spacing={2} mb={3}>
              {Object.entries(stats).map(([key, value]) => (
                <Grid item xs={12} sm={4} key={key}>
                  <Paper sx={{ p: 2 }} variant="outlined">
                    <Typography variant="body2" color="text.secondary">
                      {key}
                    </Typography>
                    {value && typeof value === 'object' ? (
                      Object.entries(value).map(([k, v]) => (
                        <Typography variant="body2" key={k}>
                          {k}: {String(v)}
                        </Typography>
                      ))
                    ) : (
                      <Typography variant="h6">{String(value)}</Typography>
                    )}
                  </Paper>
                </Grid>
              ))}
        </Grid>
      )}

      <DataTable columns={columns} rows={tableRows} defaultOrderBy="name" />

      <Dialog open={dialogOpen} onClose={handleCloseDialog} fullWidth maxWidth="sm">
        <DialogTitle>Add User</DialogTitle>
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
              label="Password"
              type="password"
              margin="dense"
              {...register('password')}
              error={Boolean(errors.password)}
              helperText={errors.password?.message}
            />
            <TextField
              fullWidth
              select
              label="Role"
              margin="dense"
              defaultValue="user"
              {...register('role')}
              error={Boolean(errors.role)}
              helperText={errors.role?.message}
            >
              <MenuItem value="user">User</MenuItem>
              <MenuItem value="owner">Owner</MenuItem>
              <MenuItem value="admin">Admin</MenuItem>
            </TextField>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={submitting}>
              {submitting ? 'Saving...' : 'Create User'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  )
}
