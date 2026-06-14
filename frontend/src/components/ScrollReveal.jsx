import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import './ScrollReveal.css';

gsap.registerPlugin(ScrollTrigger);

const ScrollReveal = ({
  children,
  baseOpacity = 0.1,
  baseRotation = 3,
  blurStrength = 4,
  containerClassName = "",
  textClassName = "",
  enableBlur = true
}) => {
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    gsap.fromTo(
      el,
      {
        opacity: baseOpacity,
        filter: enableBlur ? `blur(${blurStrength}px)` : 'none',
        rotationX: baseRotation,
        y: 20,
      },
      {
        opacity: 1,
        filter: 'blur(0px)',
        rotationX: 0,
        y: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 80%',
          end: 'bottom 50%',
          scrub: true,
        },
      }
    );

    return () => {
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, [baseOpacity, baseRotation, blurStrength, enableBlur]);

  return (
    <div ref={containerRef} className={`scroll-reveal-container ${containerClassName}`}>
      <div className={`scroll-reveal-text ${textClassName}`}>
        {children}
      </div>
    </div>
  );
};

export default ScrollReveal;
