"use client";
import React from "react";
import { motion } from "framer-motion";
import { LampContainer } from "../ui/lamp";

export function LampDemo() {
  return (
    <LampContainer>
      <motion.h1
        initial={{ opacity: 0.5, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{
          delay: 0.3,
          duration: 0.8,
          ease: "easeInOut",
        }}
        className=" bg-gradient-to-br from-slate-300 to-slate-500  bg-clip-text pb-2 md:pb-4 text-center text-4xl font-medium tracking-tight text-transparent md:text-5xl lg:text-7xl"
      >
        My Projects
      </motion.h1>
    </LampContainer>
  );
}
