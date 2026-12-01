"use client";
import React from "react";
import { Spotlight } from "@/components/ui/spotlight-new";
import { MeteorsDemo } from "./meteor";
import { CodeBlockDemo } from "./codeblock";

export function SpotlightNewDemo() {
  return (
    <>
      <section id="about" className="section-top scroll-mt-8">
        <h1 className="px-5 pb-2 md:pb-4 text-4xl md:text-5xl lg:text-7xl font-bold text-center bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400 bg-opacity-50 ">
          About Me
        </h1>
        <div className="relative w-full bg-black/[0.96] antialiased bg-grid-white/[0.02] overflow-hidden pb-10">
          {/* Spotlight effect covering the entire section */}
          <Spotlight className="absolute inset-0" />

          {/* Title gap sits inside this band so the card glow is not clipped */}
          <div className="section-title-gap" />

          <div className="section-container section-grid lg:grid-cols-2">
          {/* Code Block on Medium Screens & Up */}
          <div className="hidden min-w-0 md:block">
            <CodeBlockDemo />
          </div>

          {/* Meteor Effects */}
          <div className="section-grid min-w-0 sm:grid-cols-2 lg:grid-cols-1">
            <MeteorsDemo
              heading="Sumit Singh"
              description="A passionate software engineer with expertise in modern web development technologies. I am skilled in building scalable applications, with experience in JavaScript, TypeScript, React, and backend development using the MERN stack and NEXT JS."
            />
            <MeteorsDemo
              heading="Why hire me ?"
              description="Hiring Sumit Singh means bringing a dedicated and skilled software engineer on board. With expertise in JavaScript, TypeScript, React, and the MERN stack, he excels at building scalable, user-friendly applications."
            />
          </div>
          </div>
        </div>
      </section>
    </>
  );
}
