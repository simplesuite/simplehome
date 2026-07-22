import * as React from 'react';
import '@fontsource/roboto/300.css';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
import Box from '@mui/material/Box';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import AddIcon from "@mui/icons-material/Add";
import Fab from '@mui/material/Fab';
import {
  themes,
  useGlobalStore
} from "./store/globalStore";
import { useTableStore } from "./store/tableStore";
import { useModalStore } from "./store/modalStore";
import AppToolbar from './components/subcomponents/AppToolbar'
import Toolbar from '@mui/material/Toolbar';
import { Navigate, Outlet } from "react-router-dom";
import Snackbar from '@mui/material/Snackbar';
import MuiAlert, { AlertProps } from '@mui/material/Alert';
import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import Paper from '@mui/material/Paper';
import SettingsIcon from '@mui/icons-material/Settings';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PaidIcon from '@mui/icons-material/Paid';
import AssessmentIcon from '@mui/icons-material/Assessment';
import { redirect, useLocation } from "react-router-dom";
import {
  Link as RouterLink,
} from 'react-router-dom';
import CircularProgress from "@mui/material/CircularProgress";
import Backdrop from "@mui/material/Backdrop";
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import Badge from '@mui/material/Badge';
import UpdatePrompt from "./components/subcomponents/UpdatePrompt";
import { usePwaStore } from "./store/pwaStore";
import { hasSupabaseSession, supabase } from "./lib/supabase";
import { ensureUserRecord } from "./components/extras/ensureUserRecord";

const fabStyle = {
  position: 'fixed',
  bottom: 75,
  right: 16,
};

const Alert = React.forwardRef<HTMLDivElement, AlertProps>(function Alert(
  props,
  ref,
) {
  return <MuiAlert elevation={6} ref={ref} variant="filled" {...props} />;
});

export default function App() {
  let location = useLocation();
  const currentTheme = useGlobalStore(s => s.themeAtom);
  const snackText = useGlobalStore(s => s.snackBarText);
  const theme = useTheme();
  const matches = useMediaQuery(theme.breakpoints.up('sm'));
  const snackSev = useGlobalStore(s => s.snackBarSeverity);
  const snackOpen = useGlobalStore(s => s.snackBarOpen);
  const setSnackOpen = useGlobalStore(s => s.setSnackBarOpen);
  const [actTheme, setTheme] = React.useState(themes.darkTheme);
  const [tabValue, setTabValue] = React.useState(location.pathname);
  const setAddNewTransaction = useModalStore(s => s.setAddTransaction)
  const needRefresh = usePwaStore(s => s.needRefresh)
  const setNeedRefresh = usePwaStore(s => s.setNeedRefresh)
  const pwaUpdateSW = usePwaStore(s => s.updateSW)
  const transactionArray = useTableStore(s => s.transactions)
  const currentUserInfo = useGlobalStore(s => s.currentUser)
  const [unCategorized, setUncategorized] = React.useState(transactionArray.filter((x: any) => x.categoryID === null).length)
  const loadingOpen = useGlobalStore(s => s.mainLoading)
  const [addToHomePU, setAddToHomePU] = React.useState(false)
  const [authChecked, setAuthChecked] = React.useState(false)
  const [isAuthenticated, setIsAuthenticated] = React.useState(() => hasSupabaseSession())

  // Listen for auth state changes to handle login/logout properly
  React.useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setIsAuthenticated(!!session);
      setAuthChecked(true);

      // When a user confirms email and lands here, ensure public.users record exists
      if (session?.user && !currentUserInfo.recordID) {
        await ensureUserRecord();
      }
    });
    // Also check current session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAuthenticated(!!session);
      setAuthChecked(true);
    });
    return () => subscription.unsubscribe();
  }, []);

  const addToHomeClose = (event?: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') { return }
    setAddToHomePU(false);
  };

  React.useEffect(() => {
    setUncategorized(transactionArray.filter((x: any) => x.categoryID === null).length)
  }, [transactionArray])

  React.useEffect(() => {
    if (currentTheme === 'dark') {
      setTheme(themes.darkTheme)
    } else if (currentTheme === 'light') {
      setTheme(themes.lightTheme)
    }
  }, [currentTheme])

  // Wait for auth check to complete before rendering
  if (!authChecked && !isAuthenticated) {
    return null;
  }

  if (!isAuthenticated && authChecked) { return <Navigate to="/login" /> }

  if (location.pathname === '/') { return <Navigate to="/budget" /> }

  const snackClose = (event?: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') { return }
    setSnackOpen(false);
  };

  return (
    <>
      <ThemeProvider theme={actTheme}>
        <CssBaseline />
        <Box sx={{
          display: 'flex',
          minHeight: window.innerHeight,
          backgroundImage: (currentTheme === 'dark' ? 'linear-gradient(to bottom right, #161616, #252525)' : 'linear-gradient(to bottom right,#eee,#fff)'),
          bgcolor: (currentTheme === 'dark' ? '#171717' : 'grey.100')
        }}>
          <Box sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}><AppToolbar /></Box>
          <Box component="main"
            sx={{ width: '100%', p: 2, mb: 8, height: '100%', paddingTop: 'calc(16px + env(safe-area-inset-top, 0px))' }}>
            <Toolbar /><Outlet />
          </Box>
          <Paper sx={{ position: 'fixed', bottom: 0, left: 0, right: 0, paddingBottom: 'env(safe-area-inset-bottom, 0px)' }} elevation={3}>
            {matches ? null : <Fab color='secondary' sx={{ alignSelf: 'center', position: 'absolute', zIndex: 1, left: '50%', transform: 'translateX(-50%)', bottom: 'calc(35px + env(safe-area-inset-bottom, 0px))' }} size="medium"
              onClick={() => setAddNewTransaction(true)}><AddIcon /></Fab>}
            <BottomNavigation
              showLabels
              value={tabValue}
              onChange={(event, newValue: string) => {
                setTabValue(newValue);
                redirect("/" + newValue)
              }}>
              <BottomNavigationAction label="Overview" value='/overview' component={RouterLink} to="overview" icon={<DashboardIcon />} />
              <BottomNavigationAction label="Maintenance" value='/maintenance' component={RouterLink} to="maintenance" icon={<Badge badgeContent={unCategorized} color="secondary"><PaidIcon /></Badge>} />
              <BottomNavigationAction label="Projects" value='/projects' component={RouterLink} to="projects" icon={<AssessmentIcon />} />
              <BottomNavigationAction label="Settings" value='/settings' component={RouterLink} to="settings" icon={<SettingsIcon />} />
            </BottomNavigation>
          </Paper>
        </Box>
        {matches ? <Fab color="secondary" variant='extended' sx={fabStyle} onClick={() => setAddNewTransaction(true)}>
          <AddIcon /> Add Transaction
        </Fab> : null}
        <Snackbar open={snackOpen} autoHideDuration={2000} onClose={snackClose} sx={{ mb: 8 }}>
          {/*@ts-ignore*/}
          <Alert onClose={snackClose} severity={snackSev} sx={{ width: '100%' }}>
            {snackText}
          </Alert>
        </Snackbar>
        <Snackbar open={addToHomePU} autoHideDuration={2000} onClose={addToHomeClose} sx={{ mb: 8 }}>
          {/*@ts-ignore*/}
          <Alert onClose={addToHomeClose} severity="info" sx={{ width: '100%' }}>
            "Install this webapp"
          </Alert>
        </Snackbar>
        <Backdrop
          sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 200 }}
          open={loadingOpen}
        >
          <CircularProgress color="inherit" />
        </Backdrop>
        <UpdatePrompt
          open={needRefresh}
          onUpdate={() => { if (pwaUpdateSW) pwaUpdateSW(true); }}
          onDismiss={() => setNeedRefresh(false)}
        />
      </ThemeProvider>
    </>
  );
}
