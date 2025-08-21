import React, { useState, useEffect, useRef, useCallback } from 'react';

const GAME_WIDTH = 500;
const GAME_HEIGHT = 300;
const KNIFE_WIDTH = 10;
const KNIFE_HEIGHT = 40;
const TARGET_RADIUS = 20;
const GRAVITY = 0.2;

interface Vector {
    x: number;
    y: number;
}

const KnifeThrowGame: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [knife, setKnife] = useState<{ pos: Vector; vel: Vector; angle: number; isThrown: boolean }>({
        pos: { x: 30, y: GAME_HEIGHT / 2 },
        vel: { x: 0, y: 0 },
        angle: 0,
        isThrown: false,
    });
    const [target, setTarget] = useState<Vector>({ x: GAME_WIDTH - 50, y: GAME_HEIGHT / 2 });
    const [score, setScore] = useState(0);
    const [isAiming, setIsAiming] = useState(false);
    const [aimStart, setAimStart] = useState<Vector | null>(null);
    const [aimEnd, setAimEnd] = useState<Vector | null>(null);
    const frameId = useRef<number | null>(null);

    const resetKnife = useCallback(() => {
        setKnife({
            pos: { x: 30, y: GAME_HEIGHT / 2 },
            vel: { x: 0, y: 0 },
            angle: 0,
            isThrown: false,
        });
    }, []);
    
    const resetTarget = useCallback(() => {
        setTarget({
            x: GAME_WIDTH * 0.6 + Math.random() * (GAME_WIDTH * 0.4 - TARGET_RADIUS * 2),
            y: TARGET_RADIUS + Math.random() * (GAME_HEIGHT - TARGET_RADIUS * 2),
        });
    }, []);

    const handleMouseDown = (e: React.MouseEvent) => {
        if (knife.isThrown) return;
        const rect = canvasRef.current!.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        setIsAiming(true);
        setAimStart({ x, y });
        setAimEnd({ x, y });
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isAiming || knife.isThrown) return;
        const rect = canvasRef.current!.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        setAimEnd({ x, y });
    };

    const handleMouseUp = () => {
        if (!isAiming || !aimStart || !aimEnd || knife.isThrown) return;
        
        // Invert direction for slingshot effect
        const dx = aimStart.x - aimEnd.x;
        const dy = aimStart.y - aimEnd.y;
        
        const distance = Math.sqrt(dx * dx + dy * dy);
        const maxPullDistance = 120; // Max drag distance in pixels
        const cappedDistance = Math.min(distance, maxPullDistance);
        
        const angle = Math.atan2(dy, dx);
        
        // Scale velocity based on pull distance
        const throwPowerMultiplier = 0.15;
        const velX = Math.cos(angle) * cappedDistance * throwPowerMultiplier;
        const velY = Math.sin(angle) * cappedDistance * throwPowerMultiplier;
        
        setKnife(prev => ({
            ...prev,
            isThrown: true,
            vel: { x: velX, y: velY }
        }));

        setIsAiming(false);
        setAimStart(null);
        setAimEnd(null);
    };

    const gameLoop = useCallback(() => {
        const ctx = canvasRef.current?.getContext('2d');
        if (!ctx) return;

        ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        ctx.fillStyle = '#e0f2fe'; // sky-100
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        
        // Draw Target
        ctx.fillStyle = '#ef4444'; // red-500
        ctx.beginPath();
        ctx.arc(target.x, target.y, TARGET_RADIUS, 0, 2 * Math.PI);
        ctx.fill();
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(target.x, target.y, TARGET_RADIUS * 0.6, 0, 2 * Math.PI);
        ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(target.x, target.y, TARGET_RADIUS * 0.3, 0, 2 * Math.PI);
        ctx.fill();
        
        // Update and Draw Knife
        if (knife.isThrown) {
            setKnife(prevKnife => {
                const newVel = { x: prevKnife.vel.x, y: prevKnife.vel.y + GRAVITY };
                const newPos = { x: prevKnife.pos.x + newVel.x, y: prevKnife.pos.y + newVel.y };
                const newAngle = Math.atan2(newVel.y, newVel.x) + Math.PI / 2;
                
                const updatedKnife = { pos: newPos, vel: newVel, angle: newAngle, isThrown: true };

                // Check for target hit
                const dist = Math.sqrt(Math.pow(updatedKnife.pos.x - target.x, 2) + Math.pow(updatedKnife.pos.y - target.y, 2));
                if (dist < TARGET_RADIUS + KNIFE_HEIGHT / 4) { // check tip collision
                    setScore(s => s + 1);
                    resetTarget();
                    resetKnife();
                    return prevKnife; // Avoid update flicker on reset
                }

                // Check if out of bounds
                if (updatedKnife.pos.y > GAME_HEIGHT + 50 || updatedKnife.pos.x < -50 || updatedKnife.pos.x > GAME_WIDTH + 50) {
                    resetKnife();
                    return prevKnife;
                }
                return updatedKnife;
            });
        }
        
        ctx.save();
        ctx.translate(knife.pos.x, knife.pos.y);
        ctx.rotate(knife.angle);
        
        // Knife body
        ctx.fillStyle = '#C0C0C0'; // Silver
        ctx.beginPath();
        ctx.moveTo(0, -KNIFE_HEIGHT / 2);
        ctx.lineTo(-KNIFE_WIDTH / 2, KNIFE_HEIGHT / 2 - 10);
        ctx.lineTo(KNIFE_WIDTH / 2, KNIFE_HEIGHT / 2 - 10);
        ctx.closePath();
        ctx.fill();

        // Knife handle
        ctx.fillStyle = '#8B4513'; // SaddleBrown
        ctx.fillRect(-KNIFE_WIDTH / 2, KNIFE_HEIGHT / 2 - 10, KNIFE_WIDTH, 10);
        
        ctx.restore();
        
        // Draw Aiming Line
        if (isAiming && aimStart && aimEnd) {
             // Invert direction for slingshot effect
            const dx = aimStart.x - aimEnd.x;
            const dy = aimStart.y - aimEnd.y;

            const distance = Math.sqrt(dx * dx + dy * dy);
            const maxPullDistance = 120;
            const cappedDistance = Math.min(distance, maxPullDistance);

            const angle = Math.atan2(dy, dx);
            const lineEndX = knife.pos.x + Math.cos(angle) * cappedDistance;
            const lineEndY = knife.pos.y + Math.sin(angle) * cappedDistance;

            ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.setLineDash([5, 5]);
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(knife.pos.x, knife.pos.y);
            ctx.lineTo(lineEndX, lineEndY);
            ctx.stroke();
            ctx.setLineDash([]);
        }
        
        // Draw Score
        ctx.fillStyle = '#333';
        ctx.font = '16px "Inter", sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(`Score: ${score}`, GAME_WIDTH - 10, 20);
        
        frameId.current = requestAnimationFrame(gameLoop);
    }, [knife, target, score, isAiming, aimStart, aimEnd, resetKnife, resetTarget]);

    useEffect(() => {
        frameId.current = requestAnimationFrame(gameLoop);
        return () => {
            if (frameId.current) {
                cancelAnimationFrame(frameId.current);
            }
        };
    }, [gameLoop]);

    return (
        <div className="flex flex-col items-center justify-center" style={{ touchAction: 'none' }}>
            <canvas
                ref={canvasRef}
                width={GAME_WIDTH}
                height={GAME_HEIGHT}
                className="rounded cursor-crosshair border border-gray-300"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
            />
        </div>
    );
};

export default KnifeThrowGame;