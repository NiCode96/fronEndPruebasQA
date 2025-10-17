"use client";
import { Michroma } from "next/font/google";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

const michroma = Michroma({
  weight: "400",
  subsets: ["latin"],
});

export default function DashboardHome() {
  const router = useRouter();

  useEffect(() => {
    const usuario = localStorage.getItem("usuario");
    if (!usuario) {
      router.push("/login");
    }
  }, [router]);

  return (
    <div>
      <div className="bg-[url('/medify.png')] bg-cover bg-center h-screen w-full flex flex-col items-center justify-center ">
        <h1 className={`${michroma.className} flex justify-items-center text-base md:text-7xl font-black tracking-wide text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.8)] mt-8`}>
          Medify
        </h1>
        <h2 className={`${michroma.className} text-base md:text-2xl font-black tracking-wide text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]`}>
          Clinica en la Nube
        </h2>
      </div>
    </div>
  );
}