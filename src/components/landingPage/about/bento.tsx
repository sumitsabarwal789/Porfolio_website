"use client";
import { cn } from "@/lib/utils";
import React from "react";
import { BentoGrid, BentoGridItem } from "@/components/ui/bento-grid";
import {
  IconBoxAlignRightFilled,
  IconBrandReact,
  IconClipboardCopy,
  IconFileBroken,
  IconSignature,
  IconTableColumn,
} from "@tabler/icons-react";
import { motion } from "framer-motion";
import Image from "next/image";
import { Globe } from "./globe";

export function BentoGridThirdDemo() {
  return (
    <>
      <section id="service" className="section-container section-top scroll-mt-8">
        <h1 className="text-4xl md:text-5xl lg:text-7xl font-bold text-center pb-2 md:pb-4 bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400 bg-opacity-50">
          Technologies I know
        </h1>
        <div className="section-title-gap" />
        <BentoGrid className="section-grid grid-flow-dense sm:auto-rows-[minmax(20rem,auto)] sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, i) => (
            <BentoGridItem
              key={i}
              title={item.title}
              description={item.description}
              header={item.header}
              className={cn("[&>p:text-lg]", item.className)}
              icon={item.icon}
            />
          ))}
        </BentoGrid>
      </section>
    </>
  );
}

const TechList = ({ heading, items }: { heading: string; items: string[] }) => {
  return (
    <section className="p-1">
      <h1 className="font-bold text-center bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400 bg-opacity-50 text-lg">
        {heading}
      </h1>
      <p className="my-1 text-base text-neutral-400">Technologies:</p>
      <ul className="list-disc space-y-1 pl-5 text-sm text-neutral-400">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
};

const SkeletonOne = () => (
  <TechList
    heading="Part 1"
    items={[
      "HTML, CSS, JS",
      "React, Redux, Zustand",
      "Typescript",
      "Python, c++, JAVA - basics",
      "MongoDB, PostgresQL, MySql",
      "Zod for input validation",
      "Mono Repo, Turbo Repo",
      "Docker",
      "Cloudflare Workers",
    ]}
  />
);

const SkeletonTwo = () => (
  <TechList
    heading="Part 2"
    items={[
      "Next JS",
      "Tailwind CSS, Bootstrap",
      "UI - Aceternity, ShadCN, Flowbite",
      "Websockets",
      "Redis, Pubsubs, CI/CD",
      "Open API",
      "Web RTC, GRPC",
      "kubernetes, Kafka",
      "Zapier",
    ]}
  />
);

const SkeletonThree = () => {
  return (
    <div className="flex min-h-[12rem] flex-1 items-center justify-center bg-transparent dark:bg-transparent ">
      <Globe />
    </div>
  );
};

const SkeletonFour = () => {
  const first = {
    initial: {
      x: 8,
      rotate: -5,
    },
    hover: {
      x: 0,
      rotate: 0,
    },
  };
  const second = {
    initial: {
      x: -8,
      rotate: 5,
    },
    hover: {
      x: 0,
      rotate: 0,
    },
  };
  return (
    <motion.div
      initial="initial"
      animate="animate"
      whileHover="hover"
      className="flex flex-1 w-full h-full min-h-[6rem] dark:bg-dot-white/[0.2] bg-dot-black/[0.2] flex-row space-x-2"
    >
      <motion.div
        variants={first}
        className="w-1/3 min-w-0 rounded-2xl p-1.5 sm:p-4 bg-black border-white/[0.1] border  flex flex-col items-center justify-center"
      >
        <img
          src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTzkRhv626uQIvdYA4chtARycRIOP_aV1-2kNlFfy3KMnPOt74dmkxsRhEgTAujj9k7vYo&usqp=CAU"
          alt="avatar"
          height="100"
          width="100"
          className="rounded-full h-10 w-10 shrink-0 object-cover"
        />
        <p className="sm:text-sm text-[10px] leading-tight sm:leading-5 text-center font-semibold text-neutral-400 mt-4">
          The only relationship drama you need
        </p>
        <p className="border border-red-500 bg-red-900/20 text-red-600 text-[10px] sm:text-xs rounded-full px-1 sm:px-2 py-0.5 mt-4">
          PostgreSQL
        </p>
      </motion.div>
      <motion.div className="relative z-20 w-1/3 min-w-0 border rounded-2xl p-1.5 sm:p-4 bg-black border-white/[0.1]  flex flex-col items-center justify-center">
        <img
          src="https://www.drupal.org/files/project-images/screenshot_361.png"
          alt="avatar"
          height="100"
          width="100"
          className="rounded-full h-10 w-10 shrink-0 object-cover"
        />
        <p className="sm:text-sm text-[10px] leading-tight sm:leading-5 text-center font-semibold text-neutral-400 mt-4">
          Because writing CSS should be breezy
        </p>
        <p className="border border-green-500 bg-green-900/20 text-green-600 text-[10px] sm:text-xs rounded-full px-1 sm:px-2 py-0.5 mt-4">
          Tailwind
        </p>
      </motion.div>
      <motion.div
        variants={second}
        className="w-1/3 min-w-0 rounded-2xl p-1.5 sm:p-4 bg-black border-white/[0.1] border flex flex-col items-center justify-center"
      >
        <IconBrandReact className="h-10 w-10 shrink-0 text-cyan-400" />
        <p className="sm:text-sm text-[10px] leading-tight sm:leading-5 text-center font-semibold text-neutral-400 mt-4">
          Re-rendering made dramatic
        </p>
        <p className="border border-orange-500 bg-orange-900/20 text-orange-600 text-[10px] sm:text-xs rounded-full px-1 sm:px-2 py-0.5 mt-4">
          React
        </p>
      </motion.div>
    </motion.div>
  );
};

const SkeletonFive = () => {
  const variants = {
    initial: {
      x: 0,
    },
    animate: {
      x: 10,
      rotate: 5,
      transition: {
        duration: 0.2,
      },
    },
  };
  const variantsSecond = {
    initial: {
      x: 0,
    },
    animate: {
      x: -10,
      rotate: -5,
      transition: {
        duration: 0.2,
      },
    },
  };

  return (
    <motion.div
      initial="initial"
      whileHover="animate"
      className="flex flex-1 w-full h-full min-h-[6rem] dark:bg-dot-white/[0.2] bg-dot-black/[0.2] flex-col space-y-2"
    >
      <motion.div
        variants={variants}
        className="flex flex-row rounded-2xl border border-white/[0.2] p-2  items-start space-x-2 bg-black"
      >
        <img
          src="https://i0.wp.com/mkaion.com/wp-content/uploads/2017/07/shutterstock_128647328.jpg"
          alt="avatar"
          height="100"
          width="100"
          className="rounded-full h-10 w-10 shrink-0 object-cover"
        />
        <p className="text-xs text-neutral-400">
          What’s your tech stack, and what technologies have you been working
          with lately?
        </p>
      </motion.div>
      <motion.div
        variants={variantsSecond}
        className="flex flex-row rounded-full border border-white/[0.2] p-2 items-center justify-end space-x-2 w-3/4 ml-auto bg-black"
      >
        <p className="text-xs text-neutral-400">Secret Sauce 😉</p>
        <div className="h-6 w-6 rounded-full bg-gradient-to-r from-pink-500 to-violet-500 shrink-0" />
      </motion.div>
    </motion.div>
  );
};

const items = [
  {
    header: <SkeletonOne />,
    className: "md:col-span-1",
  },
  {
    header: <SkeletonTwo />,
    className: "md:col-span-1",
  },
  {
    title: "Based in India",
    description: (
      <span className="text-sm  text-neutral-400">
        You can hire me from anywhere around the world to work remotely.
      </span>
    ),
    header: <SkeletonThree />,
    className: "md:col-span-1",
    icon: <IconSignature className="h-4 w-4 text-neutral-400" />,
  },
  {
    title: "Recommendation",
    description: (
      <span className="text-sm text-neutral-400">
        JS, TS, React, Vite, Tailwind, Zustand—speed meets style!
      </span>
    ),
    header: <SkeletonFour />,
    className: "sm:col-span-2",
    icon: <IconTableColumn className="h-4 w-4 text-neutral-400" />,
  },

  {
    title: "Do you know ?",
    description: (
      <span className="text-sm  text-neutral-400">
        I process, create, and make the magic happen.
      </span>
    ),
    header: <SkeletonFive />,
    className: "md:col-span-1",
    icon: <IconBoxAlignRightFilled className="h-4 w-4 text-neutral-400" />,
  },
];
