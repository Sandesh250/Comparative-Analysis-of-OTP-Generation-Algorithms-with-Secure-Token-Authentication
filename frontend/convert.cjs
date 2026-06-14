const fs = require('fs');

let html = fs.readFileSync('stitch_screen.html', 'utf8');

// Extract body contents, ignoring the <script> tags at the bottom
const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<script>/i);
if (!bodyMatch) {
  console.error("Could not find body content");
  process.exit(1);
}

let jsx = bodyMatch[1];

// Convert class to className
jsx = jsx.replace(/class=/g, 'className=');

// Fix inline styles: style="width: 95%" -> style={{ width: '95%' }}
jsx = jsx.replace(/style="([^"]+)"/g, (match, styleString) => {
  // Simple parser for standard styles in this file
  const obj = {};
  styleString.split(';').forEach(rule => {
    if (!rule.trim()) return;
    let [key, value] = rule.split(':');
    key = key.trim().replace(/-([a-z])/g, g => g[1].toUpperCase());
    value = value.trim();
    obj[key] = value;
  });
  return `style={${JSON.stringify(obj)}}`;
});

// Self-close img tags
jsx = jsx.replace(/<img([^>]*?)(?<!\/)>/g, '<img$1 />');

const output = `import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Lenis from 'lenis';
import './LandingPage.css';

export default function LandingPage() {
  const navigate = useNavigate();
  const decryptRef = useRef(null);

  useEffect(() => {
    // Lenis Smooth Scroll
    const lenis = new Lenis();
    let animationFrameId;
    function raf(time) {
      lenis.raf(time);
      animationFrameId = requestAnimationFrame(raf);
    }
    animationFrameId = requestAnimationFrame(raf);

    // ScrollStack Logic
    const container = document.getElementById('scroll-stack');
    const items = document.querySelectorAll('.scroll-stack-item');
    
    function updateStack() {
      if (!container || items.length === 0) return;
      const scrollY = window.scrollY;
      const containerTop = container.offsetTop;
      const viewportHeight = window.innerHeight;

      items.forEach((item, index) => {
        const itemScale = 0.03;
        const itemStackDistance = 40;
        const baseScale = 0.9;
        const scrollOffset = scrollY - containerTop;
        const activeIndex = Math.floor(scrollOffset / viewportHeight);
        
        if (index <= activeIndex) {
          const stackIndex = activeIndex - index;
          const scale = baseScale - (stackIndex * itemScale);
          const yOffset = stackIndex * itemStackDistance;
          const opacity = 1 - (stackIndex * 0.1);
          
          item.style.transform = \`scale(\${scale}) translateY(\${yOffset}px)\`;
          item.style.opacity = opacity;
          item.style.zIndex = index;
        } else {
          item.style.transform = \`scale(1) translateY(0px)\`;
          item.style.opacity = 1;
          item.style.zIndex = index;
        }
      });
    }

    if (container && items.length > 0) {
      container.style.height = \`\${(items.length - 1) * 100 + 100}vh\`;
      window.addEventListener('scroll', updateStack);
      updateStack();
    }

    return () => {
      window.removeEventListener('scroll', updateStack);
      cancelAnimationFrame(animationFrameId);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    // Scroll Reveal
    const observerOptions = { threshold: 0.1 };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, observerOptions);

    document.querySelectorAll('.scroll-reveal').forEach(el => {
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    // DecryptedText Effect Simulation
    const originalText = "Secure Authentication Reimagined";
    const chars = "ABCDEF0123456789!@#$%^&*()_+";
    let iteration = 0;
    let frameId;
    let timeoutId;
    
    function decrypt() {
      if (!decryptRef.current) return;
      decryptRef.current.innerText = originalText
        .split("")
        .map((char, index) => {
          if(index < iteration) return originalText[index];
          if(char === " ") return " ";
          return chars[Math.floor(Math.random() * chars.length)];
        })
        .join("");

      if(iteration < originalText.length) {
        iteration += 1/3;
        frameId = requestAnimationFrame(decrypt);
      }
    }
    timeoutId = setTimeout(decrypt, 500);
    
    return () => {
      clearTimeout(timeoutId);
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <div className="bg-surface font-body-md text-on-surface selection:bg-primary-fixed">
      ${jsx.replace(/id="decrypt-text"/, 'id="decrypt-text" ref={decryptRef}').replace(/href="#"/g, 'href="#" onClick={(e) => e.preventDefault()}')}
    </div>
  );
}
`;

fs.writeFileSync('src/pages/LandingPage.jsx', output);
console.log('Successfully wrote to LandingPage.jsx');
