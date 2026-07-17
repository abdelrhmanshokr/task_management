import { useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import {
  Alert,
  AppBar,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  Container,
  CssBaseline,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Drawer,
  Grid,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Paper,
  Snackbar,
  TextField,
  ThemeProvider,
  ToggleButton,
  ToggleButtonGroup,
  Toolbar,
  Typography,
  createTheme,
} from '@mui/material';
import { Delete, Edit, Menu } from '@mui/icons-material';
import { Controller, useForm } from 'react-hook-form';
import api, { useAuthStore } from './api';
import type { Stats, Task } from './types';

const theme = createTheme();

function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const setAuth = useAuthStore((state) => state.setAuth);
  const [message, setMessage] = useState<string | null>(null);
  const [severity, setSeverity] = useState<'success' | 'error'>('success');
  const { register, handleSubmit } = useForm<any>({
    defaultValues: mode === 'login' ? { email: '', password: '' } : { name: '', email: '', password: '' },
  });

  const onSubmit = async (values: any) => {
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const response = await api.post(endpoint, values);
      setAuth(response.data.token, response.data.user);
      setMessage(mode === 'login' ? 'Logged in successfully' : 'Registered successfully');
      setSeverity('success');
      window.location.href = '/dashboard';
    } catch (error: any) {
      setMessage(error?.response?.data?.message || 'Authentication failed');
      setSeverity('error');
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <CssBaseline />
      <Card>
        <CardContent>
          <Typography variant="h5" sx={{ mb: 2 }}>{mode === 'login' ? 'Login' : 'Register'}</Typography>
          <form onSubmit={handleSubmit(onSubmit)}>
            {mode === 'register' && <TextField label="Name" fullWidth margin="normal" {...register('name')} />}
            <TextField label="Email" type="email" fullWidth margin="normal" {...register('email')} />
            <TextField label="Password" type="password" fullWidth margin="normal" {...register('password')} />
            <Button type="submit" variant="contained" fullWidth sx={{ mt: 2 }}>
              {mode === 'login' ? 'Login' : 'Register'}
            </Button>
          </form>
          <Button href={mode === 'login' ? '/register' : '/login'} sx={{ mt: 2 }}>
            {mode === 'login' ? 'Create account' : 'Back to login'}
          </Button>
        </CardContent>
      </Card>
      <Snackbar open={Boolean(message)} autoHideDuration={4000} onClose={() => setMessage(null)}>
        <Alert severity={severity}>{message}</Alert>
      </Snackbar>
    </Container>
  );
}

function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, completed: 0, inProgress: 0, overdue: 0 });
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [severity, setSeverity] = useState<'success' | 'error'>('success');

  const { control, reset, handleSubmit, register } = useForm({
    defaultValues: {
      title: '',
      description: '',
      priority: 'MEDIUM',
      dueDate: '',
      isCompleted: false,
    },
  });

  const fetchTasks = async () => {
    try {
      const [taskResponse, statsResponse] = await Promise.all([api.get('/tasks'), api.get('/tasks/stats')]);
      setTasks(taskResponse.data);
      setStats(statsResponse.data);
    } catch {
      setMessage('Failed to load tasks');
      setSeverity('error');
    }
  };

  useEffect(() => {
    void fetchTasks();
  }, []);

  const openCreateDialog = () => {
    reset({ title: '', description: '', priority: 'MEDIUM', dueDate: '', isCompleted: false });
    setEditingTask(null);
    setDialogOpen(true);
  };

  const openEditDialog = (task: Task) => {
    reset({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
      isCompleted: task.isCompleted,
    });
    setEditingTask(task);
    setDialogOpen(true);
  };

  const onSubmit = async (values: Record<string, any>) => {
    try {
      if (editingTask) {
        await api.patch(`/tasks/${editingTask.id}`, values);
        setMessage('Task updated');
      } else {
        await api.post('/tasks', values);
        setMessage('Task created');
      }
      setSeverity('success');
      setDialogOpen(false);
      await fetchTasks();
    } catch (error: any) {
      setMessage(error?.response?.data?.message || 'Task operation failed');
      setSeverity('error');
    }
  };

  const toggleCompleted = async (task: Task) => {
    try {
      await api.patch(`/tasks/${task.id}`, { isCompleted: !task.isCompleted });
      await fetchTasks();
      setMessage('Task updated');
      setSeverity('success');
    } catch (error: any) {
      setMessage(error?.response?.data?.message || 'Could not update task');
      setSeverity('error');
    }
  };

  const deleteTask = async (taskId: number) => {
    try {
      await api.delete(`/tasks/${taskId}`);
      await fetchTasks();
      setMessage('Task deleted');
      setSeverity('success');
    } catch (error: any) {
      setMessage(error?.response?.data?.message || 'Could not delete task');
      setSeverity('error');
    }
  };

  const filteredTasks = useMemo(() => {
    if (filter === 'completed') return tasks.filter((task) => task.isCompleted);
    if (filter === 'active') return tasks.filter((task) => !task.isCompleted);
    return tasks;
  }, [tasks, filter]);

  const drawer = (
    <Box sx={{ width: 240, p: 2 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>TaskFlow</Typography>
      <List>
        {['Dashboard', 'Tasks', 'Calendar'].map((item) => (
          <ListItem key={item}>
            <ListItemText primary={item} />
          </ListItem>
        ))}
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <CssBaseline />
      <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
        <Toolbar>
          <IconButton color="inherit" edge="start" sx={{ mr: 2 }} onClick={() => setMobileOpen(!mobileOpen)}>
            <Menu />
          </IconButton>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>Welcome, {user?.name}</Typography>
          <Button color="inherit" onClick={() => clearAuth()}>Logout</Button>
        </Toolbar>
      </AppBar>
      <Box component="nav" sx={{ width: { md: 240 }, flexShrink: { md: 0 } }}>
        <Drawer variant="temporary" open={mobileOpen} onClose={() => setMobileOpen(false)} sx={{ display: { xs: 'block', md: 'none' } }}>
          {drawer}
        </Drawer>
        <Drawer variant="permanent" open sx={{ display: { xs: 'none', md: 'block' } }}>
          {drawer}
        </Drawer>
      </Box>
      <Box component="main" sx={{ flexGrow: 1, p: 3, mt: 8 }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h4">Dashboard</Typography>
            <Button variant="contained" onClick={openCreateDialog}>Add Task</Button>
          </Box>
          <Grid container spacing={2} sx={{ mb: 3 }}>
            {[
              { label: 'Total', value: stats.total },
              { label: 'Completed', value: stats.completed },
              { label: 'In Progress', value: stats.inProgress },
              { label: 'Overdue', value: stats.overdue },
            ].map((item) => (
              <Grid key={item.label} size={{ xs: 12, sm: 6, md: 3 }}>
                <Paper sx={{ p: 2 }}>
                  <Typography variant="subtitle2">{item.label}</Typography>
                  <Typography variant="h5">{item.value}</Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
          <ToggleButtonGroup value={filter} exclusive onChange={(_, value) => value && setFilter(value)} sx={{ mb: 2 }}>
            <ToggleButton value="all">All</ToggleButton>
            <ToggleButton value="active">Active</ToggleButton>
            <ToggleButton value="completed">Completed</ToggleButton>
          </ToggleButtonGroup>
          <Paper>
            <List>
              {filteredTasks.map((task) => (
                <ListItem key={task.id}>
                  <Checkbox checked={task.isCompleted} onChange={() => toggleCompleted(task)} />
                  <ListItemText
                    primary={task.title}
                    secondary={`${task.description || ''} • ${task.priority} • ${task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}`}
                  />
                  <Chip label={task.priority} color={task.priority === 'HIGH' ? 'error' : task.priority === 'MEDIUM' ? 'warning' : 'success'} sx={{ ml: 2 }} />
                  <Box sx={{ display: 'flex', gap: 1, ml: 2 }}>
                    <IconButton onClick={() => openEditDialog(task)}><Edit /></IconButton>
                    <IconButton onClick={() => deleteTask(task.id)}><Delete /></IconButton>
                  </Box>
                </ListItem>
              ))}
            </List>
          </Paper>
        </Container>
      </Box>
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingTask ? 'Edit Task' : 'Add Task'}</DialogTitle>
        <DialogContent>
          <form id="task-form" onSubmit={handleSubmit(onSubmit)}>
            <TextField label="Title" fullWidth margin="normal" {...register('title', { required: 'Title is required' })} />
            <TextField label="Description" fullWidth multiline rows={3} margin="normal" {...register('description')} />
            <TextField label="Due Date" type="date" fullWidth margin="normal" {...register('dueDate')} />
            <Controller
              name="priority"
              control={control}
              defaultValue="MEDIUM"
              render={({ field }) => (
                <TextField select label="Priority" fullWidth margin="normal" value={field.value} onChange={field.onChange}>
                  <option value="HIGH">High</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="LOW">Low</option>
                </TextField>
              )}
            />
            <Controller
              name="isCompleted"
              control={control}
              defaultValue={false}
              render={({ field }) => (
                <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
                  <Checkbox checked={Boolean(field.value)} onChange={(event) => field.onChange(event.target.checked)} />
                  <Typography>Completed</Typography>
                </Box>
              )}
            />
          </form>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button type="submit" form="task-form" variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
      <Snackbar open={Boolean(message)} autoHideDuration={4000} onClose={() => setMessage(null)}>
        <Alert severity={severity}>{message}</Alert>
      </Snackbar>
    </Box>
  );
}

function App() {
  const token = useAuthStore((state) => state.token);

  return (
    <ThemeProvider theme={theme}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={token ? <Navigate to="/dashboard" /> : <AuthPage mode="login" />} />
          <Route path="/register" element={token ? <Navigate to="/dashboard" /> : <AuthPage mode="register" />} />
          <Route path="/dashboard" element={token ? <DashboardPage /> : <Navigate to="/login" />} />
          <Route path="*" element={<Navigate to={token ? '/dashboard' : '/login'} />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
