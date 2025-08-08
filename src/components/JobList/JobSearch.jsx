import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiSearch } from 'react-icons/fi';
import Cookies from 'js-cookie';

const JobSearch = ({ setActiveTab }) => {
  const [searchParams, setSearchParams] = useState({
    keywords: '',
    location: '',
    jobType: '',
    portals: 'all',
    linkedin_max_days: 7,
    pages: 1
  });
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
    const accessToken = Cookies.get('access_token');

  const jobTypes = [
    'Python', 'Java', 'React', 'JavaScript', 'Node.js',
    'Data Science', 'Machine Learning', 'DevOps', 'Backend',
    'Frontend', 'Full Stack', 'Cloud', 'AWS', 'Azure'
  ];

  const portals = [
    { id: 'all', name: 'All Portals' },
    { id: 'linkedin', name: 'LinkedIn' },
    { id: 'indeed', name: 'Indeed' },
    { id: 'naukri', name: 'Naukri' },
    { id: 'monster', name: 'Monster' },
    { id: 'glassdoor', name: 'Glassdoor' }
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSearchParams(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleJobTypeSelect = (type) => {
    setSearchParams(prev => ({
      ...prev,
      keywords: prev.keywords ? `${prev.keywords}, ${type}` : type
    }));
  };

  const handleSearch = async () => {
    if (!searchParams.keywords) return;
    
    setIsSearching(true);
    try {
      // Construct query parameters
      const params = new URLSearchParams();
      params.append('keywords', searchParams.keywords);
      if (searchParams.location) params.append('location', searchParams.location);
      params.append('pages', searchParams.pages);
      params.append('portals', searchParams.portals);
      if (searchParams.portals === 'linkedin' || searchParams.portals === 'all') {
        params.append('linkedin_max_days', searchParams.linkedin_max_days);
      }

      const response = await fetch(
        `http://127.0.0.1:8001/jobs/scrape?${params.toString()}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      const data = await response.json();
      setSearchResults(data);
      setActiveTab('jobs'); // Switch to jobs tab to view results
    } catch (error) {
      console.error('Error searching jobs:', error);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-7xl mx-auto"
    >
      <div className="bg-gray-800 rounded-xl border border-gray-700 p-6 shadow-2xl">
        <div className="flex items-center mb-6">
          <div className="p-3 rounded-lg bg-gradient-to-r from-cyan-900/50 to-blue-900/50 text-cyan-400 mr-4">
            <FiSearch className="text-xl" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Job Search</h3>
            <p className="text-sm text-gray-400">Find your dream job with AI-powered search</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Keywords */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Job Keywords</label>
            <input
              type="text"
              name="keywords"
              value={searchParams.keywords}
              onChange={handleInputChange}
              placeholder="e.g. Python Developer, Data Scientist"
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            />
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Location</label>
            <input
              type="text"
              name="location"
              value={searchParams.location}
              onChange={handleInputChange}
              placeholder="e.g. Bengaluru, Remote"
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Job Type Quick Select */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-300 mb-2">Quick Select Job Types</label>
          <div className="flex flex-wrap gap-2">
            {jobTypes.map(type => (
              <motion.button
                key={type}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleJobTypeSelect(type)}
                className="px-3 py-1 bg-gray-700 hover:bg-cyan-600/20 text-gray-300 text-sm rounded-full border border-gray-600 hover:border-cyan-400/50 transition-colors"
              >
                {type}
              </motion.button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          {/* Job Portals */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Job Portals</label>
            <select
              name="portals"
              value={searchParams.portals}
              onChange={handleInputChange}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            >
              {portals.map(portal => (
                <option key={portal.id} value={portal.id}>{portal.name}</option>
              ))}
            </select>
          </div>

          {/* Pages */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Pages to Scrape</label>
            <select
              name="pages"
              value={searchParams.pages}
              onChange={handleInputChange}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            >
              {[1, 2, 3, 4, 5].map(num => (
                <option key={num} value={num}>{num} page{num !== 1 ? 's' : ''}</option>
              ))}
            </select>
          </div>

          {/* LinkedIn Max Days (conditionally rendered) */}
          {(searchParams.portals === 'linkedin' || searchParams.portals === 'all') && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">LinkedIn Max Days</label>
              <select
                name="linkedin_max_days"
                value={searchParams.linkedin_max_days}
                onChange={handleInputChange}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              >
                {[1, 3, 7, 14, 30].map(days => (
                  <option key={days} value={days}>Last {days} day{days !== 1 ? 's' : ''}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <motion.button
            onClick={handleSearch}
            disabled={isSearching || !searchParams.keywords}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`px-6 py-3 rounded-lg font-medium ${
              isSearching || !searchParams.keywords
                ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:shadow-lg'
            }`}
          >
            {isSearching ? (
              <span className="flex items-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Searching...
              </span>
            ) : (
              <span className="flex items-center">
                <FiSearch className="mr-2" />
                Search Jobs
              </span>
            )}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};
export default JobSearch;