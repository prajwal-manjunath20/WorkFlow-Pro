import { motion } from "framer-motion";

/**
 * Wraps page-level components in a fade + slide entrance/exit animation.
 * Used inside AnimatePresence (mode="wait") in AppShell/routes.
 */
const PageTransition = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
    transition={{ duration: 0.2 }}
  >
    {children}
  </motion.div>
);

export default PageTransition;
