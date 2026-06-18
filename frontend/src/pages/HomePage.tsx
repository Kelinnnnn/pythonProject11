import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Store, User, MessageCircle, ChevronDown, X } from 'lucide-react';

export default function HomePage() {
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);
  const [currentRole, setCurrentRole] = useState('admin');

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 }
    }
  };

  const buttonVariants = {
    hover: { scale: 1.05 },
    tap: { scale: 0.95 }
  };

  const handleRoleChange = (role: string) => {
    setCurrentRole(role);
    setShowDropdown(false);
    if (role === 'customer') {
      navigate('/customer');
    } else {
      navigate('/merchant');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="absolute top-6 right-6 z-50">
        <div className="relative">
          <motion.button
            className="flex items-center gap-3 px-5 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
            onClick={() => setShowDropdown(!showDropdown)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className={`w-9 h-9 rounded-full flex items-center justify-center bg-white/20`}>
              {currentRole === 'admin' ? <Store className="w-5 h-5" /> : <User className="w-5 h-5" />}
            </div>
            <span className="font-semibold">
              {currentRole === 'admin' ? '切换到客户端' : '切换到商家端'}
            </span>
            <ChevronDown className={`w-5 h-5 transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
          </motion.button>
          
          <AnimatePresence>
            {showDropdown && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute right-0 mt-2 w-40 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden"
              >
                <button
                  className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors ${
                    currentRole === 'admin' ? 'bg-blue-50' : ''
                  }`}
                  onClick={() => handleRoleChange('admin')}
                >
                  <Store className="w-5 h-5 text-blue-500" />
                  <span className="text-gray-700">商家端</span>
                </button>
                <button
                  className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors ${
                    currentRole === 'customer' ? 'bg-green-50' : ''
                  }`}
                  onClick={() => handleRoleChange('customer')}
                >
                  <User className="w-5 h-5 text-green-500" />
                  <span className="text-gray-700">客户端</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <motion.div
        className="w-full max-w-lg"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div
          className="text-center mb-12"
          variants={itemVariants}
        >
          <motion.div
            className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-xl"
            whileHover={{ rotate: 5 }}
            whileTap={{ scale: 0.95 }}
          >
            <MessageCircle className="w-12 h-12 text-white" />
          </motion.div>
          <h1 className="text-3xl font-bold text-gray-800 mb-3">
            智能客服系统
          </h1>
          <p className="text-gray-500">
            请选择您的身份，开始使用智能客服服务
          </p>
        </motion.div>

        <motion.div
          className="space-y-4"
          variants={itemVariants}
        >
          <motion.button
            className="w-full flex items-center gap-4 p-6 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow"
            variants={buttonVariants}
            whileHover="hover"
            whileTap="tap"
            onClick={() => navigate('/customer')}
          >
            <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
              <User className="w-7 h-7" />
            </div>
            <div className="text-left">
              <h2 className="text-xl font-bold">我是客户</h2>
              <p className="text-white/80 text-sm">与AI客服在线对话</p>
            </div>
          </motion.button>

          <motion.button
            className="w-full flex items-center gap-4 p-6 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow"
            variants={buttonVariants}
            whileHover="hover"
            whileTap="tap"
            onClick={() => navigate('/merchant')}
          >
            <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
              <Store className="w-7 h-7" />
            </div>
            <div className="text-left">
              <h2 className="text-xl font-bold">我是商家</h2>
              <p className="text-white/80 text-sm">管理客户会话与数据</p>
            </div>
          </motion.button>
        </motion.div>

              </motion.div>
    </div>
  );
}