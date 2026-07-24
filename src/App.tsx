
import { useEffect, useRef } from "react";
import { ArrowLeft, Box } from "lucide-react";

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", handleResize);

    let rotX = 0;
    let rotY = 0;
    let rotZ = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#09090b";
      ctx.fillRect(0, 0, width, height);

      rotX += 0.008;
      rotY += 0.006;
      rotZ += 0.004;

      const R = Math.min(width, height) * 0.22; // Promień zewnętrzny torusa
      const r = Math.min(width, height) * 0.09; // Promień przekroju
      const cx = width / 2;
      const cy = height / 2;

      const uSteps = 24;
      const vSteps = 16;

      // Wyliczanie siatki wektorów 3D
      const grid: { px: number; py: number; z: number }[][] = [];

      for (let i = 0; i < uSteps; i++) {
        const u = (i / uSteps) * Math.PI * 2;
        const row: { px: number; py: number; z: number }[] = [];

        for (let j = 0; j < vSteps; j++) {
          const v = (j / vSteps) * Math.PI * 2;

          // Równanie parametryczne torusa 3D
          let x0 = (R + r * Math.cos(v)) * Math.cos(u);
          let y0 = (R + r * Math.cos(v)) * Math.sin(u);
          let z0 = r * Math.sin(v);

          // Rotacja X
          let y1 = y0 * Math.cos(rotX) - z0 * Math.sin(rotX);
          let z1 = y0 * Math.sin(rotX) + z0 * Math.cos(rotX);

          // Rotacja Y
          let x2 = x0 * Math.cos(rotY) + z1 * Math.sin(rotY);
          let z2 = -x0 * Math.sin(rotY) + z1 * Math.cos(rotY);

          // Rotacja Z
          let x3 = x2 * Math.cos(rotZ) - y1 * Math.sin(rotZ);
          let y3 = x2 * Math.sin(rotZ) + y1 * Math.cos(rotZ);

          // Projekcja 3D do 2D (Perspektywa)
          const fov = 450;
          const perspective = fov / (fov + z2);
          const px = cx + x3 * perspective;
          const py = cy + y3 * perspective;

          row.push({ px, py, z: z2 });
        }
        grid.push(row);
      }

      // Rysowanie elastycznej siatki drucianej (Wireframe Geometry)
      for (let i = 0; i < uSteps; i++) {
        for (let j = 0; j < vSteps; j++) {
          const p1 = grid[i][j];
          const p2 = grid[(i + 1) % uSteps][j];
          const p3 = grid[i][(j + 1) % vSteps];

          // Glębia Z i gradienty kolorów
          const depthAlpha = Math.max(0.15, Math.min(0.9, (p1.z + R) / (2 * R)));

          // Rysowanie południków i równoleżników
          ctx.beginPath();
          ctx.moveTo(p1.px, p1.py);
          ctx.lineTo(p2.px, p2.py);
          ctx.strokeStyle = "#34d399";
          ctx.lineWidth = 1.2;
          ctx.globalAlpha = depthAlpha * 0.7;
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(p1.px, p1.py);
          ctx.lineTo(p3.px, p3.py);
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 1;
          ctx.globalAlpha = depthAlpha * 0.5;
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="relative min-h-[calc(100dvh-72px)] w-full overflow-hidden bg-[#09090b]">
      <div className="absolute top-4 left-4 z-10 sm:top-6 sm:left-6">
        <a href="#" className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-black/40 px-3.5 py-1.5 text-xs sm:px-4 sm:py-2 sm:text-sm text-text-secondary backdrop-blur-md transition-colors hover:border-accent/40 hover:text-text-primary">
          <ArrowLeft size={16} /> Powrót do projektów
        </a>
      </div>

      <div className="pointer-events-none absolute bottom-4 sm:bottom-12 left-1/2 z-10 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 text-center px-4">
        <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/15 px-3 py-1 text-emerald-400 mb-2">
          <Box size={16} />
          <span className="text-xs sm:text-sm font-semibold">Generative 3D Mesh Engine</span>
        </div>
        <h1 className="text-xl font-bold text-text-primary sm:text-3xl">
          Hiperboliczny Torus 3D
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-text-secondary">
          Złożona rotacja geometrycznego torusa 3D z projekcją perspektywiczną i cieniowaniem głębi.
        </p>
      </div>

      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
