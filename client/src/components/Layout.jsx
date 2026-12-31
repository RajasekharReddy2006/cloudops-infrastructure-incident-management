import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Activity, Box, CircleAlert, Cloud, LayoutDashboard, Rocket, LogOut, ShieldCheck } from 'lucide-react';

export default function Layout() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('cloudops_user') || '{}');
  function logout() { localStorage.removeItem('cloudops_token'); localStorage.removeItem('cloudops_user'); navigate('/login'); }
  const links = [
    ['/','Overview',LayoutDashboard], ['/services','Services',Box], ['/incidents','Incidents',CircleAlert], ['/deployments','Deployments',Rocket], ['/monitoring','Monitoring & logs',Activity]
  ];
  return <div className="shell"><aside className="sidebar"><div className="brand"><span className="brand-mark"><Cloud size={20}/></span>cloudops<span style={{color:'#719dff'}}>.</span></div><div className="nav-label">WORKSPACE</div>{links.map(([to,label,Icon])=><NavLink key={to} to={to} end={to==='/'} className={({isActive})=>'nav-link'+(isActive?' active':'')}><Icon size={17}/>{label}</NavLink>)}<div className="nav-label">OPERATIONS</div><div className="side-bottom"><div className="nav-link" style={{cursor:'default'}}><ShieldCheck size={17}/><span>{user.role || 'developer'}</span></div><button className="nav-link" style={{width:'100%',border:0,background:'transparent'}} onClick={logout}><LogOut size={17}/>Sign out</button></div></aside><main className="main"><Outlet/></main></div>;
}
