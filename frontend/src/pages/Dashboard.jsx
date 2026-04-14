import { useAuth } from '../context/AuthContext';
import AdminDashboard from './dashboards/AdminDashboard';
import TechnicianDashboard from './dashboards/TechnicianDashboard';
import ClientDashboard from './dashboards/ClientDashboard';

const Dashboard = () => {
  const { user } = useAuth();

  switch (user?.role) {
    case 'admin':      return <AdminDashboard />;
    case 'technician': return <TechnicianDashboard />;
    case 'client':     return <ClientDashboard />;
    default:           return <div>Access Denied</div>;
  }
};

export default Dashboard;
