
import { useEffect, useRef } from 'react';

export const Background3D = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    window.addEventListener('resize', resize);
    resize();

    // Stars
    const stars: { x: number; y: number; z: number; size: number }[] = [];
    const starCount = 200;
    
    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: (Math.random() - 0.5) * width * 2,
        y: (Math.random() - 0.5) * height * 2,
        z: Math.random() * width,
        size: Math.random() * 2
      });
    }

    const animate = () => {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);

      // Draw grid floor (retro synthwave style but white/grey)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
      ctx.lineWidth = 1;
      
      const time = Date.now() * 0.0005;
      
      // Moving grid
      ctx.beginPath();
      for (let i = 0; i < 20; i++) {
        // Horizontal lines moving down
        const y = (time * 100 + i * 100) % height;
        // Perspective effect
        const perspectiveY = height / 2 + (y / height) * (height / 2);
        
        ctx.moveTo(0, perspectiveY);
        ctx.lineTo(width, perspectiveY);
      }
      
      // Vertical lines
      for (let i = 0; i < 20; i++) {
        const x = (width / 20) * i;
        const centerX = width / 2;
        const dist = x - centerX;
        
        ctx.moveTo(centerX + dist * 0.1, height / 2);
        ctx.lineTo(x, height);
      }
      ctx.stroke();

      // Stars/Particles
      ctx.fillStyle = '#FFFFFF';
      for (const star of stars) {
        star.z -= 2; // Move towards camera
        
        if (star.z <= 0) {
          star.z = width;
          star.x = (Math.random() - 0.5) * width * 2;
          star.y = (Math.random() - 0.5) * height * 2;
        }

        const k = 128.0 / star.z;
        const px = star.x * k + width / 2;
        const py = star.y * k + height / 2;

        if (px >= 0 && px <= width && py >= 0 && py <= height) {
          const size = (1 - star.z / width) * 2;
          const alpha = (1 - star.z / width);
          
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(px, py, size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      requestAnimationFrame(animate);
    };

    const animationId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      className="fixed inset-0 z-[-1] pointer-events-none"
      style={{ background: '#000000' }}
    />
  );
};
