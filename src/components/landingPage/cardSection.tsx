"use client";

import Image from "next/image";
import React from "react";
import { CardBody, CardContainer, CardItem } from "../ui/3d-card";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface cardProps {
  img: string;
  heading: string;
  description: string;
  url: string;
  imgClassName?: string;
}

export function CardsSection({
  img,
  heading,
  description,
  url,
  imgClassName,
}: cardProps) {
  return (
    <CardContainer
      className="inter-var w-full max-w-[30rem] items-stretch"
      containerClassName="items-stretch"
    >
      <CardBody className="bg-black relative group/card  dark:hover:shadow-2xl dark:hover:shadow-emerald-500/[0.1] dark:bg-black dark:border-white/[0.2] border-black/[0.1] flex w-full h-auto flex-col rounded-xl p-6 border border-gray-600 ">
        <CardItem
          translateZ="50"
          className="text-xl font-bold  text-white hover:underline"
        >
          <a href={url || ""} target="_blank" rel="noopener noreferrer">
            {heading}
          </a>
        </CardItem>
        <CardItem
          as="p"
          translateZ="60"
          className="text-neutral-300 text-sm max-w-sm mt-2 flex-1 dark:text-neutral-300"
        >
          {description}
        </CardItem>
        <CardItem translateZ="100" className="w-full mt-4">
          <Image
            src={img}
            height="1000"
            width="1000"
            className={cn(
              "aspect-video w-full object-cover rounded-xl group-hover/card:shadow-xl",
              imgClassName
            )}
            alt={`${heading} preview`}
          />
        </CardItem>
        <div className="flex items-center justify-between pt-10">
          <CardItem
            translateZ={20}
            as={Link}
            href={url || ""}
            target="__blank"
            className="py-2 rounded-xl text-xs font-normal text-white"
          >
            Try now →
          </CardItem>
        </div>
      </CardBody>
    </CardContainer>
  );
}
