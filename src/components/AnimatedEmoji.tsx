import React from "react";
import { motion } from "motion/react";

interface AnimatedEmojiProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
}

/**
 * Animated Coin (🪙) component with physics-based floating, subtle spinning,
 * and a tactile 3D pop/spin reaction on user hover or interaction.
 */
export function AnimatedCoin({ className = "", size = "md" }: AnimatedEmojiProps) {
  const sizeClasses = {
    sm: "text-xs",
    md: "text-base sm:text-lg",
    lg: "text-xl sm:text-2xl",
    xl: "text-3xl sm:text-4xl"
  };

  return (
    <motion.span
      className={`inline-block select-none pointer-events-auto leading-none ${sizeClasses[size]} ${className}`}
      style={{ transformOrigin: "center" }}
      animate={{
        // Gentle floating up and down
        y: [0, -3, 0],
        // Subtle rhythmic shimmer rotation
        rotateY: [0, 15, 0, -15, 0]
      }}
      transition={{
        duration: 3,
        ease: "easeInOut",
        repeat: Infinity,
        repeatType: "reverse"
      }}
      whileHover={{
        scale: 1.25,
        rotate: [0, -10, 360],
        filter: "drop-shadow(0 10px 12px rgba(245, 158, 11, 0.45))"
      }}
      whileTap={{
        scale: 0.9,
        rotate: -30
      }}
    >
      🪙
    </motion.span>
  );
}

/**
 * Animated Shield (🛡️) component with defensive pulsing, floating,
 * and an energetic protective expand/ripple reaction on user hover.
 */
export function AnimatedShield({ className = "", size = "md" }: AnimatedEmojiProps) {
  const sizeClasses = {
    sm: "text-xs",
    md: "text-base sm:text-lg",
    lg: "text-xl sm:text-2xl",
    xl: "text-3xl sm:text-4xl"
  };

  return (
    <motion.span
      className={`inline-block select-none pointer-events-auto leading-none ${sizeClasses[size]} ${className}`}
      style={{ transformOrigin: "center" }}
      animate={{
        // Gentle guardian float
        y: [0, -2, 0],
        // Subtle pulse suggesting a defensive field
        scale: [1, 1.05, 1]
      }}
      transition={{
        duration: 4,
        ease: "easeInOut",
        repeat: Infinity,
        repeatType: "mirror"
      }}
      whileHover={{
        scale: 1.25,
        y: -4,
        rotate: [0, -5, 5, -5, 0],
        filter: "drop-shadow(0 10px 12px rgba(99, 102, 241, 0.45))"
      }}
      whileTap={{
        scale: 0.95,
        rotate: 15
      }}
    >
      🛡️
    </motion.span>
  );
}
