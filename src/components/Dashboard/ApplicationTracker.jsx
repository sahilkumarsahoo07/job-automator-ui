import { motion } from 'framer-motion';
import { FiCheckCircle, FiXCircle, FiClock, FiTrendingUp } from 'react-icons/fi';

const statusData = [
  { status: 'applied', count: 24, icon: <FiCheckCircle />, color: 'blue' },
  { status: 'interview', count: 5, icon: <FiTrendingUp />, color: 'green' },
  { status: 'rejected', count: 3, icon: <FiXCircle />, color: 'red' },
  { status: 'pending', count: 16, icon: <FiClock />, color: 'yellow' },
];

const recentApplications = [
  {
    id: 1,
    title: 'Senior React Developer',
    company: 'Tech Corp',
    status: 'interview',
    date: '2023-05-15',
  },
  {
    id: 2,
    title: 'Full Stack Engineer',
    company: 'Digital Solutions',
    status: 'applied',
    date: '2023-05-14',
  },
  {
    id: 3,
    title: 'Backend Developer',
    company: 'Cloud Systems',
    status: 'rejected',
    date: '2023-05-10',
  },
];

const ApplicationTracker = () => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statusData.map((item) => (
          <motion.div
            key={item.status}
            whileHover={{ y: -5 }}
            className={`p-4 rounded-lg bg-${item.color}-500/10 border border-${item.color}-500/30`}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-gray-400 capitalize">
                  {item.status}
                </h3>
                <p className="text-2xl font-bold mt-1">{item.count}</p>
              </div>
              <div
                className={`text-3xl text-${item.color}-400 bg-${item.color}-500/20 p-3 rounded-full`}
              >
                {item.icon}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div>
        <h3 className="text-lg font-medium mb-4">Recent Applications</h3>
        <div className="space-y-3">
          {recentApplications.map((app) => (
            <motion.div
              key={app.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="p-4 rounded-lg border border-gray-700 hover:border-gray-600 transition"
            >
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="font-medium">{app.title}</h4>
                  <p className="text-sm text-gray-400">{app.company}</p>
                </div>
                <div className="flex items-center space-x-4">
                  <span
                    className={`text-xs px-3 py-1 rounded-full capitalize ${
                      app.status === 'interview'
                        ? 'bg-green-500/20 text-green-400'
                        : app.status === 'applied'
                        ? 'bg-blue-500/20 text-blue-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}
                  >
                    {app.status}
                  </span>
                  <span className="text-sm text-gray-500">{app.date}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ApplicationTracker;