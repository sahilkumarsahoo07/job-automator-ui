import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, Radar
} from 'recharts';
import Cookies from 'js-cookie';


const UserScrapingStats = () => {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Default to 'admin' for demonstration purposes
  const userRole = Cookies.get('user_role');

  useEffect(() => {
    if (userRole === 'manager' || userRole === 'admin') {
      fetchUserScrapingStats();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userRole]);

  const fetchUserScrapingStats = async () => {
    try {
      const accessToken = Cookies.get('access_token');
      const response = await fetch('http://127.0.0.1:8001/admin/users/scraping-stats', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch scraping stats');
      }

      const data = await response.json();
      setStats(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (userRole !== 'manager' && userRole !== 'admin') {
    return <AccessDenied />;
  }

  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState error={error} />;
  }

  const totalSessions = stats.reduce((sum, user) => sum + user.total_scrape_sessions, 0);
  const totalJobs = stats.reduce((sum, user) => sum + user.total_jobs_added, 0);
  const avgJobsPerSession = totalSessions > 0 ? (totalJobs / totalSessions).toFixed(2) : 0;
  
  const radarData = [
    { name: 'Users', value: stats.length },
    { name: 'Sessions', value: totalSessions },
    { name: 'Total Jobs', value: totalJobs },
    { name: 'Efficiency', value: parseFloat(avgJobsPerSession) },
  ];

  return (
    <div className="min-h-screen w-full  p-4 sm:p-6 lg:p-8">
       {/* Background Aurora */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
        <div className="absolute w-[40rem] h-[40rem] -left-40 top-20 bg-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute w-[30rem] h-[30rem] -right-40 bottom-0 bg-cyan-500/20 rounded-full blur-3xl animate-pulse animation-delay-3000"></div>
      </div>
      
      <div className="max-w-8xl mx-auto relative z-10">
        {/* Header */}
        <header className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400 to-purple-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
            <ChartBarIcon className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white">User Scraping Statistics</h1>
            <p className="text-slate-400 text-lg">A real-time overview of scraping activities.</p>
          </div>
        </header>

        {/* Main Content Grid */}
        <div className="grid grid-cols-12 gap-6">
          {/* Stat Cards */}
          <div className="col-span-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard title="Total Users" value={stats.length} icon={<UsersIcon />} color="cyan" />
            <StatCard title="Scraping Sessions" value={totalSessions.toLocaleString()} icon={<SessionsIcon />} color="green" />
            <StatCard title="Jobs Added" value={totalJobs.toLocaleString()} icon={<JobsIcon />} color="orange" />
            <StatCard title="Avg. Jobs/Session" value={avgJobsPerSession} icon={<EfficiencyIcon />} color="pink" />
          </div>

          {/* User Performance Chart */}
          <div className="col-span-12 lg:col-span-8">
            <GlassPanel>
              <PanelHeader title="User Performance" icon={<ChartBarIcon />} />
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats} margin={{ top: 20, right: 10, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: '14px' }} />
                    <Bar dataKey="total_scrape_sessions" name="Sessions" fill="url(#colorSessions)" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="total_jobs_added" name="Jobs Added" fill="url(#colorJobs)" radius={[4, 4, 0, 0]} />
                    <defs>
                      <linearGradient id="colorSessions" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.2}/>
                      </linearGradient>
                      <linearGradient id="colorJobs" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f472b6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#f472b6" stopOpacity={0.2}/>
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </GlassPanel>
          </div>

          {/* Overall Stats Radar Chart */}
          <div className="col-span-12 lg:col-span-4">
             <GlassPanel>
              <PanelHeader title="Overall Stats" icon={<RadarIcon />} />
              <div className="h-80 w-full">
                 <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                    <PolarGrid stroke="rgba(255, 255, 255, 0.2)" />
                    <PolarAngleAxis dataKey="name" stroke="#cbd5e1" fontSize={14} />
                    <Radar name="Metrics" dataKey="value" stroke="#818cf8" fill="#818cf8" fillOpacity={0.6} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </GlassPanel>
          </div>

          {/* Users Table */}
          <div className="col-span-12">
            <GlassPanel>
              <PanelHeader title="User Leaderboard" icon={<UsersIcon />} />
              <div className="mt-4 flow-root">
                <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                  <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
                    <table className="min-w-full">
                      <thead className="border-b border-slate-700/50">
                        <tr>
                          <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-white sm:pl-0">User</th>
                          <th scope="col" className="px-3 py-3.5 text-center text-sm font-semibold text-white">Sessions</th>
                          <th scope="col" className="px-3 py-3.5 text-center text-sm font-semibold text-white">Jobs Added</th>
                          <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-white">Efficiency (Jobs / Session)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {stats.sort((a,b) => b.total_jobs_added - a.total_jobs_added).map(user => {
                          const jobsPerSession = user.total_scrape_sessions > 0 ? (user.total_jobs_added / user.total_scrape_sessions) : 0;
                          const maxEfficiency = Math.max(...stats.map(u => u.total_scrape_sessions > 0 ? (u.total_jobs_added / u.total_scrape_sessions) : 0));
                          const progressPercentage = maxEfficiency > 0 ? (jobsPerSession / maxEfficiency) * 100 : 0;
                          return (
                            <tr key={user.user_id} className="hover:bg-slate-800/40 transition-colors duration-300">
                              <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm sm:pl-0">
                                <div className="flex items-center gap-4">
                                  <div className="h-11 w-11 flex-shrink-0">
                                    <div className="h-11 w-11 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center font-bold text-white text-lg">
                                      {user.name.charAt(0)}
                                    </div>
                                  </div>
                                  <div>
                                    <div className="font-medium text-white">{user.name}</div>
                                    <div className="text-slate-400">{user.email}</div>
                                  </div>
                                </div>
                              </td>
                              <td className="whitespace-nowrap px-3 py-4 text-center text-lg font-medium text-green-400">{user.total_scrape_sessions}</td>
                              <td className="whitespace-nowrap px-3 py-4 text-center text-lg font-medium text-orange-400">{user.total_jobs_added}</td>
                              <td className="whitespace-nowrap px-3 py-4">
                                <div className="flex items-center gap-4">
                                  <div className="w-full bg-slate-700 rounded-full h-2.5">
                                    <div className="bg-gradient-to-r from-cyan-400 to-pink-500 h-2.5 rounded-full" style={{ width: `${progressPercentage}%` }}></div>
                                  </div>
                                   <span className="font-semibold text-white text-base min-w-[3rem]">{jobsPerSession.toFixed(2)}</span>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </GlassPanel>
          </div>
        </div>
      </div>
    </div>
  );
};


// Sub-components
const GlassPanel = ({ children, className = '' }) => (
  <div className={`bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 shadow-2xl shadow-black/20 ${className}`}>
    {children}
  </div>
);

const PanelHeader = ({ title, icon }) => (
  <div className="flex items-center gap-3 mb-4">
    <div className="w-8 h-8 flex items-center justify-center text-cyan-300">{icon}</div>
    <h2 className="text-xl font-bold text-white">{title}</h2>
  </div>
);

const StatCard = ({ title, value, icon, color }) => {
  const colorClasses = {
    cyan: 'from-cyan-500/80 to-cyan-500',
    green: 'from-green-500/80 to-green-500',
    orange: 'from-orange-500/80 to-orange-500',
    pink: 'from-pink-500/80 to-pink-500',
  };
  return (
    <GlassPanel className="p-5 hover:-translate-y-1 transition-transform duration-300">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-300">{title}</p>
        <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${colorClasses[color]} flex items-center justify-center text-white shadow-lg`}>
          {icon}
        </div>
      </div>
      <p className="text-3xl font-bold text-white mt-2">{value}</p>
    </GlassPanel>
  );
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900/80 backdrop-blur-md border border-slate-700 p-3 rounded-lg shadow-lg">
        <p className="font-bold text-base text-white">{label}</p>
        {payload.map((p, i) => (
          <p key={i} className="text-sm" style={{ color: p.color }}>
            {`${p.name}: ${p.value.toLocaleString()}`}
          </p>
        ))}
      </div>
    );
  }
  return null;
};


// System State Components
const LoadingState = () => (
  <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white">
    <div className="relative flex items-center justify-center">
      <div className="w-20 h-20 border-4 border-purple-400/30 rounded-full"></div>
      <div className="w-20 h-20 border-4 border-t-purple-400 rounded-full animate-spin absolute"></div>
    </div>
    <p className="mt-4 text-lg tracking-widest uppercase">Loading...</p>
  </div>
);

const StatePanel = ({ title, message, icon, color }) => (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <GlassPanel className="max-w-md w-full">
            <div className="flex flex-col items-center text-center">
                <div className={`w-16 h-16 rounded-full bg-${color}-500/20 flex items-center justify-center mb-4 border-2 border-${color}-400/50`}>
                    {React.cloneElement(icon, { className: `w-8 h-8 text-${color}-400` })}
                </div>
                <h1 className={`text-2xl font-bold text-white`}>{title}</h1>
                <p className="text-slate-400 mt-2">{message}</p>
            </div>
        </GlassPanel>
    </div>
);

const ErrorState = ({ error }) => <StatePanel title="Error" message={error} icon={<AlertTriangleIcon />} color="red" />;
const AccessDenied = () => <StatePanel title="Access Denied" message="You do not have permission to view this page." icon={<LockIcon />} color="yellow" />;


// Icons
const ChartBarIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" /></svg>;
const UsersIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-2.253M15 19.128v-3.86a2.25 2.25 0 00-4.5 0v3.86m0 0a2.25 2.25 0 004.5 0M12 12.75h.008v.008H12v-.008zM12 15a2.25 2.25 0 01-2.25-2.25V12a2.25 2.25 0 012.25-2.25h.008a2.25 2.25 0 012.25 2.25v.75a2.25 2.25 0 01-2.25 2.25h-.008z" /></svg>;
const SessionsIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12c0-1.232-.046-2.453-.138-3.662a4.006 4.006 0 00-3.7-3.7 48.678 48.678 0 00-7.324 0 4.006 4.006 0 00-3.7 3.7c-.092 1.21-.138 2.43-.138 3.662a48.678 48.678 0 007.324 0zM19.5 12v3.25c0 .621-.504 1.125-1.125 1.125H5.625a1.125 1.125 0 01-1.125-1.125V12m15 0a48.49 48.49 0 01-7.5 0" /></svg>;
const JobsIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.07a2.25 2.25 0 01-2.25 2.25H5.97a2.25 2.25 0 01-2.25-2.25V14.15M12 12.75a.75.75 0 01.75-.75h.01a.75.75 0 01.75.75v.01a.75.75 0 01-.75.75h-.01a.75.75 0 01-.75-.75v-.01zM12 9.75a.75.75 0 00-.75.75v.01c0 .414.336.75.75.75h.01a.75.75 0 00.75-.75v-.01a.75.75 0 00-.75-.75h-.01z" /></svg>;
const EfficiencyIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 006 16.5h12A2.25 2.25 0 0020.25 14.25V3M3.75 21h16.5M12 3v18" /></svg>;
const RadarIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" /></svg>;
const LockIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" /></svg>;
const AlertTriangleIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126z" /></svg>;

export default UserScrapingStats;