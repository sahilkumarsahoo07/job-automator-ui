import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiExternalLink, FiCheck, FiStar, FiLoader, FiMail, FiSearch, FiAlertCircle, FiFileText } from 'react-icons/fi';
import Cookies from 'js-cookie';

const JobList = () => {
  const [allJobs, setAllJobs] = useState([]);
  const [matchedJobs, setMatchedJobs] = useState([]);
  const [loading, setLoading] = useState({
    all: false,
    matched: false,
    resumes: false
  });
  const [filters, setFilters] = useState({
    matchThreshold: 70,
    remoteOnly: false,
  });
  const [email, setEmail] = useState('');
  const [useEmailMatch, setUseEmailMatch] = useState(false);
  const [useResumeMatch, setUseResumeMatch] = useState(false);
  const [selectedResume, setSelectedResume] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [appliedJobs, setAppliedJobs] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [apiError, setApiError] = useState(null);
  const accessToken = Cookies.get('access_token');

  // Fetch all jobs and resumes on initial component mount
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(prev => ({ ...prev, all: true, resumes: true }));
        
        // Fetch jobs
        const jobsResponse = await fetch('http://127.0.0.1:8001/jobs', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
        });

        if (!jobsResponse.ok) {
          throw new Error('Failed to fetch job listings.');
        }
        const jobsData = await jobsResponse.json();
        setAllJobs(Array.isArray(jobsData) ? jobsData : []);
        
        // Fetch resumes
        const resumesResponse = await fetch('http://127.0.0.1:8001/resumes', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
        });

        if (!resumesResponse.ok) {
          throw new Error('Failed to fetch resumes.');
        }
        const resumesData = await resumesResponse.json();
        setResumes(Array.isArray(resumesData) ? resumesData : []);
        
      } catch (error) {
        console.error('Error fetching initial data:', error);
        setApiError('Could not load initial data. Please refresh the page.');
      } finally {
        setLoading(prev => ({ ...prev, all: false, resumes: false }));
      }
    };

    fetchInitialData();
  }, []);

  // Fetch matched jobs when email is submitted
  const fetchMatchedJobsByEmail = async () => {
    if (!email) return;

    setApiError(null);
    setLoading(prev => ({ ...prev, matched: true }));
    setUseEmailMatch(true);
    setUseResumeMatch(false);
    setSelectedResume(null);
    
    try {
      const encodedEmail = encodeURIComponent(email);
      const response = await fetch(
        `http://127.0.0.1:8001/jobs/match?email=${encodedEmail}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
        });

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Email not found. Please check the email and try again.');
        }
        throw new Error('An unknown error occurred while matching jobs.');
      }

      const data = await response.json();
      setMatchedJobs(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching matched jobs:', error);
      setApiError(error.message);
      setUseEmailMatch(false);
      setMatchedJobs([]);
    } finally {
      setLoading(prev => ({ ...prev, matched: false }));
    }
  };

  // Fetch matched jobs when resume is selected
  const fetchMatchedJobsByResume = async (resumeId) => {
    if (!resumeId) return;

    setApiError(null);
    setLoading(prev => ({ ...prev, matched: true }));
    setUseResumeMatch(true);
    setUseEmailMatch(false);
    setEmail('');
    
    try {
      const response = await fetch(
        `http://127.0.0.1:8001/jobs/match?resume_id=${resumeId}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
        });

      if (!response.ok) {
        throw new Error('Failed to fetch matched jobs for this resume.');
      }

      const data = await response.json();
      setMatchedJobs(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching matched jobs by resume:', error);
      setApiError(error.message);
      setUseResumeMatch(false);
      setMatchedJobs([]);
    } finally {
      setLoading(prev => ({ ...prev, matched: false }));
    }
  };

  const toggleSave = (jobLink) => {
    setSavedJobs(prev => 
      prev.includes(jobLink)
        ? prev.filter(link => link !== jobLink)
        : [...prev, jobLink]
    );
  };

  const applyToJob = (jobLink) => {
    setAppliedJobs(prev => [...prev, jobLink]);
  };

  const resetToAllJobs = () => {
    setUseEmailMatch(false);
    setUseResumeMatch(false);
    setEmail('');
    setSelectedResume(null);
    setMatchedJobs([]);
    setApiError(null);
  };

  const currentJobs = useEmailMatch || useResumeMatch ? matchedJobs : allJobs;
  const filteredJobs = Array.isArray(currentJobs) ? currentJobs.filter(job => {
    // Apply remote filter if enabled
    if (filters.remoteOnly && !job.location.toLowerCase().includes('remote')) {
      return false;
    }
    
    // For matched jobs, apply threshold filter if score exists
    if ((useEmailMatch || useResumeMatch) && typeof job.score === 'number') {
      const jobScorePercentage = job.score * 100;
      // Only filter out if the score is below threshold AND not 0
      // (we'll treat 0 scores as "no score available" and show them)
      if (jobScorePercentage > 0 && jobScorePercentage < filters.matchThreshold) {
        return false;
      }
    }
    
    return true;
  }) : [];

  return (
    <div className="space-y-6">
      {/* Resume Selection & Filter Section */}
      <div className="bg-gray-800 rounded-xl border border-gray-700 p-6">
        <div className="flex flex-col md:flex-row md:items-end gap-4">
          <div className="flex-1">
            {useResumeMatch ? (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Using resume:
                </label>
                <div className="flex items-center h-[42px]">
                  <FiFileText className="text-blue-400 mr-2" />
                  <span className="text-blue-400">{selectedResume?.name || 'Untitled Resume'}</span>
                  {!loading.matched && (
                    <button 
                      onClick={resetToAllJobs}
                      className="ml-4 text-sm text-gray-400 hover:text-gray-200"
                    >
                      Change
                    </button>
                  )}
                </div>
              </div>
            ) : useEmailMatch ? (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Using email matches for:
                </label>
                <div className="flex items-center h-[42px]">
                  <FiMail className="text-blue-400 mr-2" />
                  <span className="text-blue-400">{email}</span>
                  {!loading.matched && (
                    <button 
                      onClick={resetToAllJobs}
                      className="ml-4 text-sm text-gray-400 hover:text-gray-200"
                    >
                      Change
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Find perfect matches with your resume
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={selectedResume?._id || ''}
                      onChange={(e) => {
                        const resumeId = e.target.value;
                        const resume = resumes.find(r => r._id === resumeId);
                        setSelectedResume(resume);
                        if (resumeId) {
                          fetchMatchedJobsByResume(resumeId);
                        }
                      }}
                      disabled={loading.resumes}
                      className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select a resume...</option>
                      {resumes.map(resume => (
                        <option key={resume._id} value={resume._id}>
                          {resume.name.split('\n')[0]} - {resume.email}
                        </option>
                      ))}
                    </select>
                    <span className="flex items-center px-2 text-gray-400">or</span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (apiError) setApiError(null);
                      }}
                      placeholder="Enter your resume email"
                      className={`flex-1 bg-gray-700 border rounded-lg px-4 py-2 text-gray-200 focus:outline-none focus:ring-2 focus:border-transparent ${
                        apiError ? 'border-red-500 ring-red-500/50' : 'border-gray-600 focus:ring-blue-500'
                      }`}
                    />
                    <button
                      onClick={fetchMatchedJobsByEmail}
                      disabled={!email || loading.matched}
                      className="px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg text-white disabled:opacity-50 flex items-center"
                    >
                      {loading.matched ? <FiLoader className="animate-spin mr-2" /> : <FiSearch className="mr-2" />}
                      Match Jobs
                    </button>
                  </div>
                </div>
                
                {selectedResume && (
                  <div className="text-sm text-gray-400">
                    <p className="font-medium">Selected Resume Skills:</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {selectedResume.skills?.map(skill => (
                        <span key={skill} className="text-xs px-2 py-1 bg-blue-500/10 text-blue-400 rounded-full">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
          
          {(useEmailMatch || useResumeMatch) && !loading.matched && (
            <div className="flex flex-col sm:flex-row gap-3">
              <div>
                <label className="block text-sm mb-1 text-gray-300">Minimum Match %</label>
                <div className="flex items-center gap-2">
                  <input
                    type="range" 
                    min="0" 
                    max="100" 
                    value={filters.matchThreshold}
                    onChange={(e) => setFilters({ ...filters, matchThreshold: parseInt(e.target.value, 10) })}
                    className="w-32"
                  />
                  <span className="text-blue-400 w-10">{filters.matchThreshold}%</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Showing jobs with {filters.matchThreshold}%+ match or no score
                </p>
              </div>
              <div className="flex items-center pt-5">
                <input
                  type="checkbox" 
                  id="remoteOnly" 
                  checked={filters.remoteOnly}
                  onChange={(e) => setFilters({ ...filters, remoteOnly: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-600 bg-gray-700 text-blue-500 focus:ring-blue-400"
                />
                <label htmlFor="remoteOnly" className="ml-2 text-sm text-gray-300 whitespace-nowrap">
                  Remote Only
                </label>
              </div>
            </div>
          )}
        </div>
        
        <AnimatePresence>
          {apiError && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-3 flex items-center text-sm text-red-400 bg-red-500/10 p-3 rounded-lg border border-red-500/30"
            >
              <FiAlertCircle className="mr-2 flex-shrink-0" />
              <span>{apiError}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Loading States */}
      {(loading.all && !useEmailMatch && !useResumeMatch) && (
        <div className="flex justify-center items-center h-64">
          <FiLoader className="animate-spin text-2xl text-blue-400 mr-3" />
          <span>Loading jobs...</span>
        </div>
      )}

      {/* {loading.resumes && (
        <div className="flex justify-center items-center h-64">
          <FiLoader className="animate-spin text-2xl text-blue-400 mr-3" />
          <span>Loading resumes...</span>
        </div>
      )} */}

      {loading.matched && (
        <div className="flex flex-col justify-center items-center text-center py-20">
          <FiLoader className="animate-spin text-4xl text-blue-400" />
          <p className="mt-4 text-lg text-gray-300">Finding your perfect matches...</p>
        </div>
      )}

      {/* Job List Display */}
      <div className="space-y-4">
        <AnimatePresence>
          {!loading.matched && filteredJobs.length > 0 ? (
            filteredJobs.map((job) => {
              const matchPercentage = (useEmailMatch || useResumeMatch) && typeof job.score === 'number' 
                ? Math.round(job.score * 100) 
                : null;
              const isApplied = appliedJobs.includes(job.link);
              const isSaved = savedJobs.includes(job.link);

              return (
                <motion.div
                  key={job.link}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  className={`p-4 rounded-lg border ${
                    isApplied
                      ? 'border-green-500/30 bg-green-500/10'
                      : 'border-gray-700 bg-gray-800/50 hover:bg-gray-700/30 transition-colors'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-medium truncate">{job.title}</h3>
                      <p className="text-gray-400 truncate">
                        {job.company} • {job.location}
                      </p>
                    </div>
                    <div className="flex items-center space-x-3 ml-4">
                      {matchPercentage !== null && (
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            matchPercentage >= 85
                              ? 'bg-green-500/20 text-green-400'
                              : matchPercentage >= 60
                              ? 'bg-yellow-500/20 text-yellow-400'
                              : 'bg-red-500/20 text-red-400'
                          }`}
                        >
                          {matchPercentage}% Match
                        </span>
                      )}
                      <button
                        onClick={() => toggleSave(job.link)}
                        className={`p-2 rounded-full ${
                          isSaved ? 'text-yellow-400' : 'text-gray-400'
                        } hover:bg-gray-700`}
                        aria-label={isSaved ? 'Unsave job' : 'Save job'}
                      >
                        <FiStar className={isSaved ? 'fill-current' : ''} />
                      </button>
                    </div>
                  </div>

                  {(useEmailMatch || useResumeMatch) && job.matched_skills?.length > 0 && (
                    <div className="mt-3">
                      <span className="text-xs text-gray-400">Matched Skills:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {job.matched_skills.map(skill => (
                          <span 
                            key={skill} 
                            className="text-xs px-2 py-1 bg-blue-500/10 text-blue-400 rounded-full"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center text-sm text-gray-400">
                      <span className="inline-block w-2 h-2 rounded-full bg-gray-500 mr-2"></span>
                      {job.source}
                    </div>

                    <div className="flex space-x-2">
                      <a
                        href={job.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 flex items-center text-sm border border-gray-600 rounded-lg hover:bg-gray-700 transition"
                      >
                        <FiExternalLink className="mr-1" /> View
                      </a>
                      {(useEmailMatch || useResumeMatch) && (
                        isApplied ? (
                          <span className="px-3 py-1.5 flex items-center text-sm bg-green-500/20 text-green-400 rounded-lg cursor-not-allowed">
                            <FiCheck className="mr-1" /> Applied
                          </span>
                        ) : (
                          <button
                            onClick={() => applyToJob(job.link)}
                            className="px-3 py-1.5 flex items-center text-sm bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition"
                          >
                            Auto-Apply
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })
          ) : (
            !loading.all && !loading.matched && !loading.resumes && !apiError && (
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="text-center py-12 text-gray-400"
              >
                {(useEmailMatch || useResumeMatch) ? (
                  <>
                    <p>No jobs found that meet your filter criteria.</p>
                    <button onClick={resetToAllJobs} className="mt-2 text-blue-400 hover:underline">
                      Show all jobs instead
                    </button>
                  </>
                ) : (
                  <>
                    <p>No jobs were found.</p>
                    {resumes.length > 0 && (
                      <p className="mt-2">Select a resume or enter your email to find matching jobs.</p>
                    )}
                  </>
                )}
              </motion.div>
            )
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default JobList;