import { motion } from 'framer-motion';
import logoSvg from '../assets/logo.svg';
import { FaWallet, FaChartLine, FaCoins } from 'react-icons/fa';

const Logo = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: {
        delayChildren: 0.3,
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: -20, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 10
      }
    }
  };

  const iconVariants = {
    hidden: { scale: 0, rotate: -180 },
    visible: { 
      scale: 1, 
      rotate: 0,
      transition: {
        type: "spring",
        stiffness: 260,
        damping: 20,
        duration: 0.8
      }
    },
    hover: {
      scale: 1.1,
      rotate: [0, -10, 10, -10, 0],
      transition: {
        duration: 0.5
      }
    }
  };

  const titleVariants = {
    hidden: { x: -50, opacity: 0 },
    visible: {
      x: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 200,
        damping: 15
      }
    },
    hover: {
      scale: 1.05,
      color: "#fff",
      textShadow: "0px 0px 8px rgba(255,255,255,0.6)",
      transition: { duration: 0.3 }
    }
  };

  return (
    <motion.div 
      className="logo"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div
        className="logo-icons"
        variants={itemVariants}
      >
        <motion.div
          className="logo-icon-primary"
          variants={iconVariants}
          whileHover="hover"
        >
          <motion.img 
            src={logoSvg} 
            alt="Family Budget Logo" 
            width="32" 
            height="32" 
            className="logo-img"
          />
        </motion.div>
        <motion.div className="logo-icon-group">
          <motion.div
            className="logo-icon-secondary"
            variants={iconVariants}
            whileHover="hover"
            custom={1}
          >
            <FaChartLine size={14} />
          </motion.div>
          <motion.div
            className="logo-icon-secondary"
            variants={iconVariants}
            whileHover="hover"
            custom={2}
          >
            <FaCoins size={14} />
          </motion.div>
        </motion.div>
      </motion.div>
      <motion.h1 
        variants={titleVariants}
        whileHover="hover"
      >
        Family <span className="budget-text">Budget</span>
      </motion.h1>
    </motion.div>
  );
};

export default Logo; 