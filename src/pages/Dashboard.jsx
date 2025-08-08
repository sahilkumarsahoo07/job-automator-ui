import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUpload, FiSearch, FiBarChart2, FiUser, FiMail, FiPhone, FiAward, FiFileText, FiCpu, FiZap, FiChevronRight, FiHome, FiSettings, FiPlus, FiUploadCloud, FiLogOut, FiX } from 'react-icons/fi';
import JobList from '../components/JobList/JobList';
import JobSearch from '../components/JobList/JobSearch';
import ApplicationTracker from '../components/Dashboard/ApplicationTracker';
import { RiDashboardLine, RiRobot2Line } from 'react-icons/ri';
import { TbChartArcs, TbFilterSearch } from 'react-icons/tb';
import { IoMdAnalytics } from 'react-icons/io';
import { Menu, MenuItem, ListItemIcon, Divider } from '@mui/material';
import { Logout, Settings, Person, DashboardOutlined } from '@mui/icons-material';
import Cookies from 'js-cookie';
import AdminDashboard from '../admin/AdminDashboard';
import UserScrapingStats from '../admin/UserScrapingStats';

const Dashboard = () => {
  const userRole = Cookies.get('user_role');
  const [activeTab, setActiveTab] = useState(userRole === 'admin' ? 'userJobScraping' : 'upload');
  const [resumes, setResumes] = useState([]);
  const [selectedResume, setSelectedResume] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [deletePopupOpen, setDeletePopupOpen] = useState(false);
  const [resumeToDelete, setResumeToDelete] = useState(null);
  const accessToken = Cookies.get('access_token');


// Inside your component
  useEffect(() => {
    const fetchResumes = async () => {
      setIsLoading(true);
      try {
        
        if (!accessToken) {
          console.error('No access token found');
          // Optionally redirect to login if no token found
          // window.location.href = '/login';
          return;
        }

        const response = await fetch('http://127.0.0.1:8001/resumes', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
        });

        if (!response.ok) {
          if (response.status === 401) {
            // Token expired or invalid - redirect to login
            window.location.href = '/login';
            return;
          }
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        setResumes(data);
        if (data.length > 0) setSelectedResume(data[0]);
      } catch (error) {
        console.error('Error fetching resumes:', error);
        // Handle error (e.g., show error message to user)
      } finally {
        setIsLoading(false);
      }
    };

    fetchResumes();
  }, []);

  // Add this effect to handle clicks outside the dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      const profileSection = document.querySelector('.profile-section');
      if (profileSection && !profileSection.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
    };

    if (profileDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [profileDropdownOpen]);

  const handleFileUpload = async (file) => {
    if (!file) return;
    
    const formData = new FormData();
    formData.append('file', file);

    setIsLoading(true);
    setUploadProgress(0);

    try {
      const response = await fetch('http://127.0.0.1:8001/resume/parse', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        body: formData,
      });

      if (!response.ok) {
        if (response.status === 401) {
          window.location.href = '/login';
          return;
        }
        throw new Error('Upload failed');
      }

      const newResume = await response.json();
      setResumes(prev => [...prev, newResume]);
      setSelectedResume(newResume);
    } catch (error) {
      console.error('Error uploading file:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleLogout = async () => {
    try {
      // Get the access token from cookies
      
      if (!accessToken) {
        console.error('No access token found');
        window.location.href = '/login';
        return;
      }

      const response = await fetch('http://127.0.0.1:8001/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
      });
      
      if (response.ok) {
        // Clear client-side cookies
        Cookies.remove('access_token');
        Cookies.remove('refresh_token');
        
        // Redirect to login page
        window.location.href = '/login';
      } else {
        console.error('Logout failed:', await response.text());
      }
    } catch (error) {
      console.error('Error during logout:', error);
      // Still redirect to login page even if error occurs
      window.location.href = '/login';
    }
  };

  const handleDeleteResume = async (resumeId) => {
    try {
      const response = await fetch(`http://127.0.0.1:8001/resume/${resumeId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        setResumes(prev => prev.filter(resume => resume._id !== resumeId));
        if (selectedResume?._id === resumeId) {
          setSelectedResume(null);
        }
        // Optional: Add a success toast/notification here
      } else {
        console.error('Failed to delete resume');
        // Optional: Add an error toast/notification here
      }
    } catch (error) {
      console.error('Error deleting resume:', error);
    }
  };


  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans flex overflow-hidden">
      {/* Collapsible Sidebar */}
      <motion.div
        initial={{ width: sidebarCollapsed ? 80 : 280 }}
        animate={{ width: sidebarCollapsed ? 80 : 280 }}
        className="bg-gray-800 border-r border-gray-700 flex flex-col z-20"
      >
        <div className="p-4 flex items-center justify-between border-b border-gray-700">
          {!sidebarCollapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center space-x-2"
            >
              <div className="p-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600">
                <RiRobot2Line className="text-xl" />
              </div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                ResumeAI
              </h1>
            </motion.div>
          )}
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-1 rounded-md hover:bg-gray-700"
          >
            <FiChevronRight
              className={`transition-transform ${
                sidebarCollapsed ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>

        <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
          {userRole === "user" && (
            <>
              <button
                onClick={() => setActiveTab("upload")}
                className={`flex items-center w-full p-3 rounded-lg transition-all ${
                  activeTab === "upload"
                    ? "bg-gradient-to-r from-cyan-900/40 to-blue-900/40 border border-cyan-500/30 shadow-lg"
                    : "hover:bg-gray-700/50"
                }`}
              >
                <FiUpload className="text-lg" />
                {!sidebarCollapsed && (
                  <span className="ml-3">Resume Upload</span>
                )}
              </button>
              <button
                onClick={() => setActiveTab("search")}
                className={`flex items-center w-full p-3 rounded-lg transition-all ${
                  activeTab === "search"
                    ? "bg-gradient-to-r from-cyan-900/40 to-blue-900/40 border border-cyan-500/30 shadow-lg"
                    : "hover:bg-gray-700/50"
                }`}
              >
                <FiSearch className="text-lg" />
                {!sidebarCollapsed && <span className="ml-3">Job Search</span>}
              </button>
              <button
                onClick={() => setActiveTab("jobs")}
                className={`flex items-center w-full p-3 rounded-lg transition-all ${
                  activeTab === "jobs"
                    ? "bg-gradient-to-r from-cyan-900/40 to-blue-900/40 border border-cyan-500/30 shadow-lg"
                    : "hover:bg-gray-700/50"
                }`}
              >
                <FiSearch className="text-lg" />
                {!sidebarCollapsed && (
                  <span className="ml-3">Job Matching</span>
                )}
              </button>
              <button
                onClick={() => setActiveTab("tracker")}
                className={`flex items-center w-full p-3 rounded-lg transition-all ${
                  activeTab === "tracker"
                    ? "bg-gradient-to-r from-cyan-900/40 to-blue-900/40 border border-cyan-500/30 shadow-lg"
                    : "hover:bg-gray-700/50"
                }`}
              >
                <TbChartArcs className="text-lg" />
                {!sidebarCollapsed && (
                  <span className="ml-3">Application Tracker</span>
                )}
              </button>
              <button
                onClick={() => setActiveTab("analytics")}
                className={`flex items-center w-full p-3 rounded-lg transition-all ${
                  activeTab === "analytics"
                    ? "bg-gradient-to-r from-cyan-900/40 to-blue-900/40 border border-cyan-500/30 shadow-lg"
                    : "hover:bg-gray-700/50"
                }`}
              >
                <IoMdAnalytics className="text-lg" />
                {!sidebarCollapsed && (
                  <span className="ml-3">Career Analytics</span>
                )}
              </button>
            </>
          )}

          {(userRole === "admin" || userRole === "manager") && (
            <>
              <button
                onClick={() => setActiveTab("userJobScraping")}
                className={`flex items-center w-full p-3 rounded-lg transition-all ${
                  activeTab === "userJobScraping"
                    ? "bg-gradient-to-r from-cyan-900/40 to-blue-900/40 border border-cyan-500/30 shadow-lg"
                    : "hover:bg-gray-700/50"
                }`}
              >
                <TbFilterSearch className="text-lg" />
                {!sidebarCollapsed && (
                  <span className="ml-3">User Job Scraping</span>
                )}
              </button>

              <button
                onClick={() => setActiveTab("admin")}
                className={`flex items-center w-full p-3 rounded-lg transition-all ${
                  activeTab === "admin"
                    ? "bg-gradient-to-r from-cyan-900/40 to-blue-900/40 border border-cyan-500/30 shadow-lg"
                    : "hover:bg-gray-700/50"
                }`}
              >
                <DashboardOutlined className="text-lg" />
                {!sidebarCollapsed && (
                  <span className="ml-3">Admin Dashboard</span>
                )}
              </button>
            </>
          )}
        </nav>

        <div className="p-4 border-t border-gray-700 relative">
          <div
            className={`flex items-center p-3 rounded-lg hover:bg-gray-700/50 cursor-pointer ${
              sidebarCollapsed ? "justify-center" : ""
            }`}
            onClick={(e) => setAnchorEl(e.currentTarget)}
            aria-controls="profile-menu"
            aria-haspopup="true"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-gray-600 to-gray-700 flex items-center justify-center">
              <Person fontSize="small" sx={{ color: "white" }} />
            </div>
            {!sidebarCollapsed && (
              <span className="ml-3 text-white">My Profile</span>
            )}
          </div>

          <Menu
            id="profile-menu"
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={() => setAnchorEl(null)}
            PaperProps={{
              elevation: 4,
              sx: {
                overflow: "visible",
                filter: "drop-shadow(0px 2px 12px rgba(0,0,0,0.5))",
                mt: 1.5,
                bgcolor: "#1f2937",
                border: "1px solid #374151",
                "& .MuiMenuItem-root": {
                  color: "white",
                  "&:hover": {
                    bgcolor: "#374151",
                  },
                },
                "& .MuiSvgIcon-root": {
                  color: "white",
                },
                "&:before": {
                  content: '""',
                  display: "block",
                  position: "absolute",
                  top: 0,
                  right: sidebarCollapsed ? 20 : 14,
                  width: 10,
                  height: 10,
                  bgcolor: "#1f2937",
                  borderTop: "1px solid #374151",
                  borderLeft: "1px solid #374151",
                  transform: "translateY(-50%) rotate(45deg)",
                  zIndex: 0,
                },
              },
            }}
            transformOrigin={{ horizontal: "right", vertical: "top" }}
            anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
            MenuListProps={{
              sx: {
                py: 0,
              },
            }}
          >
            <MenuItem
              onClick={() => {
                setAnchorEl(null);
              }}
            >
              <ListItemIcon>
                <Person fontSize="small" />
              </ListItemIcon>
              <span className="text-white">Profile</span>
            </MenuItem>
            <MenuItem
              onClick={() => {
                setAnchorEl(null);
              }}
            >
              <ListItemIcon>
                <Settings fontSize="small" />
              </ListItemIcon>
              <span className="text-white">Settings</span>
            </MenuItem>
            <Divider sx={{ bgcolor: "#374151", my: 0.5 }} />
            <MenuItem
              onClick={() => {
                handleLogout();
                setAnchorEl(null);
              }}
            >
              <ListItemIcon>
                <Logout fontSize="small" />
              </ListItemIcon>
              <span className="text-white">Logout</span>
            </MenuItem>
          </Menu>
        </div>
      </motion.div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="bg-gray-800 border-b border-gray-700 p-4 flex justify-between items-center">
          <h2 className="text-xl font-semibold flex items-center">
            <RiDashboardLine className="mr-2 text-cyan-400" />
            {userRole === "user" && (
              <>
                {activeTab === "upload" && "Resume Analysis"}
                {activeTab === "jobs" && "Job Matching"}
                {activeTab === "tracker" && "Application Tracker"}
                {activeTab === "analytics" && "Career Analytics"}
              </>
            )}
            {userRole === "admin" && (
              <>
                {activeTab === "admin" && "Admin Dashboard"}
                {activeTab === "userJobScraping" && "User Job Scraping"}
              </>
            )}
          </h2>

          <div className="flex items-center space-x-4">
            <div className="flex items-center bg-gray-700 px-3 py-1 rounded-full">
              <div className="w-2 h-2 rounded-full bg-green-400 mr-2 animate-pulse"></div>
              <span className="text-sm">AI Active</span>
            </div>
            <button className="p-2 rounded-full bg-gray-700 hover:bg-gray-600">
              <FiPlus className="text-cyan-400" />
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-6 bg-gradient-to-br from-gray-900 to-gray-800">
          {activeTab === "upload" && (
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Upload Panel */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="lg:col-span-1"
              >
                <div className="bg-gray-800 rounded-xl border border-gray-700 p-6 h-full shadow-2xl">
                  <div className="flex items-center mb-6">
                    <div className="p-3 rounded-lg bg-gradient-to-r from-cyan-900/50 to-blue-900/50 text-cyan-400 mr-4">
                      <FiUpload className="text-xl" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold">Upload Resume</h3>
                      <p className="text-sm text-gray-400">
                        Get started with AI analysis
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div
                      className={`border-2 border-dashed rounded-xl p-6 text-center transition-all ${
                        isLoading
                          ? "border-cyan-500/30"
                          : "border-gray-600 hover:border-cyan-400"
                      }`}
                    >
                      <div className="w-16 h-16 rounded-full bg-gradient-to-r from-cyan-900/30 to-blue-900/30 mx-auto mb-4 flex items-center justify-center">
                        <FiUploadCloud className="text-2xl text-cyan-400" />
                      </div>
                      <h3 className="text-lg font-medium mb-2">
                        Drop your resume here
                      </h3>
                      <p className="text-sm text-gray-400 mb-4">
                        PDF, DOCX files (Max 5MB)
                      </p>
                      <label className="inline-block">
                        <input
                          type="file"
                          className="hidden"
                          onChange={(e) => handleFileUpload(e.target.files[0])}
                          accept=".pdf,.doc,.docx"
                        />
                        <span className="px-4 py-2 bg-gradient-to-r from-cyan-600/80 to-blue-600/80 rounded-lg text-sm font-medium hover:shadow-lg transition-all cursor-pointer">
                          Select File
                        </span>
                      </label>
                    </div>

                    {(isLoading || uploadProgress > 0) && (
                      <div className="bg-gray-800/80 backdrop-blur-sm p-4 rounded-xl border border-gray-700">
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-gray-300">Processing...</span>
                          <span className="font-medium text-cyan-400">
                            {uploadProgress}%
                          </span>
                        </div>
                        <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                          <motion.div
                            className="h-full bg-gradient-to-r from-cyan-400 to-blue-500"
                            initial={{ width: 0 }}
                            animate={{ width: `${uploadProgress}%` }}
                            transition={{ duration: 0.4 }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>

              {/* Resume List */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="lg:col-span-1"
              >
                <div className="bg-gray-800 rounded-xl border border-gray-700 p-6 h-full shadow-2xl">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-semibold">Your Resumes</h3>
                    <span className="text-xs font-medium bg-gray-700 text-cyan-400 px-3 py-1 rounded-full">
                      {resumes.length} items
                    </span>
                  </div>

                  {resumes.length > 0 ? (
                    <div className="space-y-3 max-h-[500px] pr-2">
                      {resumes.map((resume) => (
                        <motion.div
                          key={resume.id}
                          whileHover={{ scale: 1.02 }}
                          className={`p-4 rounded-lg border transition-all cursor-pointer ${
                            selectedResume?.id === resume.id
                              ? "border-cyan-400/30 bg-gradient-to-r from-cyan-900/20 to-blue-900/20"
                              : "border-gray-700 hover:border-cyan-400/20 bg-gray-800"
                          }`}
                        >
                          <div className="flex items-start">
                            <div className="p-2 rounded-md bg-gray-700 text-cyan-400 mr-4">
                              <FiFileText />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between items-start">
                                <h4
                                  className="font-medium truncate"
                                  onClick={() => setSelectedResume(resume)}
                                >
                                  {resume.name.split("\n")[0]}
                                </h4>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setResumeToDelete(resume);
                                    setDeletePopupOpen(true);
                                  }}
                                  className="text-gray-400 hover:text-red-400 transition-colors p-1"
                                >
                                  <FiX className="text-sm" />
                                </button>
                              </div>
                              <p
                                className="text-sm text-gray-400 mt-1 truncate"
                                onClick={() => setSelectedResume(resume)}
                              >
                                {resume.email}
                              </p>
                              <div
                                className="mt-3 flex flex-wrap gap-1"
                                onClick={() => setSelectedResume(resume)}
                              >
                                {resume.skills.slice(0, 3).map((skill) => (
                                  <span
                                    key={skill}
                                    className="text-xs px-2 py-1 bg-gray-700 text-gray-300 rounded-full"
                                  >
                                    {skill}
                                  </span>
                                ))}
                                {resume.skills.length > 3 && (
                                  <span className="text-xs px-2 py-1 bg-gray-700 text-gray-500 rounded-full">
                                    +{resume.skills.length - 3}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <div className="mx-auto w-16 h-16 rounded-full bg-gray-700 flex items-center justify-center mb-4">
                        <FiUpload className="text-2xl text-gray-500" />
                      </div>
                      <h4 className="text-gray-400 mb-1">No resumes yet</h4>
                      <p className="text-sm text-gray-500">
                        Upload your first resume
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>

              {/* Resume Details */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="lg:col-span-1"
              >
                <div className="bg-gray-800 rounded-xl border border-gray-700 p-6 h-full shadow-2xl">
                  {selectedResume ? (
                    <>
                      <div className="flex items-start mb-6">
                        <div className="p-3 rounded-lg bg-gradient-to-r from-cyan-900/50 to-blue-900/50 text-cyan-400 mr-4">
                          <FiFileText className="text-xl" />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold">
                            {selectedResume.name.split("\n")[0]}
                          </h3>
                          <div className="mt-2 space-y-1">
                            <div className="flex items-center text-sm text-gray-400">
                              <FiMail className="mr-2 flex-shrink-0" />
                              <span className="truncate">
                                {selectedResume.email}
                              </span>
                            </div>
                            <div className="flex items-center text-sm text-gray-400">
                              <FiPhone className="mr-2 flex-shrink-0" />
                              <span>{selectedResume.phone}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Skills Section */}
                      <div className="mb-6">
                        <div className="flex justify-between items-center mb-4">
                          <h4 className="font-semibold">Skills</h4>
                          <span className="text-xs font-medium bg-gray-700 text-cyan-400 px-2 py-1 rounded-full">
                            {selectedResume.skills.length} skills
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {selectedResume.skills.map((skill) => (
                            <motion.span
                              key={skill}
                              whileHover={{ scale: 1.05 }}
                              className="text-xs px-3 py-1 bg-gray-700 hover:bg-cyan-400/10 hover:text-cyan-400 text-gray-300 rounded-full transition-colors cursor-default"
                            >
                              {skill}
                            </motion.span>
                          ))}
                        </div>
                      </div>

                      {/* AI Insights */}
                      <div className="bg-gradient-to-r from-cyan-900/30 to-blue-900/30 rounded-xl p-5 border border-cyan-500/20">
                        <div className="flex items-center mb-3">
                          <div className="p-2 rounded-full bg-gradient-to-r from-cyan-900/40 to-blue-900/40 text-cyan-400 mr-3">
                            <FiZap className="text-lg" />
                          </div>
                          <h4 className="font-semibold">AI Analysis</h4>
                        </div>
                        <ul className="space-y-3">
                          <li className="flex items-start">
                            <div className="flex-shrink-0 mt-1 mr-3">
                              <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></div>
                            </div>
                            <p className="text-sm text-gray-300">
                              <span className="font-medium">
                                Technical Strength:
                              </span>{" "}
                              Strong in{" "}
                              {selectedResume.skills.slice(0, 2).join(", ")}
                            </p>
                          </li>
                          <li className="flex items-start">
                            <div className="flex-shrink-0 mt-1 mr-3">
                              <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></div>
                            </div>
                            <p className="text-sm text-gray-300">
                              <span className="font-medium">Best Fit:</span>{" "}
                              {selectedResume.skills.includes("React")
                                ? "Frontend"
                                : "Backend"}{" "}
                              roles
                            </p>
                          </li>
                          <li className="flex items-start">
                            <div className="flex-shrink-0 mt-1 mr-3">
                              <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></div>
                            </div>
                            <p className="text-sm text-gray-300">
                              <span className="font-medium">
                                Recommendation:
                              </span>{" "}
                              Highlight {selectedResume.experience} experience
                            </p>
                          </li>
                        </ul>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-12">
                      <div className="mx-auto w-16 h-16 rounded-full bg-gray-700 flex items-center justify-center mb-4">
                        <FiSearch className="text-2xl text-gray-500" />
                      </div>
                      <h4 className="text-gray-400 mb-1">Select a resume</h4>
                      <p className="text-sm text-gray-500">
                        Choose from your library
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>

              {deletePopupOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-gray-800 rounded-xl border border-gray-700 p-6 max-w-md w-full"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-lg font-semibold">Delete Resume</h3>
                      <button
                        onClick={() => setDeletePopupOpen(false)}
                        className="text-gray-400 hover:text-white"
                      >
                        <FiX />
                      </button>
                    </div>
                    <p className="text-gray-300 mb-6">
                      Are you sure you want to delete{" "}
                      <span className="font-medium">
                        {resumeToDelete?.name.split("\n")[0]}
                      </span>
                      ? This action cannot be undone.
                    </p>
                    <div className="flex justify-end space-x-3">
                      <button
                        onClick={() => setDeletePopupOpen(false)}
                        className="px-4 py-2 rounded-lg border border-gray-600 hover:bg-gray-700 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => {
                          handleDeleteResume(resumeToDelete._id);
                          setDeletePopupOpen(false);
                        }}
                        className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}
            </div>
          )}

          {/* Other tabs would be rendered here */}
          {activeTab === "jobs" && (
            <div className="max-w-7xl mx-auto">
              <JobList />
            </div>
          )}

          {activeTab === "tracker" && (
            <div className="max-w-7xl mx-auto">
              <ApplicationTracker />
            </div>
          )}
          {activeTab === "search" && (
            <div className="max-w-7xl mx-auto">
              <JobSearch />
            </div>
          )}
          {userRole === "admin" && activeTab === "admin" && (
            <div className="max-w-7xl mx-auto">
              <AdminDashboard />
            </div>
          )}
          {userRole === "admin" && activeTab === "userJobScraping" && (
            <div className="max-w-7xl mx-auto">
              <UserScrapingStats />
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;