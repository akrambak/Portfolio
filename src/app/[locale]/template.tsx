"use client";

import { useEffect, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { pageVariants } from "@/lib/motion";

/** True once a first page has been shown in this tab. Never set on the server. */
let visited = false;

/**
 * Route transition.
 *
 * template.tsx (not layout.tsx) is the App Router primitive that re-mounts on
 * every navigation, which is what makes an entrance animation actually fire.
 * The previous AnimatePresence-keyed-on-pathname approach could never play its
 * exit, because the outgoing tree is replaced before AnimatePresence sees it.
 *
 * The first page of a visit skips it. An entrance has to start from opacity 0, and the
 * server would send that too: the whole page blank until the JavaScript has downloaded,
 * which on a phone is seconds, and is what Google measures as a slow page.
 */
export default function Template({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const [first] = useState(() => !visited);
  useEffect(() => {
    visited = true;
  }, []);

  return (
    <motion.div
      initial={first ? false : "hidden"}
      animate="visible"
      variants={pageVariants(reduced)}
    >
      {children}
    </motion.div>
  );
}
