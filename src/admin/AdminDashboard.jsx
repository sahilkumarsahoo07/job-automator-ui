import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Snackbar,
  Alert,
  IconButton,
  Box,
  Avatar,
  LinearProgress,
  Tooltip,
  Chip,
  styled,
} from '@mui/material';
import {
  Delete,
  Block,
  CheckCircle,
  Add,
  AdminPanelSettings,
  ManageAccounts,
  Refresh,
  Person,
} from '@mui/icons-material';
import Cookies from 'js-cookie';
import axios from 'axios';

// --- STYLED COMPONENTS FOR FUTURISTIC UI --- //

const FuturisticButton = styled(Button)(() => ({
  borderRadius: '8px',
  textTransform: 'none',
  fontWeight: 600,
  padding: '6px 16px',
  transition: 'all 0.3s ease',
  border: '1px solid transparent',
  '&.MuiButton-containedPrimary': {
    background: 'linear-gradient(45deg, #0D47A1 30%, #1976D2 90%)',
    boxShadow: '0 3px 5px 2px rgba(33, 150, 243, .3)',
    '&:hover': {
      boxShadow: '0 6px 10px 4px rgba(33, 150, 243, .3)',
      transform: 'translateY(-2px)',
    },
     '&:disabled': {
      background: 'rgba(10, 25, 41, 0.5)',
      color: 'grey.700',
      boxShadow: 'none',
    }
  },
  '&.MuiButton-outlined': {
    borderColor: 'rgba(33, 203, 243, 0.5)',
    color: '#64B5F6',
    '&:hover': {
      borderColor: '#21CBF3',
      backgroundColor: 'rgba(33, 203, 243, 0.1)',
    },
    '&:disabled': {
      borderColor: 'rgba(255, 255, 255, 0.2)',
      color: 'grey.700',
    }
  },
}));

const GlassPanel = styled(Box)(() => ({
  background: 'rgba(10, 25, 41, 0.55)',
  backdropFilter: 'blur(15px)',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  borderRadius: '16px',
  padding: '24px',
  boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
}));

const StyledTableRow = styled(TableRow)(() => ({
  transition: 'background-color 0.3s ease, box-shadow 0.3s ease',
  '&:hover': {
    backgroundColor: 'rgba(33, 150, 243, 0.08)',
    boxShadow: 'inset 3px 0 0 #21CBF3',
  },
  '& td, & th': {
    borderBottom: '1px solid rgba(255, 255, 255, 0.07)',
  }
}));

const StyledTextField = styled(TextField)(() => ({
  '& label': { color: '#90A4AE' },
  '& label.Mui-focused': { color: '#64B5F6' },
  '& .MuiOutlinedInput-root': {
    color: '#ECEFF1',
    '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.23)' },
    '&:hover fieldset': { borderColor: 'rgba(255, 255, 255, 0.5)' },
    '&.Mui-focused fieldset': { borderColor: '#64B5F6' },
  },
}));

// --- HELPER & UI COMPONENTS --- //

const formatDateTime = (dateString) => {
  if (!dateString) return <Typography variant="body2" sx={{ color: 'grey.500' }}>Never logged in</Typography>;
  const date = new Date(dateString);
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'pm' : 'am';
  const formattedHours = hours % 12 || 12;
  const formattedMinutes = minutes.toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear();
  return (
    <Typography variant="body2" color="#B0BEC5">
      {`${formattedHours}:${formattedMinutes}${ampm}`}
      <Box component="span" sx={{ color: 'grey.500', mx: 0.5 }}>|</Box>
      {`${month}-${day}-${year}`}
    </Typography>
  );
};

const StatusBadge = ({ active }) => (
  <Chip
    label={active ? 'Active' : 'Banned'}
    sx={{
      background: active ? 'linear-gradient(45deg, #00C853, #69F0AE)' : 'linear-gradient(45deg, #D32F2F, #FF7043)',
      color: 'white',
      fontWeight: 600,
      borderRadius: '6px',
      textShadow: '0 1px 2px rgba(0,0,0,0.3)',
    }}
  />
);

const RoleBadge = ({ role }) => {
  const roleConfig = {
    admin: { icon: <AdminPanelSettings />, color: '#F44336', label: 'Admin' },
    manager: { icon: <ManageAccounts />, color: '#FF9800', label: 'Manager' },
    user: { icon: <Person />, color: '#2196F3', label: 'User' },
  };
  const config = roleConfig[role];
  return (
    <Chip
      icon={config.icon}
      label={config.label}
      sx={{
        bgcolor: 'rgba(0,0,0,0.2)',
        color: 'white',
        fontWeight: 500,
        border: `1px solid ${config.color}`,
        '& .MuiChip-icon': { color: config.color },
      }}
    />
  );
};

// --- MAIN DASHBOARD COMPONENT --- //

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [openCreateDialog, setOpenCreateDialog] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'user' });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [loading, setLoading] = useState(true);

  const accessToken = Cookies.get('access_token');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://127.0.0.1:8001/admin/users', {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });
      setUsers(response.data);
    } catch (error) {
      setSnackbar({ open: true, message: error.response?.data?.detail || 'Failed to fetch users', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleApiCall = async (apiCall, successMessage, errorMessage) => {
    try {
      await apiCall();
      await fetchUsers();
      setSnackbar({ open: true, message: successMessage, severity: 'success' });
    } catch (error) {
      setSnackbar({ open: true, message: error.response?.data?.detail || errorMessage, severity: 'error' });
    }
  };

  const handleBanUser = (email) => handleApiCall(() => axios.put(`http://127.0.0.1:8001/admin/ban-user/${email}`, {}, { headers: { 'Authorization': `Bearer ${accessToken}` } }), 'User banned successfully', 'Failed to ban user');
  const handleUnbanUser = (email) => handleApiCall(() => axios.put(`http://127.0.0.1:8001/admin/unban-user/${email}`, {}, { headers: { 'Authorization': `Bearer ${accessToken}` } }), 'User unbanned successfully', 'Failed to unban user');
  const handleDeleteUser = (email) => handleApiCall(() => axios.delete(`http://127.0.0.1:8001/admin/delete-user/${email}`, { headers: { 'Authorization': `Bearer ${accessToken}` } }), 'User deleted successfully', 'Failed to delete user');
  
  const handleCreateUser = () => {
    handleApiCall(() => axios.post('http://127.0.0.1:8001/admin/create-user', newUser, { headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${accessToken}` } }), 'User created successfully', 'Failed to create user');
    setOpenCreateDialog(false);
    setNewUser({ name: '', email: '', password: '', role: 'user' });
  };

  return (
    <Box sx={{color: 'white', p: 4 }}>
      <Container maxWidth="xl">
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 2 }}>
            <AdminPanelSettings sx={{ fontSize: 40, color: '#64B5F6' }} />
            User Management Console
          </Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <FuturisticButton onClick={fetchUsers} disabled={loading} variant="outlined" startIcon={<Refresh />}>
              Refresh
            </FuturisticButton>
            <FuturisticButton variant="contained" color="primary" startIcon={<Add />} onClick={() => setOpenCreateDialog(true)}>
              Add User
            </FuturisticButton>
          </Box>
        </Box>

        <GlassPanel>
          {loading && <LinearProgress sx={{ height: '2px', backgroundColor: 'rgba(33, 203, 243, 0.2)', '& .MuiLinearProgress-bar': { background: 'linear-gradient(90deg, #2196F3, #21CBF3)' } }} />}
          <Table>
            <TableHead>
              <TableRow sx={{ '& th': { color: '#90A4AE', fontWeight: 600, borderBottom: '1px solid rgba(255, 255, 255, 0.1)' } }}>
                <TableCell>User</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="center">Logins</TableCell>
                <TableCell>Last Login</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {!loading && users.map((user) => (
                <StyledTableRow key={user.email}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar sx={{ bgcolor: '#1976D2', color: 'white' }}>{user.name.charAt(0).toUpperCase()}</Avatar>
                      <Box>
                        <Typography fontWeight={500} color="white">{user.name}</Typography>
                        <Typography variant="body2" color="grey.400">{user.email}</Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell><RoleBadge role={user.role} /></TableCell>
                  <TableCell><StatusBadge active={user.is_active} /></TableCell>
                  <TableCell align="center"><Typography fontWeight={500} color="white">{user.login_count}</Typography></TableCell>
                  <TableCell>{formatDateTime(user.last_login)}</TableCell>
                  <TableCell align="center">
                    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
                      {user.role !== 'admin' && (
                        <>
                          <Tooltip title={user.is_active ? 'Ban User' : 'Unban User'}>
                            <IconButton onClick={() => user.is_active ? handleBanUser(user.email) : handleUnbanUser(user.email)} size="small" sx={{ color: user.is_active ? '#FFC107' : '#4CAF50' }}>
                              {user.is_active ? <Block /> : <CheckCircle />}
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete User">
                            <IconButton onClick={() => handleDeleteUser(user.email)} size="small" sx={{ color: '#F44336' }}>
                              <Delete />
                            </IconButton>
                          </Tooltip>
                        </>
                      )}
                    </Box>
                  </TableCell>
                </StyledTableRow>
              ))}
            </TableBody>
          </Table>
          {!loading && users.length === 0 && (
            <Box sx={{ textAlign: 'center', p: 4 }}>
              <Typography color="grey.500">No users found.</Typography>
            </Box>
          )}
        </GlassPanel>

        <Dialog open={openCreateDialog} onClose={() => setOpenCreateDialog(false)} PaperComponent={GlassPanel} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ fontWeight: 600, color: 'white', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>Create New User</DialogTitle>
          <DialogContent sx={{ pt: '20px !important' }}>
            <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 1 }}>
              <StyledTextField autoFocus label="Full Name" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} />
              <StyledTextField label="Email Address" type="email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} />
              <StyledTextField label="Password" type="password" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} />
              <FormControl>
                <InputLabel sx={{ color: '#90A4AE' }}>Role</InputLabel>
                <Select value={newUser.role} label="Role" onChange={(e) => setNewUser({ ...newUser, role: e.target.value })} sx={{ color: 'white', '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255, 255, 255, 0.23)' }, '& .MuiSvgIcon-root': { color: '#90A4AE' } }}>
                  <MenuItem value="user">User</MenuItem>
                  <MenuItem value="manager">Manager</MenuItem>
                  <MenuItem value="admin">Administrator</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: '16px 24px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            <FuturisticButton onClick={() => setOpenCreateDialog(false)}>Cancel</FuturisticButton>
            <FuturisticButton onClick={handleCreateUser} variant="contained" color="primary" disabled={!newUser.name || !newUser.email || !newUser.password}>Create</FuturisticButton>
          </DialogActions>
        </Dialog>

        <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} variant="filled" sx={{ width: '100%', color: 'white' }}>
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Container>
    </Box>
  );
};

export default AdminDashboard;