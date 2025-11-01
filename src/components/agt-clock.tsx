"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function AgtClock() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [angle, setAngle] = useState(0);
  const [elapsedTime, setElapsedTime] = useState("00:00");
  const [lastCommand, setLastCommand] = useState("System Idle.");

  const animationFrameId = useRef<number | null>(null);
  const startTime = useRef<number | null>(null);

  const drawClockFace = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const radius = canvas.width / 2;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.translate(radius, radius);

    const bgGradient = ctx.createRadialGradient(radius * -0.4, radius * -0.4, 0, 0, 0, radius);
    bgGradient.addColorStop(0, "hsla(265, 89%, 66%, 0.12)");
    bgGradient.addColorStop(1, "transparent");
    ctx.fillStyle = bgGradient;
    ctx.fill();

    for (let i = 0; i < 60; i++) {
      const rot = (i * Math.PI) / 30;
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.moveTo(0, -radius + 10);
      const isFive = i % 5 === 0;
      ctx.lineTo(0, -radius + (isFive ? 20 : 15));
      ctx.strokeStyle = isFive ? "hsl(var(--primary))" : "hsl(var(--muted-foreground) / 0.3)";
      ctx.lineWidth = isFive ? 2 : 1.5;
      ctx.stroke();
      ctx.rotate(-rot);
    }
    
    ctx.font = '10px "Inter", sans-serif';
    ctx.fillStyle = "hsl(var(--muted-foreground))";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let n = 0; n < 12; n++) {
      const ang = (n * Math.PI) / 6;
      const x = Math.sin(ang) * (radius - 35);
      const y = -Math.cos(ang) * (radius - 35);
      ctx.fillText((n * 30).toString() + '°', x, y);
    }

    ctx.translate(-radius, -radius);
  }, []);

  useEffect(() => {
    drawClockFace();
    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [drawClockFace]);

  const stopMotion = useCallback(() => {
    if (animationFrameId.current) {
      cancelAnimationFrame(animationFrameId.current);
      animationFrameId.current = null;
    }
    startTime.current = null;
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const speakAndSetCommand = (text: string) => {
    setLastCommand(text);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.2;
      utterance.pitch = 1.1;
      utterance.lang = 'en-US';
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    }
  };

  const startJourney = (durationSeconds: number, journeyName: string, message: string) => {
    stopMotion();
    handleReset(false);
    speakAndSetCommand(message);
    startTime.current = Date.now();

    const loop = () => {
      if (!startTime.current) return;
      const elapsedMs = Date.now() - startTime.current;
      
      if (elapsedMs / 1000 > durationSeconds) {
        stopMotion();
        setAngle((durationSeconds * 6) % 360);
        speakAndSetCommand(`${journeyName} complete.`);
        return;
      }
      
      const elapsedSec = Math.floor(elapsedMs / 1000);
      setElapsedTime(`${String(Math.floor(elapsedSec / 60)).padStart(2, '0')}:${String(elapsedSec % 60).padStart(2, '0')}`);
      
      const currentAngle = (elapsedMs / 1000) * 6;
      setAngle(currentAngle);
      
      animationFrameId.current = requestAnimationFrame(loop);
    };
    loop();
  };

  const handleAutoFull = () => {
    startJourney(60, 'Full Circle', 'Automatic full circle initiated. One rotation in 60 seconds.');
  };

  const handleRunRitual = () => {
    startJourney(30, 'Ritual Journey', 'Ritual Journey initiated. Half rotation in 30 seconds.');
  };

  const handleStop = () => {
    stopMotion();
    speakAndSetCommand("Emergency stop engaged. Motion halted.");
  };

  const handleReset = (speak = true) => {
    stopMotion();
    setAngle(0);
    setElapsedTime("00:00");
    if(speak) speakAndSetCommand("System reset.");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full max-w-6xl">
      <Card className="lg:col-span-2 shadow-2xl">
        <CardHeader>
          <CardTitle className="font-headline">AGT Future of Beauty Plate — Time & Degree Clock</CardTitle>
          <CardDescription>
            The plate acts as both a clock (seconds) and degree circle (0°–360°). Rotation speed is synchronized for safe, one-minute full-circle intervals.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-8 pt-4">
          <div className="relative w-[360px] h-[360px] rounded-full border border-white/5 bg-black" style={{
            background: 'radial-gradient(circle at center, rgba(0,0,0,0.1), transparent 70%), linear-gradient(180deg, rgba(255,255,255,0.02), transparent)'
          }}>
            <canvas ref={canvasRef} width="360" height="360" className="absolute top-0 left-0" />
            <div 
              className="absolute w-1 h-[170px] left-1/2 -top-1/2 rounded-full origin-[50%_100%]"
              style={{
                background: 'linear-gradient(180deg, #ffd7f7, #ff88e6)',
                transform: `translateX(-50%) translateY(180px) rotate(${angle}deg)`,
                boxShadow: '0 0 10px #ff88e6',
              }}
            />
            <div 
              className="absolute w-7 h-7 rounded-full left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{
                background: 'linear-gradient(135deg, hsl(var(--primary-foreground)), hsl(var(--primary)))',
                boxShadow: '0 6px 18px hsla(var(--primary), 0.3)'
              }}
            />
          </div>
          <div className="flex flex-wrap justify-center gap-3 p-4">
            <Button onClick={handleAutoFull} size="lg">Auto Full Circle</Button>
            <Button onClick={handleRunRitual} size="lg" variant="secondary">Run Ritual Journey</Button>
            <Button variant="destructive" size="lg" onClick={handleStop}>Emergency Stop</Button>
            <Button variant="outline" size="lg" onClick={() => handleReset()}>Reset</Button>
          </div>
        </CardContent>
      </Card>
      
      <div className="lg:col-span-1 space-y-6">
        <Card className="shadow-2xl">
          <CardHeader>
            <CardTitle className="font-headline">System Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div>
              <strong>Current Angle:</strong> <span className="font-mono text-lg text-accent-foreground bg-accent/20 px-2 py-1 rounded-md">{angle.toFixed(0)}°</span>
            </div>
            <div>
              <strong>Elapsed Time:</strong> <span className="font-mono text-lg">{elapsedTime}</span>
            </div>
             <div>
              <strong>Last Command:</strong> 
              <p className="text-muted-foreground mt-1 italic">{lastCommand}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
