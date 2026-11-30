"use client";
import {useState} from "react";
export default function MotionToggle(){const [reduced,setReduced]=useState(false);function toggle(){const next=!reduced;setReduced(next);document.documentElement.classList.toggle("reduce-motion",next);}return <button className="motion-button" type="button" aria-pressed={reduced} onClick={toggle} title="Reduce or restore interface animations">Motion: {reduced?"reduced":"system"}</button>}
