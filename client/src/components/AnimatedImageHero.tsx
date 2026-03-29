import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform, useMotionTemplate } from 'framer-motion';
import { ArrowRight, Shield, Clock, Star, Play, Rocket } from 'lucide-react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { getParallaxMedia, Media } from '../services/mediaService';
import DecryptedText from './DecryptedText';

gsap.registerPlugin(ScrollTrigger);

export const AnimatedImageHero = () => {
  const [parallaxMedia, setParallaxMedia] = useState<Media[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchMedia = async () => {
      try {
        const parallax = await getParallaxMedia();
        if (parallax.length > 0) setParallaxMedia(parallax);
      } catch (error) {
        console.log('Using fallback media');
      }
    };
    fetchMedia();
  }, []);

  // Three.js particle background setup (Fixed truncation)
  useEffect(() => {
    if (!canvasRef.current || !heroRef.current) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ 
      canvas: canvasRef.current, 
      alpha: true,
      antialias: true 
    });

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    camera.position.z = 5;

    // Create subtle particles
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 700;
    const posArray = new Float32Array(particlesCount * 3);
    
    for(let i = 0; i < particlesCount * 3; i++) {
        posArray[i] = (Math.random() - 0.5) * 10;
    }
    
    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const material = new THREE.PointsMaterial({
        size: 0.005,
        color: 0x4f46e5, // Indigo 600
        transparent: true,
        opacity: 0.8
    });
    
    const particlesMesh = new THREE.Points(particlesGeometry, material);
    scene.add(particlesMesh);

    let animationFrameId: number;
    const animate = () => {
        animationFrameId = requestAnimationFrame(animate);
        particlesMesh.rotation.y += 0.001;
        particlesMesh.rotation.x += 0.0005;
        renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    };
    
    window.addEventListener('resize', handleResize);
    
    return () => {
        window.removeEventListener('resize', handleResize);
        cancelAnimationFrame(animationFrameId);
        renderer.dispose();
        scene.clear();
    };
  }, []);

  return (
    <div ref={heroRef} className="relative min-h-screen flex items-center justify-center overflow-hidden bg-white dark:bg-slate-900 border-b border-gray-100 dark:border-slate-800">
      
      {/* Absolute Absolute Canvas for Particles */}
      <canvas ref={canvasRef} className="absolute inset-0 z-0 pointer-events-none opacity-30 dark:opacity-50" />
      
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 text-center md:text-left flex flex-col md:flex-row items-center gap-12">
        
        {/* Left Content */}
        <div className="flex-1 space-y-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-100 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 font-medium text-sm"
          >
            <Rocket className="w-4 h-4" /> V2 Enterprise Released
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl md:text-7xl font-extrabold text-gray-900 dark:text-white tracking-tight"
          >
            <DecryptedText text="Elevate" animateOn="view" speed={100} /> Your <br className="hidden md:block"/> 
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">Tech Hiring</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl"
          >
            Automate evaluating, parsing, and ranking engineering talent instantly with scalable AI. Find the perfect fit without the busywork.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start"
          >
            <Link to="/login" className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 dark:shadow-indigo-900/20">
              Start Scaling <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/admin" className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-white dark:bg-slate-800 text-gray-900 dark:text-white border border-gray-200 dark:border-slate-700 font-bold hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
              <Shield className="w-5 h-5 text-gray-400" /> Admin Portal
            </Link>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="pt-8 flex items-center justify-center md:justify-start gap-8 border-t border-gray-100 dark:border-slate-800 text-sm text-gray-500 dark:text-gray-400 font-medium"
          >
            <span className="flex items-center gap-2"><Star className="w-4 h-4 text-emerald-500" /> Free Open-Source Core</span>
            <span className="flex items-center gap-2"><Clock className="w-4 h-4 text-blue-500" /> Setup in Minutes</span>
          </motion.div>
        </div>
        
        {/* Right Floating Media */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, rotate: -2 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 0.8, type: "spring" }}
          className="flex-1 w-full relative max-w-lg"
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/20 to-purple-500/20 rounded-3xl blur-3xl transform -z-10 rotate-6" />
          <div className="rounded-2xl overflow-hidden shadow-2xl border border-white/20 bg-slate-100 dark:bg-slate-800 aspect-video relative flex items-center justify-center">
            {parallaxMedia.length > 0 ? (
                <img src={(parallaxMedia[0] as any).url || (parallaxMedia[0] as any).src || ''} alt="Platform Hero" className="w-full h-full object-cover" />
            ) : (
                <div className="p-12 text-center text-gray-400 dark:text-gray-500 flex flex-col items-center">
                  <Play className="w-16 h-16 mb-4 opacity-50" />
                  <p>Product Demonstration Video</p>
                </div>
            )}
            
            {/* Floating Metric Widget */}
            <div className="absolute -bottom-6 -left-6 bg-white dark:bg-slate-800 rounded-xl p-4 shadow-xl border border-gray-100 dark:border-slate-700 flex items-center gap-4">
               <div className="w-12 h-12 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex flex-col items-center justify-center">
                 <span className="text-xl font-bold text-indigo-600 dark:text-indigo-400">#1</span>
               </div>
               <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold tracking-wider">Top Talent</p>
                  <p className="text-lg font-bold text-gray-900 dark:text-white">Automatically Sourced</p>
               </div>
            </div>
            
          </div>
        </motion.div>
        
      </div>
    </div>
  );
};