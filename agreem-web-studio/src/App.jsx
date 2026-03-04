import React, { useState, useEffect, createContext, useContext, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useInView } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';
import { 
  FaGithub, FaLinkedin, FaTwitter, FaWhatsapp, 
  FaUser, FaEnvelope, FaLock, FaGoogle, 
  FaTimes, FaBars, FaCode, 
  FaShoppingCart, FaBriefcase, FaChartBar, 
  FaCheck, FaSpinner,
  FaEye, FaTrash,
  FaMoon, FaSun, FaPhone, FaMapMarkerAlt,
  FaArrowRight, FaArrowLeft, FaCalendar, FaDollarSign, FaClock
} from 'react-icons/fa';
import { HiCode, HiDesktopComputer, HiShoppingCart, HiTemplate, HiChartBar, HiCog } from 'react-icons/hi';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { TypeAnimation } from 'react-type-animation';
// Add this import at the top with your other imports (around line where you import Firebase)
import emailjs from '@emailjs/browser';
// Firebase imports
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  addDoc,
  query,
  where,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  orderBy,
  onSnapshot,
  setDoc,
  serverTimestamp
} from 'firebase/firestore';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyDb9okGhek2npQHfwgwNEhbP0FHBMoodyQ",
  authDomain: "agreem-web-studio.firebaseapp.com",
  projectId: "agreem-web-studio",
  storageBucket: "agreem-web-studio.firebasestorage.app",
  messagingSenderId: "906802780452",
  appId: "1:906802780452:web:ae3e4f0bd06a8dbcfb3bb1",
  measurementId: "G-L5VWWB536J"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

// Create Context
const AppContext = createContext();

// Custom Hooks
const useApp = () => useContext(AppContext);

// Animation Variants
const fadeInUp = {
  hidden: { opacity: 0, y: 60 },
  visible: { opacity: 1, y: 0 }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const scaleIn = {
  hidden: { scale: 0.8, opacity: 0 },
  visible: { scale: 1, opacity: 1 }
};

// Protected Route Component
const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { user, userRole, loading } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        toast.error('Please login first');
        navigate('/login');
      } else if (requireAdmin && userRole !== 'admin') {
        toast.error('Admin access required');
        navigate('/');
      }
    }
  }, [user, userRole, loading, navigate]);

  if (loading) return <Loader />;
  return user ? children : null;
};

// Loader Component
const Loader = () => {
  const { theme } = useApp();
  return (
    <div className={`fixed inset-0 ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'} flex items-center justify-center z-50`}>
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          rotate: [0, 360],
          borderRadius: ["20%", "50%", "20%"]
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600"
      />
    </div>
  );
};

// Navbar Component
const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, userRole, logout, theme, toggleTheme } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const navItems = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Services', path: '/services' },
    { name: 'Portfolio', path: '/portfolio' },
    { name: 'Contact', path: '/contact' },
    ...(userRole === 'admin' ? [{ name: 'Admin', path: '/admin' }] : []),
    ...(user ? [{ name: 'Dashboard', path: '/dashboard' }] : [])
  ];

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className={`fixed w-full z-50 transition-all duration-300 ${
        scrolled 
          ? theme === 'dark'
            ? 'bg-gray-900/80 backdrop-blur-lg border-b border-gray-800 py-2'
            : 'bg-white/80 backdrop-blur-lg border-b border-gray-200 py-2'
          : 'bg-transparent py-4'
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center">
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="text-2xl font-bold cursor-pointer"
            onClick={() => navigate('/')}
          >
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Agreem Web Studio
            </span>
          </motion.div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <motion.div
                key={item.name}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link
                  to={item.path}
                  className={`${
                    theme === 'dark' 
                      ? 'text-gray-300 hover:text-white' 
                      : 'text-gray-600 hover:text-gray-900'
                  } transition-colors font-medium`}
                >
                  {item.name}
                </Link>
              </motion.div>
            ))}
            
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={toggleTheme}
              className={`p-2 rounded-full ${
                theme === 'dark' 
                  ? 'bg-gray-800 text-yellow-400 hover:bg-gray-700' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              } transition-colors`}
            >
              {theme === 'dark' ? <FaSun /> : <FaMoon />}
            </motion.button>

            {user ? (
              <div className="flex items-center space-x-4">
                <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  {user.email}
                </span>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleLogout}
                  className="px-4 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 font-medium transition-colors"
                >
                  Logout
                </motion.button>
              </div>
            ) : (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/login')}
                className="px-6 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium hover:shadow-lg transition-shadow"
              >
                Login
              </motion.button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className={`md:hidden text-2xl ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className={`md:hidden mt-4 rounded-lg overflow-hidden ${
                theme === 'dark' ? 'bg-gray-800' : 'bg-white'
              } shadow-xl`}
            >
              <div className="p-4 space-y-4">
                {navItems.map((item) => (
                  <Link
                    key={item.name}
                    to={item.path}
                    className={`block py-2 ${
                      theme === 'dark' 
                        ? 'text-gray-300 hover:text-white' 
                        : 'text-gray-600 hover:text-gray-900'
                    } transition-colors`}
                    onClick={() => setIsOpen(false)}
                  >
                    {item.name}
                  </Link>
                ))}
                <button
                  onClick={toggleTheme}
                  className={`w-full py-2 text-left ${
                    theme === 'dark' 
                      ? 'text-gray-300 hover:text-white' 
                      : 'text-gray-600 hover:text-gray-900'
                  } transition-colors`}
                >
                  {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                </button>
                {!user && (
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      navigate('/login');
                    }}
                    className="w-full px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium"
                  >
                    Login
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.nav>
  );
};

// Hero Section
const Hero = () => {
  const containerRef = useRef(null);
  const { theme } = useApp();
  const navigate = useNavigate();
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  return (
    <motion.section
      ref={containerRef}
      style={{ y }}
      className={`relative min-h-screen flex items-center justify-center overflow-hidden ${
        theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'
      }`}
    >
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
            borderRadius: ["30% 70% 70% 30% / 30% 30% 70% 70%", "70% 30% 30% 70% / 70% 70% 30% 30%", "30% 70% 70% 30% / 30% 30% 70% 70%"]
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-blue-500/20 to-purple-600/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            rotate: [90, 0, 90],
            borderRadius: ["70% 30% 30% 70% / 70% 70% 30% 30%", "30% 70% 70% 30% / 30% 30% 70% 70%", "70% 30% 30% 70% / 70% 70% 30% 30%"]
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-r from-purple-600/20 to-pink-600/20 rounded-full blur-3xl"
        />
      </div>

      {/* Content */}
      <motion.div
        style={{ opacity }}
        className="relative z-10 text-center px-4"
      >
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-5xl md:text-7xl font-bold mb-6"
        >
          <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            I Build Modern Websites
          </span>
          <br />
          <span className={theme === 'dark' ? 'text-white' : 'text-gray-900'}>
            That Grow Your Business
          </span>
        </motion.h1>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className={`text-xl md:text-2xl mb-8 ${
            theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
          }`}
        >
          <TypeAnimation
            sequence={[
              'Web Developer',
              2000,
              'UI Designer',
              2000,
              'Full Stack Developer',
              2000,
              'Freelancer',
              2000
            ]}
            wrapper="span"
            speed={50}
            repeat={Infinity}
            className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/booking')}
            className="px-8 py-4 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold text-lg shadow-lg hover:shadow-xl transition-shadow"
          >
            Hire Me
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/portfolio')}
            className={`px-8 py-4 rounded-full font-semibold text-lg border-2 transition-all ${
              theme === 'dark'
                ? 'border-gray-700 text-white hover:bg-white/10'
                : 'border-gray-300 text-gray-900 hover:bg-gray-100'
            }`}
          >
            View Projects
          </motion.button>
        </motion.div>
      </motion.div>

      {/* Scroll Indicator */}
      <motion.div
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
      >
        <div className={`w-6 h-10 border-2 rounded-full flex justify-center ${
          theme === 'dark' ? 'border-gray-700' : 'border-gray-300'
        }`}>
          <motion.div
            animate={{ y: [0, 20, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className={`w-1 h-2 rounded-full mt-2 ${
              theme === 'dark' ? 'bg-white' : 'bg-gray-900'
            }`}
          />
        </div>
      </motion.div>
    </motion.section>
  );
};

// About Section
const About = () => {
  const ref = useRef(null);
  const { theme } = useApp();
  const isInView = useInView(ref, { once: true, amount: 0.3 });

  const skills = [
    { name: 'React.js', level: 90 },
    { name: 'Node.js', level: 85 },
    { name: 'Python', level: 80 },
    { name: 'UI/UX Design', level: 75 },
    { name: 'Firebase', level: 85 },
    { name: 'MongoDB', level: 80 }
  ];

  const techStack = [
    { name: 'React', icon: '⚛️', color: 'text-blue-500' },
    { name: 'Node.js', icon: '🟢', color: 'text-green-500' },
    { name: 'Python', icon: '🐍', color: 'text-yellow-500' },
    { name: 'Firebase', icon: '🔥', color: 'text-orange-500' },
    { name: 'MongoDB', icon: '🍃', color: 'text-green-600' },
    { name: 'Tailwind', icon: '🎨', color: 'text-cyan-500' }
  ];

  return (
    <section ref={ref} className={`py-20 px-4 ${
      theme === 'dark' ? 'bg-gray-900' : 'bg-white'
    }`}>
      <div className="container mx-auto">
        <motion.div
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          variants={fadeInUp}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            About <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Me</span>
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-blue-600 to-purple-600 mx-auto" />
        </motion.div>

        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            variants={fadeInUp}
            transition={{ delay: 0.2 }}
            className="relative"
          >
            <div className={`relative z-10 rounded-2xl overflow-hidden p-8 ${
              theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'
            }`}>
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400"
                alt="Agreem"
                className="w-full h-auto rounded-lg"
              />
            </div>
            <motion.div
              animate={{
                scale: [1, 1.1, 1],
                rotate: [0, 5, -5, 0]
              }}
              transition={{
                duration: 10,
                repeat: Infinity,
                ease: "linear"
              }}
              className="absolute -top-4 -right-4 w-32 h-32 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full blur-2xl -z-10"
            />
          </motion.div>

          <motion.div
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            variants={fadeInUp}
            transition={{ delay: 0.4 }}
          >
            <h3 className={`text-3xl font-bold mb-4 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Freelance Web Developer from India 🇮🇳
            </h3>
            <p className={`mb-6 ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
            }`}>
              I'm a passionate web developer with 5+ years of experience creating stunning,
              functional websites that help businesses grow. I specialize in modern
              JavaScript frameworks and love turning complex problems into simple,
              beautiful solutions.
            </p>

            {/* Skills */}
            <div className="space-y-4 mb-8">
              {skills.map((skill, index) => (
                <motion.div
                  key={skill.name}
                  initial="hidden"
                  animate={isInView ? "visible" : "hidden"}
                  variants={fadeInUp}
                  transition={{ delay: 0.6 + index * 0.1 }}
                >
                  <div className="flex justify-between mb-1">
                    <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                      {skill.name}
                    </span>
                    <span className="text-blue-600 font-medium">{skill.level}%</span>
                  </div>
                  <div className={`h-2 rounded-full overflow-hidden ${
                    theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'
                  }`}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={isInView ? { width: `${skill.level}%` } : {}}
                      transition={{ duration: 1, delay: 0.8 + index * 0.1 }}
                      className="h-full bg-gradient-to-r from-blue-600 to-purple-600 rounded-full"
                    />
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Tech Stack */}
            <div className="grid grid-cols-3 gap-4">
              {techStack.map((tech) => (
                <motion.div
                  key={tech.name}
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  className={`rounded-lg p-4 text-center transition-all ${
                    theme === 'dark' 
                      ? 'bg-gray-800 hover:bg-gray-700' 
                      : 'bg-gray-100 hover:bg-gray-200'
                  }`}
                >
                  <span className={`text-2xl mb-2 block ${tech.color}`}>{tech.icon}</span>
                  <span className={`text-sm ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                  }`}>{tech.name}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

// Services Section
const Services = () => {
  const ref = useRef(null);
  const { theme } = useApp();
  const isInView = useInView(ref, { once: true, amount: 0.3 });

  const services = [
    {
      icon: <HiCode className="text-4xl" />,
      title: 'Web Development',
      description: 'Custom web applications built with modern technologies',
      features: ['React/Next.js', 'Node.js', 'Python', 'PHP'],
      color: 'from-blue-500 to-cyan-500'
    },
    {
      icon: <HiShoppingCart className="text-4xl" />,
      title: 'E-commerce Development',
      description: 'Full-featured online stores with payment integration',
      features: ['WooCommerce', 'Shopify', 'Custom Solutions', 'Payment Gateway'],
      color: 'from-purple-500 to-pink-500'
    },
    {
      icon: <HiTemplate className="text-4xl" />,
      title: 'Portfolio Websites',
      description: 'Stunning portfolios to showcase your work',
      features: ['Creative Design', 'Animations', 'CMS Integration', 'SEO'],
      color: 'from-green-500 to-emerald-500'
    },
    {
      icon: <HiDesktopComputer className="text-4xl" />,
      title: 'Business Websites',
      description: 'Professional websites for your business',
      features: ['Corporate Design', 'Contact Forms', 'Google Maps', 'Analytics'],
      color: 'from-orange-500 to-red-500'
    },
    {
      icon: <HiChartBar className="text-4xl" />,
      title: 'Admin Dashboard Systems',
      description: 'Powerful admin panels with analytics',
      features: ['Real-time Data', 'Charts', 'User Management', 'Reports'],
      color: 'from-indigo-500 to-purple-500'
    },
    {
      icon: <HiCog className="text-4xl" />,
      title: 'Custom Web Applications',
      description: 'Tailored solutions for unique requirements',
      features: ['Custom Features', 'API Integration', 'Database Design', 'Cloud Hosting'],
      color: 'from-yellow-500 to-orange-500'
    }
  ];

  return (
    <section ref={ref} className={`py-20 px-4 ${
      theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'
    }`}>
      <div className="container mx-auto">
        <motion.div
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          variants={fadeInUp}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            My <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Services</span>
          </h2>
          <p className={`max-w-2xl mx-auto ${
            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
          }`}>
            I offer a wide range of web development services to help your business grow online
          </p>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {services.map((service, index) => (
            <motion.div
              key={service.title}
              variants={fadeInUp}
              whileHover={{ y: -10 }}
              className={`rounded-xl p-6 cursor-pointer group transition-all ${
                theme === 'dark' 
                  ? 'bg-gray-900 hover:bg-gray-800' 
                  : 'bg-white hover:bg-gray-50 shadow-lg'
              }`}
            >
              <motion.div
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
                className={`mb-4 bg-gradient-to-r ${service.color} w-16 h-16 rounded-2xl flex items-center justify-center text-white`}
              >
                {service.icon}
              </motion.div>
              <h3 className={`text-xl font-bold mb-2 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                {service.title}
              </h3>
              <p className={`mb-4 ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
              }`}>{service.description}</p>
              <ul className="space-y-2">
                {service.features.map((feature) => (
                  <li key={feature} className={`text-sm flex items-center ${
                    theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
                  }`}>
                    <FaCheck className="text-green-500 mr-2 text-xs" />
                    {feature}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

// Portfolio Section
const Portfolio = () => {
  const [filter, setFilter] = useState('all');
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const ref = useRef(null);
  const { theme } = useApp();
  const isInView = useInView(ref, { once: true });

  const categories = ['all', 'web', 'ecommerce', 'dashboard', 'portfolio'];

  useEffect(() => {
    // Simulate fetching projects
    setTimeout(() => {
      setProjects([
        {
          id: 1,
          title: 'E-commerce Platform',
          category: 'ecommerce',
          image: 'https://images.unsplash.com/photo-1557821552-17105176677c?w=600',
          description: 'Full-featured online store with payment integration',
          liveUrl: 'https://example.com',
          githubUrl: 'https://github.com',
          technologies: ['React', 'Node.js', 'MongoDB']
        },
        {
          id: 2,
          title: 'Admin Dashboard',
          category: 'dashboard',
          image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600',
          description: 'Analytics dashboard with real-time data',
          liveUrl: 'https://example.com',
          githubUrl: 'https://github.com',
          technologies: ['Vue.js', 'Firebase', 'Chart.js']
        },
        {
          id: 3,
          title: 'Portfolio Website',
          category: 'portfolio',
          image: 'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=600',
          description: 'Creative portfolio with animations',
          liveUrl: 'https://example.com',
          githubUrl: 'https://github.com',
          technologies: ['Next.js', 'Framer Motion', 'Tailwind']
        },
        {
          id: 4,
          title: 'Business Website',
          category: 'web',
          image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600',
          description: 'Corporate website for a tech company',
          liveUrl: 'https://example.com',
          githubUrl: 'https://github.com',
          technologies: ['WordPress', 'PHP', 'MySQL']
        },
        {
          id: 5,
          title: 'E-commerce Fashion Store',
          category: 'ecommerce',
          image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600',
          description: 'Online fashion store with inventory management',
          liveUrl: 'https://example.com',
          githubUrl: 'https://github.com',
          technologies: ['Shopify', 'Liquid', 'JavaScript']
        },
        {
          id: 6,
          title: 'Analytics Dashboard',
          category: 'dashboard',
          image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600',
          description: 'Real-time analytics dashboard',
          liveUrl: 'https://example.com',
          githubUrl: 'https://github.com',
          technologies: ['React', 'D3.js', 'Express']
        }
      ]);
      setLoading(false);
    }, 1000);
  }, []);

  const filteredProjects = filter === 'all' 
    ? projects 
    : projects.filter(p => p.category === filter);

  if (loading) return <Loader />;

  return (
    <section ref={ref} className={`py-20 px-4 ${
      theme === 'dark' ? 'bg-gray-900' : 'bg-white'
    }`}>
      <div className="container mx-auto">
        <motion.div
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          variants={fadeInUp}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            My <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Portfolio</span>
          </h2>
          <p className={`max-w-2xl mx-auto mb-8 ${
            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
          }`}>
            Here are some of my recent projects
          </p>

          {/* Filter Buttons */}
          <div className="flex flex-wrap justify-center gap-4">
            {categories.map((cat) => (
              <motion.button
                key={cat}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setFilter(cat)}
                className={`px-6 py-2 rounded-full capitalize font-medium transition-all ${
                  filter === cat
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                    : theme === 'dark'
                      ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {cat}
              </motion.button>
            ))}
          </div>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {filteredProjects.map((project) => (
            <motion.div
              key={project.id}
              variants={fadeInUp}
              whileHover={{ y: -10 }}
              className={`rounded-xl overflow-hidden group transition-all ${
                theme === 'dark' 
                  ? 'bg-gray-800' 
                  : 'bg-white shadow-lg'
              }`}
            >
              <div className="relative overflow-hidden h-48">
                <motion.img
                  whileHover={{ scale: 1.1 }}
                  transition={{ duration: 0.6 }}
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover"
                />
                <motion.div
                  initial={{ opacity: 0 }}
                  whileHover={{ opacity: 1 }}
                  className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/50 to-transparent flex items-end justify-center p-4"
                >
                  <div className="flex gap-4 mb-4">
                    <motion.a
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 bg-blue-600 rounded-full text-white hover:bg-blue-700 transition-colors"
                      title="Live Preview"
                    >
                      <FaEye />
                    </motion.a>
                    <motion.a
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 bg-gray-700 rounded-full text-white hover:bg-gray-600 transition-colors"
                      title="View Code"
                    >
                      <FaGithub />
                    </motion.a>
                  </div>
                </motion.div>
              </div>
              <div className="p-6">
                <h3 className={`text-xl font-bold mb-2 ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  {project.title}
                </h3>
                <p className={`mb-4 ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                }`}>{project.description}</p>
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className={`px-3 py-1 text-xs rounded-full ${
                        theme === 'dark'
                          ? 'bg-gray-700 text-gray-300'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

// Booking System
// Booking System with EmailJS
// Booking System with EmailJS
// Booking System with INR and Custom Budget
const Booking = () => {
  const { user, theme } = useApp();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    projectType: '',
    budget: '',
    customBudget: '',
    description: '',
    deadline: ''
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showCustomBudget, setShowCustomBudget] = useState(false);

  // EmailJS configuration
  const EMAILJS_SERVICE_ID = 'service_zuin6cj';
  const EMAILJS_TEMPLATE_ID = 'template_i2ls9ar';
  const EMAILJS_PUBLIC_KEY = 'Roud8mkBsR7RpCRNb';

  // Budget options in INR
  const budgetOptions = [
    { label: '₹2,000 - 5,000', value: '10000-25000' },
    { label: '₹8,000 - ₹10,000', value: '25000-50000' },
    { label: '₹12,000 - ₹15,000', value: '50000-100000' },
    { label: '₹17,000 - ₹20000', value: '100000-250000' },
    { label: 'Custom Budget', value: 'custom' }
  ];

  // Initialize EmailJS
  useEffect(() => {
    emailjs.init(EMAILJS_PUBLIC_KEY);
  }, []);

  useEffect(() => {
    if (!user) {
      toast.error('Please login to book a project');
      navigate('/login');
    } else {
      setFormData(prev => ({
        ...prev,
        name: user.displayName || '',
        email: user.email || ''
      }));
    }
  }, [user, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'budget') {
      setShowCustomBudget(value === 'custom');
      if (value !== 'custom') {
        setFormData(prev => ({
          ...prev,
          [name]: value,
          customBudget: ''
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          [name]: value
        }));
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  // Format currency in INR
  const formatINR = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Get display budget
  const getDisplayBudget = () => {
    if (formData.budget === 'custom' && formData.customBudget) {
      const numBudget = parseInt(formData.customBudget);
      return formatINR(numBudget);
    } else if (formData.budget && formData.budget !== 'custom') {
      const option = budgetOptions.find(opt => opt.value === formData.budget);
      return option ? option.label : formData.budget;
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      console.log('1. Starting booking process...');
      
      // Prepare final budget value
      const finalBudget = formData.budget === 'custom' 
        ? formData.customBudget 
        : formData.budget;

      // First, save to Firestore
      console.log('2. Saving to Firestore...');
      const bookingRef = collection(db, 'bookings');
      const docRef = await addDoc(bookingRef, {
        ...formData,
        budget: finalBudget,
        displayBudget: getDisplayBudget(),
        userId: user.uid,
        status: 'pending',
        createdAt: serverTimestamp()
      });
      console.log('3. Firestore save successful, ID:', docRef.id);

      // Prepare email template parameters
      const templateParams = {
        to_name: formData.name,
        to_email: formData.email,
        from_name: 'Agreem Web Studio',
        project_type: formData.projectType,
        budget: getDisplayBudget(),
        deadline: new Date(formData.deadline).toLocaleDateString('en-IN', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        }),
        description: formData.description,
        booking_id: docRef.id,
        reply_to: 'agreem@example.com'
      };

      console.log('4. Sending email with params:', templateParams);

      // Send the email using EmailJS
      const response = await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        templateParams
      );

      console.log('5. Email sent successfully:', response);
      
      // Show success message
      setSubmitted(true);
      toast.success('Booking submitted successfully! Check your email for confirmation.');
      
      // Navigate to dashboard after 3 seconds
      setTimeout(() => {
        setSubmitted(false);
        navigate('/dashboard');
      }, 3000);
      
    } catch (error) {
      console.error('Error in booking process:', error);
      
      // Check if it's an EmailJS error
      if (error.text) {
        console.error('EmailJS error details:', error.text);
        toast.error(`Email error: ${error.text}`);
      } else {
        toast.error('Failed to submit booking. Please try again.');
      }
      
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <section className={`min-h-screen py-20 px-4 ${
      theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      <div className="container mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Book a <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Project</span>
          </h2>
          <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
            Fill out the form below to get started with your project
          </p>
        </motion.div>

        <AnimatePresence mode="wait">
          {submitted ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              className={`rounded-xl p-12 text-center ${
                theme === 'dark' ? 'bg-gray-800' : 'bg-white shadow-xl'
              }`}
            >
              <motion.div
                animate={{
                  scale: [1, 1.2, 1],
                  rotate: [0, 360, 360]
                }}
                transition={{ duration: 1 }}
                className="w-24 h-24 mx-auto mb-6 rounded-full bg-green-500/20 flex items-center justify-center"
              >
                <FaCheck className="text-4xl text-green-500" />
              </motion.div>
              <h3 className={`text-2xl font-bold mb-4 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>Booking Submitted!</h3>
              <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
                Thank you for your interest! A confirmation email has been sent to your inbox.
                I'll review your project details and get back to you within 24 hours.
              </p>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -50 }}
              onSubmit={handleSubmit}
              className={`rounded-xl p-8 ${
                theme === 'dark' ? 'bg-gray-800' : 'bg-white shadow-xl'
              }`}
            >
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className={`block mb-2 font-medium ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className={`w-full px-4 py-3 rounded-lg border transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      theme === 'dark'
                        ? 'bg-gray-700 border-gray-600 text-white'
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                  />
                </div>
                <div>
                  <label className={`block mb-2 font-medium ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className={`w-full px-4 py-3 rounded-lg border transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      theme === 'dark'
                        ? 'bg-gray-700 border-gray-600 text-white'
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                  />
                </div>
                <div>
                  <label className={`block mb-2 font-medium ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>Project Type *</label>
                  <select
                    name="projectType"
                    value={formData.projectType}
                    onChange={handleChange}
                    required
                    className={`w-full px-4 py-3 rounded-lg border transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      theme === 'dark'
                        ? 'bg-gray-700 border-gray-600 text-white'
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                  >
                    <option value="">Select type</option>
                    <option value="Web Development">Web Development</option>
                    <option value="E-commerce">E-commerce</option>
                    <option value="Portfolio">Portfolio</option>
                    <option value="Business Website">Business Website</option>
                    <option value="Admin Dashboard">Admin Dashboard</option>
                    <option value="Custom Application">Custom Application</option>
                  </select>
                </div>
                <div>
                  <label className={`block mb-2 font-medium ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>Budget (INR) *</label>
                  <select
                    name="budget"
                    value={formData.budget}
                    onChange={handleChange}
                    required
                    className={`w-full px-4 py-3 rounded-lg border transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      theme === 'dark'
                        ? 'bg-gray-700 border-gray-600 text-white'
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                  >
                    <option value="">Select budget</option>
                    {budgetOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Custom Budget Input */}
                {showCustomBudget && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="md:col-span-2"
                  >
                    <label className={`block mb-2 font-medium ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>Enter Custom Budget (INR) *</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">₹</span>
                      <input
                        type="number"
                        name="customBudget"
                        value={formData.customBudget}
                        onChange={handleChange}
                        required={showCustomBudget}
                        min="1000"
                        step="1000"
                        placeholder="Enter amount in rupees"
                        className={`w-full pl-8 pr-4 py-3 rounded-lg border transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          theme === 'dark'
                            ? 'bg-gray-700 border-gray-600 text-white'
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                      />
                    </div>
                    <p className={`text-sm mt-1 ${
                      theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                    }`}>
                      Minimum budget: ₹1,000
                    </p>
                  </motion.div>
                )}

                <div className="md:col-span-2">
                  <label className={`block mb-2 font-medium ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>Project Description *</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    required
                    rows="5"
                    className={`w-full px-4 py-3 rounded-lg border transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      theme === 'dark'
                        ? 'bg-gray-700 border-gray-600 text-white'
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                    placeholder="Describe your project requirements..."
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={`block mb-2 font-medium ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>Preferred Deadline *</label>
                  <input
                    type="date"
                    name="deadline"
                    value={formData.deadline}
                    onChange={handleChange}
                    required
                    min={new Date().toISOString().split('T')[0]}
                    className={`w-full px-4 py-3 rounded-lg border transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      theme === 'dark'
                        ? 'bg-gray-700 border-gray-600 text-white'
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                  />
                </div>
              </div>

              {/* Summary (Optional) */}
              {formData.budget && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={`mt-6 p-4 rounded-lg ${
                    theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'
                  }`}
                >
                  <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                    <span className="font-semibold">Budget Summary:</span> {getDisplayBudget()}
                  </p>
                </motion.div>
              )}

              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full mt-8 px-8 py-4 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {loading ? (
                  <>
                    <FaSpinner className="animate-spin mr-2" />
                    Submitting...
                  </>
                ) : (
                  'Submit Booking'
                )}
              </motion.button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
const Login = () => {
  const navigate = useNavigate();
  const { login, loginWithGoogle, sendPasswordReset, theme } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetMode, setResetMode] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (resetMode) {
        await sendPasswordReset(email);
        toast.success('Password reset email sent!');
        setResetMode(false);
      } else {
        await login(email, password);
        toast.success('Logged in successfully!');
        navigate('/');
      }
    } catch (error) {
      console.error('Auth error:', error);
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await loginWithGoogle();
      toast.success('Logged in with Google!');
      navigate('/');
    } catch (error) {
      console.error('Google login error:', error);
      toast.error(error.message);
    }
  };

  return (
    <section className={`min-h-screen py-20 px-4 flex items-center ${
      theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      <div className="container mx-auto max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className={`rounded-xl p-8 ${
            theme === 'dark' ? 'bg-gray-800' : 'bg-white shadow-xl'
          }`}
        >
          <h2 className={`text-3xl font-bold mb-6 text-center ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>
            {resetMode ? 'Reset Password' : 'Welcome Back'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className={`block mb-2 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>Email</label>
              <div className="relative">
                <FaEnvelope className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
                  theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                }`} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className={`w-full pl-10 pr-4 py-3 rounded-lg border transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                  placeholder="Enter your email"
                />
              </div>
            </div>

            {!resetMode && (
              <div>
                <label className={`block mb-2 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>Password</label>
                <div className="relative">
                  <FaLock className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
                    theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                  }`} />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className={`w-full pl-10 pr-4 py-3 rounded-lg border transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      theme === 'dark'
                        ? 'bg-gray-700 border-gray-600 text-white'
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                    placeholder="Enter your password"
                  />
                </div>
              </div>
            )}

            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full px-6 py-3 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold disabled:opacity-50"
            >
              {loading ? (
                <FaSpinner className="animate-spin mx-auto" />
              ) : resetMode ? (
                'Send Reset Email'
              ) : (
                'Login'
              )}
            </motion.button>
          </form>

          {!resetMode && (
            <>
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className={`w-full border-t ${
                    theme === 'dark' ? 'border-gray-700' : 'border-gray-300'
                  }`}></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className={`px-2 ${
                    theme === 'dark' ? 'bg-gray-800 text-gray-400' : 'bg-white text-gray-500'
                  }`}>
                    Or continue with
                  </span>
                </div>
              </div>

              <motion.button
                onClick={handleGoogleLogin}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full px-6 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors border ${
                  theme === 'dark'
                    ? 'bg-gray-700 text-white hover:bg-gray-600 border-gray-600'
                    : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-300'
                }`}
              >
                <FaGoogle className="text-red-500" />
                Google
              </motion.button>
            </>
          )}

          <div className="mt-6 text-center space-y-2">
            <button
              onClick={() => setResetMode(!resetMode)}
              className="text-blue-600 hover:text-blue-700 transition-colors block w-full"
            >
              {resetMode ? 'Back to Login' : 'Forgot Password?'}
            </button>
            {!resetMode && (
              <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
                Don't have an account?{' '}
                <Link to="/register" className="text-blue-600 hover:text-blue-700 font-medium">
                  Register
                </Link>
              </p>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

const Register = () => {
  const navigate = useNavigate();
  const { register, theme } = useApp();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      await register(formData.email, formData.password, formData.name);
      toast.success('Registration successful! Please verify your email.');
      navigate('/login');
    } catch (error) {
      console.error('Registration error:', error);
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={`min-h-screen py-20 px-4 flex items-center ${
      theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      <div className="container mx-auto max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className={`rounded-xl p-8 ${
            theme === 'dark' ? 'bg-gray-800' : 'bg-white shadow-xl'
          }`}
        >
          <h2 className={`text-3xl font-bold mb-6 text-center ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>Create Account</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className={`block mb-2 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>Full Name</label>
              <div className="relative">
                <FaUser className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
                  theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                }`} />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className={`w-full pl-10 pr-4 py-3 rounded-lg border transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                  placeholder="Enter your name"
                />
              </div>
            </div>

            <div>
              <label className={`block mb-2 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>Email</label>
              <div className="relative">
                <FaEnvelope className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
                  theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                }`} />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className={`w-full pl-10 pr-4 py-3 rounded-lg border transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                  placeholder="Enter your email"
                />
              </div>
            </div>

            <div>
              <label className={`block mb-2 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>Password</label>
              <div className="relative">
                <FaLock className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
                  theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                }`} />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength="6"
                  className={`w-full pl-10 pr-4 py-3 rounded-lg border transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                  placeholder="Create a password"
                />
              </div>
            </div>

            <div>
              <label className={`block mb-2 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>Confirm Password</label>
              <div className="relative">
                <FaLock className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
                  theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                }`} />
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  className={`w-full pl-10 pr-4 py-3 rounded-lg border transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                  placeholder="Confirm your password"
                />
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full px-6 py-3 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold disabled:opacity-50"
            >
              {loading ? <FaSpinner className="animate-spin mx-auto" /> : 'Register'}
            </motion.button>
          </form>

          <p className={`mt-6 text-center ${
            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
          }`}>
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 hover:text-blue-700 font-medium">
              Login
            </Link>
          </p>
        </motion.div>
      </div>
    </section>
  );
};

// Dashboard Component
const Dashboard = () => {
  const { user, theme } = useApp();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchBookings = async () => {
      try {
        const bookingsRef = collection(db, 'bookings');
        const q = query(bookingsRef, where('userId', '==', user.uid), orderBy('createdAt', 'desc'));
        const unsubscribe = onSnapshot(q, (snapshot) => {
          const bookingsData = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          setBookings(bookingsData);
          setLoading(false);
        });

        return unsubscribe;
      } catch (error) {
        console.error('Error fetching bookings:', error);
        setLoading(false);
      }
    };

    const unsubscribe = fetchBookings();
    return () => unsubscribe && unsubscribe.then(unsub => unsub && unsub());
  }, [user]);

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;

    try {
      await deleteDoc(doc(db, 'bookings', bookingId));
      toast.success('Booking cancelled successfully');
    } catch (error) {
      console.error('Error cancelling booking:', error);
      toast.error('Failed to cancel booking');
    }
  };

  if (loading) return <Loader />;

  return (
    <section className={`min-h-screen py-20 px-4 ${
      theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      <div className="container mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            My <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Dashboard</span>
          </h2>
          <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
            Manage your bookings and track project status
          </p>
        </motion.div>

        {bookings.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <p className={`mb-4 ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
            }`}>No bookings found</p>
            <Link
              to="/booking"
              className="inline-block px-6 py-3 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold"
            >
              Book a Project
            </Link>
          </motion.div>
        ) : (
          <div className="grid gap-6">
            {bookings.map((booking, index) => (
              <motion.div
                key={booking.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`rounded-xl p-6 ${
                  theme === 'dark' ? 'bg-gray-800' : 'bg-white shadow-lg'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className={`text-xl font-bold mb-2 ${
                      theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>{booking.projectType}</h3>
                    <div className="grid md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
                          <span className="font-medium">Budget:</span> {booking.budget}
                        </p>
                        <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
                          <span className="font-medium">Deadline:</span> {new Date(booking.deadline).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
                          <span className="font-medium">Submitted:</span> {booking.createdAt?.toDate().toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <p className={`mt-2 ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                    }`}>
                      <span className="font-medium">Description:</span> {booking.description}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      booking.status === 'approved' ? 'bg-green-500/20 text-green-600' :
                      booking.status === 'rejected' ? 'bg-red-500/20 text-red-600' :
                      booking.status === 'completed' ? 'bg-blue-500/20 text-blue-600' :
                      'bg-yellow-500/20 text-yellow-600'
                    }`}>
                      {booking.status || 'pending'}
                    </span>
                    
                    {(booking.status === 'pending' || booking.status === 'rejected') && (
                      <button
                        onClick={() => handleCancel(booking.id)}
                        className="p-2 bg-red-500/20 rounded-lg hover:bg-red-500/30 text-red-600 transition-colors"
                        title="Cancel Booking"
                      >
                        <FaTrash />
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

// Admin Panel
// Admin Panel (updated version with email notifications)
const AdminPanel = () => {
  const { user, theme } = useApp();
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalBookings: 0,
    revenue: 12450,
    pendingBookings: 0
  });
  const [loading, setLoading] = useState(true);
  const [sendingEmail, setSendingEmail] = useState(false);

  // EmailJS configuration
  const EMAILJS_SERVICE_ID = 'service_zuin6cj';
  const EMAILJS_TEMPLATE_ID = 'template_bauytn4'; // You might want to create a separate template for order confirmation
  const EMAILJS_PUBLIC_KEY = 'Roud8mkBsR7RpCRNb';

  useEffect(() => {
    // Initialize EmailJS
    emailjs.init(EMAILJS_PUBLIC_KEY);
  }, []);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        // Fetch users
        const usersRef = collection(db, 'users');
        const usersSnapshot = await getDocs(usersRef);
        const usersData = usersSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setUsers(usersData);

        // Fetch bookings
        const bookingsRef = collection(db, 'bookings');
        const bookingsSnapshot = await getDocs(query(bookingsRef, orderBy('createdAt', 'desc')));
        const bookingsData = bookingsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setBookings(bookingsData);

        // Update stats
        setStats({
          totalUsers: usersData.length,
          totalBookings: bookingsData.length,
          revenue: 12450,
          pendingBookings: bookingsData.filter(b => b.status === 'pending').length
        });
      } catch (error) {
        console.error('Error fetching admin data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const sendOrderConfirmationEmail = async (booking) => {
    try {
      setSendingEmail(true);
      
      // Generate order number (you can customize this format)
      const orderNumber = `ORD-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}-${booking.id.slice(-6).toUpperCase()}`;
      
      // Calculate estimated completion date (e.g., based on project type and budget)
      const estimatedDays = calculateEstimatedDays(booking.projectType, booking.budget);
      const estimatedCompletionDate = new Date();
      estimatedCompletionDate.setDate(estimatedCompletionDate.getDate() + estimatedDays);
      
      // Format the completion date
      const formattedCompletionDate = estimatedCompletionDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      // Prepare email template parameters
      const templateParams = {
        to_name: booking.name,
        to_email: booking.email,
        from_name: 'Agreem Web Studio',
        order_number: orderNumber,
        project_type: booking.projectType,
        budget: booking.budget,
        deadline: new Date(booking.deadline).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        }),
        estimated_completion: formattedCompletionDate,
        description: booking.description,
        booking_id: booking.id,
        reply_to: 'agreem@example.com',
        status: 'approved',
        confirmation_date: new Date().toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })
      };

      console.log('Sending order confirmation email:', templateParams);

      // Send the email
      const response = await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        templateParams
      );

      console.log('Order confirmation email sent:', response);
      
      // You might want to log this in Firestore for tracking
      await updateDoc(doc(db, 'bookings', booking.id), {
        orderNumber: orderNumber,
        confirmedAt: serverTimestamp(),
        estimatedCompletionDate: estimatedCompletionDate
      });

      return true;
    } catch (error) {
      console.error('Error sending order confirmation email:', error);
      if (error.text) {
        console.error('EmailJS error details:', error.text);
      }
      return false;
    } finally {
      setSendingEmail(false);
    }
  };

  const calculateEstimatedDays = (projectType, budget) => {
    // Calculate estimated days based on project type and budget
    const budgetValue = parseInt(budget.replace(/[^0-9]/g, '')) || 0;
    
    const estimates = {
      'Web Development': { min: 14, max: 30 },
      'E-commerce': { min: 21, max: 45 },
      'Portfolio': { min: 7, max: 14 },
      'Business Website': { min: 14, max: 21 },
      'Admin Dashboard': { min: 21, max: 40 },
      'Custom Application': { min: 30, max: 60 }
    };

    const estimate = estimates[projectType] || { min: 14, max: 30 };
    
    // Adjust based on budget (higher budget = more features = more days)
    if (budgetValue > 10000) {
      return estimate.max;
    } else if (budgetValue > 5000) {
      return Math.floor((estimate.min + estimate.max) / 2);
    } else {
      return estimate.min;
    }
  };

  const updateBookingStatus = async (bookingId, status) => {
    try {
      // Update the booking status in Firestore
      await updateDoc(doc(db, 'bookings', bookingId), {
        status,
        updatedAt: serverTimestamp()
      });

      // If status is 'approved', send confirmation email
      if (status === 'approved') {
        const booking = bookings.find(b => b.id === bookingId);
        if (booking) {
          const emailSent = await sendOrderConfirmationEmail(booking);
          if (emailSent) {
            toast.success('Booking approved and confirmation email sent!');
            
            // Update the local state to show the order was confirmed
            setBookings(prevBookings => 
              prevBookings.map(b => 
                b.id === bookingId 
                  ? { ...b, status: 'approved', confirmedAt: new Date() }
                  : b
              )
            );
          } else {
            toast.warning('Booking approved but email notification failed. Check console for details.');
          }
        }
      } else {
        toast.success(`Booking ${status} successfully`);
      }
    } catch (error) {
      console.error('Error updating booking:', error);
      toast.error('Failed to update booking');
    }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;

    try {
      await deleteDoc(doc(db, 'users', userId));
      setUsers(users.filter(u => u.id !== userId));
      toast.success('User deleted successfully');
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error('Failed to delete user');
    }
  };

  const deleteBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to delete this booking?')) return;

    try {
      await deleteDoc(doc(db, 'bookings', bookingId));
      setBookings(bookings.filter(b => b.id !== bookingId));
      toast.success('Booking deleted successfully');
    } catch (error) {
      console.error('Error deleting booking:', error);
      toast.error('Failed to delete booking');
    }
  };

  // Chart data
  const bookingChartData = {
    labels: ['Pending', 'Approved', 'Completed', 'Rejected'],
    datasets: [
      {
        label: 'Bookings by Status',
        data: [
          bookings.filter(b => b.status === 'pending').length,
          bookings.filter(b => b.status === 'approved').length,
          bookings.filter(b => b.status === 'completed').length,
          bookings.filter(b => b.status === 'rejected').length
        ],
        backgroundColor: [
          'rgba(255, 206, 86, 0.8)',
          'rgba(75, 192, 192, 0.8)',
          'rgba(54, 162, 235, 0.8)',
          'rgba(255, 99, 132, 0.8)'
        ],
        borderColor: [
          'rgb(255, 206, 86)',
          'rgb(75, 192, 192)',
          'rgb(54, 162, 235)',
          'rgb(255, 99, 132)'
        ],
        borderWidth: 1
      }
    ]
  };

  if (loading) return <Loader />;

  return (
    <section className={`min-h-screen py-20 px-4 ${
      theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      <div className="container mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Admin <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Dashboard</span>
          </h2>
          {sendingEmail && (
            <div className="flex items-center gap-2 text-blue-600 mt-2">
              <FaSpinner className="animate-spin" />
              <span>Sending confirmation email...</span>
            </div>
          )}
        </motion.div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className={`rounded-xl p-6 ${
              theme === 'dark' ? 'bg-gray-800' : 'bg-white shadow-lg'
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <FaUser className="text-3xl text-blue-600" />
              <span className="text-3xl font-bold text-blue-600">{stats.totalUsers}</span>
            </div>
            <h3 className={`text-lg font-medium ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
            }`}>Total Users</h3>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className={`rounded-xl p-6 ${
              theme === 'dark' ? 'bg-gray-800' : 'bg-white shadow-lg'
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <FaBriefcase className="text-3xl text-purple-600" />
              <span className="text-3xl font-bold text-purple-600">{stats.totalBookings}</span>
            </div>
            <h3 className={`text-lg font-medium ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
            }`}>Total Bookings</h3>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className={`rounded-xl p-6 ${
              theme === 'dark' ? 'bg-gray-800' : 'bg-white shadow-lg'
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <FaDollarSign className="text-3xl text-green-600" />
              <span className="text-3xl font-bold text-green-600">${stats.revenue}</span>
            </div>
            <h3 className={`text-lg font-medium ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
            }`}>Revenue</h3>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className={`rounded-xl p-6 ${
              theme === 'dark' ? 'bg-gray-800' : 'bg-white shadow-lg'
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <FaSpinner className="text-3xl text-yellow-600" />
              <span className="text-3xl font-bold text-yellow-600">{stats.pendingBookings}</span>
            </div>
            <h3 className={`text-lg font-medium ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
            }`}>Pending</h3>
          </motion.div>
        </div>

        {/* Charts */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className={`rounded-xl p-6 ${
              theme === 'dark' ? 'bg-gray-800' : 'bg-white shadow-lg'
            }`}
          >
            <h3 className={`text-xl font-bold mb-4 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>Booking Status</h3>
            <Bar data={bookingChartData} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
            className={`rounded-xl p-6 ${
              theme === 'dark' ? 'bg-gray-800' : 'bg-white shadow-lg'
            }`}
          >
            <h3 className={`text-xl font-bold mb-4 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>Distribution</h3>
            <Doughnut data={bookingChartData} />
          </motion.div>
        </div>

        {/* Users Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className={`rounded-xl p-6 mb-12 ${
            theme === 'dark' ? 'bg-gray-800' : 'bg-white shadow-lg'
          }`}
        >
          <h3 className={`text-xl font-bold mb-4 ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>Users</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className={`border-b ${
                  theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
                }`}>
                  <th className={`text-left py-3 ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                  }`}>Name</th>
                  <th className={`text-left py-3 ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                  }`}>Email</th>
                  <th className={`text-left py-3 ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                  }`}>Role</th>
                  <th className={`text-left py-3 ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                  }`}>Joined</th>
                  <th className={`text-left py-3 ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                  }`}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className={`border-b ${
                    theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
                  }`}>
                    <td className={`py-3 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>{user.name}</td>
                    <td className={`py-3 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>{user.email}</td>
                    <td className="py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        user.role === 'admin' 
                          ? 'bg-purple-500/20 text-purple-600' 
                          : 'bg-blue-500/20 text-blue-600'
                      }`}>
                        {user.role || 'user'}
                      </span>
                    </td>
                    <td className={`py-3 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      {user.createdAt?.toDate().toLocaleDateString()}
                    </td>
                    <td className="py-3">
                      <button
                        onClick={() => deleteUser(user.id)}
                        className="text-red-600 hover:text-red-700 transition-colors"
                        title="Delete User"
                      >
                        <FaTrash />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Bookings Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className={`rounded-xl p-6 ${
            theme === 'dark' ? 'bg-gray-800' : 'bg-white shadow-lg'
          }`}
        >
          <h3 className={`text-xl font-bold mb-4 ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>Bookings</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className={`border-b ${
                  theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
                }`}>
                  <th className={`text-left py-3 ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                  }`}>Client</th>
                  <th className={`text-left py-3 ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                  }`}>Project</th>
                  <th className={`text-left py-3 ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                  }`}>Budget</th>
                  <th className={`text-left py-3 ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                  }`}>Status</th>
                  <th className={`text-left py-3 ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                  }`}>Order #</th>
                  <th className={`text-left py-3 ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                  }`}>Deadline</th>
                  <th className={`text-left py-3 ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                  }`}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => {
                  const orderNumber = booking.orderNumber || 
                    (booking.status === 'approved' ? `ORD-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}-${booking.id.slice(-6).toUpperCase()}` : '-');
                  
                  return (
                    <tr key={booking.id} className={`border-b ${
                      theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
                    }`}>
                      <td className={`py-3 ${
                        theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                      }`}>{booking.name}</td>
                      <td className={`py-3 ${
                        theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                      }`}>{booking.projectType}</td>
                      <td className={`py-3 ${
                        theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                      }`}>{booking.budget}</td>
                      <td className="py-3">
                        <select
                          value={booking.status || 'pending'}
                          onChange={(e) => updateBookingStatus(booking.id, e.target.value)}
                          disabled={sendingEmail}
                          className={`px-2 py-1 rounded border ${
                            theme === 'dark'
                              ? 'bg-gray-700 border-gray-600 text-white'
                              : 'bg-white border-gray-300 text-gray-900'
                          } ${sendingEmail ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          <option value="pending">Pending</option>
                          <option value="approved">Approved</option>
                          <option value="completed">Completed</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </td>
                      <td className={`py-3 font-mono text-sm ${
                        theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        {orderNumber}
                      </td>
                      <td className={`py-3 ${
                        theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        {new Date(booking.deadline).toLocaleDateString()}
                      </td>
                      <td className="py-3">
                        <button
                          onClick={() => deleteBooking(booking.id)}
                          className="text-red-600 hover:text-red-700 transition-colors"
                          title="Delete Booking"
                        >
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

// Contact Section
const Contact = () => {
  const { theme } = useApp();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Simulate sending message
    setTimeout(() => {
      toast.success('Message sent successfully!');
      setFormData({ name: '', email: '', message: '' });
      setLoading(false);
    }, 1000);
  };

  const handleWhatsApp = () => {
    window.open('https://wa.me/1234567890', '_blank');
  };

  return (
    <section ref={ref} className={`py-20 px-4 ${
      theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'
    }`}>
      <div className="container mx-auto max-w-4xl">
        <motion.div
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          variants={fadeInUp}
          className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Get In <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Touch</span>
          </h2>
          <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
            Have a project in mind? Let's discuss it!
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8">
          <motion.div
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            variants={fadeInUp}
            transition={{ delay: 0.2 }}
          >
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Your Name"
                  required
                  className={`w-full px-4 py-3 rounded-lg border transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                  }`}
                />
              </div>
              <div>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Your Email"
                  required
                  className={`w-full px-4 py-3 rounded-lg border transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                  }`}
                />
              </div>
              <div>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows="5"
                  placeholder="Your Message"
                  required
                  className={`w-full px-4 py-3 rounded-lg border transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                  }`}
                />
              </div>
              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full px-6 py-3 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold disabled:opacity-50"
              >
                {loading ? <FaSpinner className="animate-spin mx-auto" /> : 'Send Message'}
              </motion.button>
            </form>
          </motion.div>

          <motion.div
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            variants={fadeInUp}
            transition={{ delay: 0.4 }}
            className="space-y-6"
          >
            <div className={`rounded-xl p-6 ${
              theme === 'dark' ? 'bg-gray-900' : 'bg-white shadow-lg'
            }`}>
              <h3 className={`text-xl font-bold mb-4 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>Contact Information</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <FaEnvelope className="text-blue-600" />
                  <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                    agreem@example.com
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <FaPhone className="text-blue-600" />
                  <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                    +1 234 567 890
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <FaMapMarkerAlt className="text-blue-600" />
                  <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                    India
                  </span>
                </div>
              </div>
            </div>

            <div className={`rounded-xl p-6 ${
              theme === 'dark' ? 'bg-gray-900' : 'bg-white shadow-lg'
            }`}>
              <h3 className={`text-xl font-bold mb-4 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>Quick Connect</h3>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleWhatsApp}
                className="w-full px-6 py-3 rounded-lg bg-green-600 text-white font-semibold flex items-center justify-center gap-2 hover:bg-green-700 transition-colors"
              >
                <FaWhatsapp />
                Chat on WhatsApp
              </motion.button>
            </div>

            <div className={`rounded-xl p-6 ${
              theme === 'dark' ? 'bg-gray-900' : 'bg-white shadow-lg'
            }`}>
              <h3 className={`text-xl font-bold mb-4 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>Follow Me</h3>
              <div className="flex gap-4">
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`p-3 rounded-full transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <FaGithub className="text-xl" />
                </a>
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`p-3 rounded-full transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <FaLinkedin className="text-xl" />
                </a>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`p-3 rounded-full transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <FaTwitter className="text-xl" />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

// Footer Component
const Footer = () => {
  const { theme } = useApp();
  
  return (
    <footer className={`border-t ${
      theme === 'dark' ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'
    } py-12 px-4`}>
      <div className="container mx-auto">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          <div>
            <h3 className="text-2xl font-bold mb-4">
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Agreem Web Studio
              </span>
            </h3>
            <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
              Building modern websites that help businesses grow online.
            </p>
          </div>

          <div>
            <h4 className={`text-lg font-bold mb-4 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/" className={theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'}>
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className={theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'}>
                  About
                </Link>
              </li>
              <li>
                <Link to="/services" className={theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'}>
                  Services
                </Link>
              </li>
              <li>
                <Link to="/portfolio" className={theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'}>
                  Portfolio
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className={`text-lg font-bold mb-4 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>Services</h4>
            <ul className="space-y-2">
              <li className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Web Development</li>
              <li className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>E-commerce</li>
              <li className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>UI/UX Design</li>
              <li className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Consulting</li>
            </ul>
          </div>

          <div>
            <h4 className={`text-lg font-bold mb-4 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>Legal</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/privacy" className={theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'}>
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className={theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'}>
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className={`border-t pt-8 flex flex-col md:flex-row justify-between items-center ${
          theme === 'dark' ? 'border-gray-800' : 'border-gray-200'
        }`}>
          <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
            © 2024 Agreem Web Studio. All rights reserved.
          </p>
          <div className="flex gap-4 mt-4 md:mt-0">
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className={theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'}>
              <FaGithub />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className={theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'}>
              <FaLinkedin />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className={theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'}>
              <FaTwitter />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

// 404 Page
const NotFound = () => {
  const { theme } = useApp();
  const navigate = useNavigate();

  return (
    <section className={`min-h-screen py-20 px-4 flex items-center ${
      theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      <div className="container mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-9xl font-bold mb-4">
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">404</span>
          </h1>
          <h2 className={`text-3xl font-bold mb-4 ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>Page Not Found</h2>
          <p className={`mb-8 ${
            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
          }`}>
            The page you're looking for doesn't exist or has been moved.
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/')}
            className="px-8 py-4 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold text-lg"
          >
            Go Back Home
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
};

// Main App Component
const App = () => {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState('dark');

  ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

  useEffect(() => {
    // Check for saved theme
    const savedTheme = localStorage.getItem('theme') || 'dark';
    setTheme(savedTheme);
    document.documentElement.classList.toggle('dark', savedTheme === 'dark');

    // Auth state listener
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUser(user);
        
        // Check if user exists in Firestore
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (!userDoc.exists()) {
          // Create user document
          await setDoc(doc(db, 'users', user.uid), {
            name: user.displayName || user.email.split('@')[0],
            email: user.email,
            role: 'user',
            createdAt: serverTimestamp()
          });
          setUserRole('user');
        } else {
          setUserRole(userDoc.data().role);
        }
      } else {
        setUser(null);
        setUserRole(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  const login = async (email, password) => {
    const result = await signInWithEmailAndPassword(auth, email, password);
    if (!result.user.emailVerified) {
      await signOut(auth);
      throw new Error('Please verify your email before logging in');
    }
    return result;
  };

  const register = async (email, password, name) => {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(result.user, { displayName: name });
    await sendEmailVerification(result.user);
    await signOut(auth);
    return result;
  };

  const loginWithGoogle = async () => {
    const result = await signInWithPopup(auth, googleProvider);
    return result;
  };

  const logout = () => signOut(auth);

  const sendPasswordReset = (email) => sendPasswordResetEmail(auth, email);

  const contextValue = {
    user,
    userRole,
    loading,
    theme,
    toggleTheme,
    login,
    register,
    loginWithGoogle,
    logout,
    sendPasswordReset
  };

  return (
    <AppContext.Provider value={contextValue}>
      <Router>
        <div className={theme === 'dark' ? 'dark' : ''}>
          <Navbar />
          <Toaster 
            position="top-right"
            toastOptions={{
              style: {
                background: theme === 'dark' ? '#1f2937' : '#ffffff',
                color: theme === 'dark' ? '#ffffff' : '#000000',
              },
            }}
          />
          
          <Routes>
            <Route path="/" element={
              <>
                <Hero />
                <About />
                <Services />
                <Portfolio />
                <Contact />
                <Footer />
              </>
            } />
            
            <Route path="/about" element={
              <>
                <About />
                <Footer />
              </>
            } />
            
            <Route path="/services" element={
              <>
                <Services />
                <Footer />
              </>
            } />
            
            <Route path="/portfolio" element={
              <>
                <Portfolio />
                <Footer />
              </>
            } />
            
            <Route path="/contact" element={
              <>
                <Contact />
                <Footer />
              </>
            } />
            
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            <Route path="/booking" element={
              <ProtectedRoute>
                <Booking />
                <Footer />
              </ProtectedRoute>
            } />
            
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
                <Footer />
              </ProtectedRoute>
            } />
            
            <Route path="/admin" element={
              <ProtectedRoute requireAdmin={true}>
                <AdminPanel />
                <Footer />
              </ProtectedRoute>
            } />
            
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </Router>
    </AppContext.Provider>
  );
};

export default App;