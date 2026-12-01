import {
  IconBrandGithub,
  IconBrandGoogle,
  IconBrandInstagram,
  IconBrandOnlyfans,
} from "@tabler/icons-react";
import React from "react";
import Link from "next/link";

export default function Footer() {
  return (
    <>
      <footer className=" rounded-lg shadow-sm bg-black">
        <div className="w-full mx-auto max-w-7xl px-5 py-6 md:px-10 flex flex-col md:flex-row items-center justify-center md:justify-between gap-4">
          <div className="flex md:hidden gap-5 items-center justify-center">
            <a href="https://github.com/sumitsabarwal789?tab=repositories">
              <IconBrandGithub className="h-6 w-6 text-neutral-400 hover:scale-110 hover:text-slate-600" />
            </a>
            <a href="https://www.instagram.com/_sumit_sabarwal_?igsh=eTF5YzN3ZGx5MnY%3D&utm_source=qr">
              <IconBrandInstagram className="h-6 w-6 text-neutral-400 hover:scale-110 hover:text-slate-600" />
            </a>
            <a href="https://github.com/sumitsabarwal789?tab=repositories">
              <IconBrandGoogle className="h-6 w-6 text-neutral-400 hover:scale-110 hover:text-slate-600" />
            </a>
            <a href="https://github.com/sumitsabarwal789?tab=repositories">
              <IconBrandOnlyfans className="h-6 w-6 text-neutral-400 hover:scale-110 hover:text-slate-600" />
            </a>
          </div>
          <div className="text-base text-center text-neutral-400">
            © 2025{" "}
            <a href="https://flowbite.com/" className="hover:underline">
              SumitSingh™
            </a>
            . All Rights Reserved.
          </div>
          <div className="hidden md:flex gap-5 items-center justify-center">
            <a href="https://github.com/sumitsabarwal789?tab=repositories">
              <IconBrandGithub className="h-6 w-6 text-neutral-400 hover:scale-110 hover:text-slate-600" />
            </a>
            <a href="https://www.instagram.com/_sumit_sabarwal_?igsh=eTF5YzN3ZGx5MnY%3D&utm_source=qr">
              <IconBrandInstagram className="h-6 w-6 text-neutral-400 hover:scale-110 hover:text-slate-600" />
            </a>
            <a href="https://sumitsabarwal7@gmail.com">
              <IconBrandGoogle className="h-6 w-6 text-neutral-400 hover:scale-110 hover:text-slate-600" />
            </a>
            <Link href={"/onlyf"}>
              <IconBrandOnlyfans className="h-6 w-6 text-neutral-400 hover:scale-110 hover:text-slate-600" />
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
