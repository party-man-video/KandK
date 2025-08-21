import React, { useState, useEffect, useRef, useCallback } from 'react';

const GAME_WIDTH = 500;
const GAME_HEIGHT = 200;
const HORSE_WIDTH = 40;
const HORSE_HEIGHT = 40;
const GROUND_Y = GAME_HEIGHT - 30;
const JUMP_VELOCITY = -10;
const GRAVITY = 0.5;
const OBSTACLE_WIDTH = 20;
const OBSTACLE_HEIGHT = 40;
const OBSTACLE_SPEED = 4;

const HorseRunnerGame: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [horseY, setHorseY] = useState(GROUND_Y - HORSE_HEIGHT);
    const [horseVelY, setHorseVelY] = useState(0);
    const [obstacles, setObstacles] = useState<{ x: number; width: number; height: number }[]>([]);
    const [score, setScore] = useState(0);
    const [gameOver, setGameOver] = useState(false);
    const [gameStarted, setGameStarted] = useState(false);
    const frameId = useRef<number | null>(null);
    const obstacleTimer = useRef<number>(0);

    const resetGame = useCallback(() => {
        setHorseY(GROUND_Y - HORSE_HEIGHT);
        setHorseVelY(0);
        setObstacles([{ x: GAME_WIDTH, width: OBSTACLE_WIDTH, height: OBSTACLE_HEIGHT }]);
        setScore(0);
        setGameOver(false);
        setGameStarted(true);
        obstacleTimer.current = 0;
    }, []);

    const jump = useCallback(() => {
        if (!gameOver && horseY >= GROUND_Y - HORSE_HEIGHT) {
            setHorseVelY(JUMP_VELOCITY);
        }
    }, [gameOver, horseY]);
    
    useEffect(() => {
        const handleKeyPress = (e: KeyboardEvent) => {
            if (e.code === 'Space' || e.key === ' ') {
                e.preventDefault();
                if (!gameStarted || gameOver) {
                    resetGame();
                } else {
                    jump();
                }
            }
        };
        
        const handleClick = () => {
            if (!gameStarted || gameOver) {
                resetGame();
            } else {
                jump();
            }
        };

        window.addEventListener('keydown', handleKeyPress);
        const canvas = canvasRef.current;
        canvas?.addEventListener('click', handleClick);

        return () => {
            window.removeEventListener('keydown', handleKeyPress);
            canvas?.removeEventListener('click', handleClick);
        };
    }, [jump, gameOver, resetGame, gameStarted]);

    const gameLoop = useCallback(() => {
        if (gameOver || !gameStarted) return;
        
        // Use functional updates to prevent stale state issues in requestAnimationFrame
        setHorseY(prevY => {
            let newVelY = horseVelY + GRAVITY;
            let newHorseY = prevY + newVelY;
            if (newHorseY >= GROUND_Y - HORSE_HEIGHT) {
                newHorseY = GROUND_Y - HORSE_HEIGHT;
                newVelY = 0;
            }
            setHorseVelY(newVelY);
            return newHorseY;
        });

        setObstacles(prevObstacles => {
            let passedObstacle = false;
            let newObstacles = prevObstacles.map(obs => ({ ...obs, x: obs.x - OBSTACLE_SPEED })).filter(obs => obs.x > -obs.width);
            
            if (prevObstacles.length > 0 && prevObstacles[0].x < 50 - OBSTACLE_WIDTH && newObstacles.every(obs => obs.x > 50)) {
                passedObstacle = true;
            }

            obstacleTimer.current++;
            if (obstacleTimer.current > 60 && Math.random() < 0.02) {
                 if (newObstacles.length === 0 || newObstacles[newObstacles.length - 1].x < GAME_WIDTH - 200) {
                    newObstacles.push({ x: GAME_WIDTH, width: OBSTACLE_WIDTH, height: OBSTACLE_HEIGHT + (Math.random() * 20 - 10) });
                    obstacleTimer.current = 0;
                }
            }
            
            if(passedObstacle) {
                setScore(s => s + 1);
            }
            return newObstacles;
        });
        
        frameId.current = requestAnimationFrame(gameLoop);
    }, [gameOver, gameStarted, horseVelY]);

    useEffect(() => {
        if (!gameStarted || gameOver) return;
        
        const horseRect = { x: 50, y: horseY, width: HORSE_WIDTH, height: HORSE_HEIGHT };
        for (const obs of obstacles) {
            const obsRect = { x: obs.x, y: GROUND_Y - obs.height, width: obs.width, height: obs.height };
            if (
                horseRect.x < obsRect.x + obsRect.width &&
                horseRect.x + horseRect.width > obsRect.x &&
                horseRect.y < obsRect.y + obsRect.height &&
                horseRect.y + horseRect.height > obsRect.y
            ) {
                setGameOver(true);
                return;
            }
        }

        const canvas = canvasRef.current;
        if (canvas) {
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
                ctx.fillStyle = '#f6f6f6';
                ctx.fillRect(0,0, GAME_WIDTH, GAME_HEIGHT);

                // Draw Ground
                ctx.fillStyle = '#666';
                ctx.fillRect(0, GROUND_Y, GAME_WIDTH, 2);

                // Draw Horse (using emoji for simplicity)
                ctx.save();
                ctx.scale(-1, 1);
                ctx.font = `${HORSE_WIDTH}px serif`;
                ctx.textAlign = 'center';
                ctx.fillText('🐎', -(50 + HORSE_WIDTH / 2), horseY + HORSE_HEIGHT * 0.85);
                ctx.restore();

                // Draw Obstacles
                ctx.fillStyle = '#8B4513'; // SaddleBrown
                obstacles.forEach(obs => {
                    ctx.fillRect(obs.x, GROUND_Y - obs.height, obs.width, obs.height);
                });
                
                // Draw score
                ctx.fillStyle = '#333';
                ctx.font = '16px "Inter", sans-serif';
                ctx.textAlign = 'right';
                ctx.fillText(`Score: ${score}`, GAME_WIDTH - 10, 20);
            }
        }
    }, [horseY, obstacles, score, gameStarted, gameOver]);


    useEffect(() => {
        if(gameStarted && !gameOver) {
            frameId.current = requestAnimationFrame(gameLoop);
        }
        return () => {
            if (frameId.current) {
                cancelAnimationFrame(frameId.current);
            }
        };
    }, [gameLoop, gameStarted, gameOver]);

    return (
        <div className="flex flex-col items-center justify-center relative" style={{ touchAction: 'none' }}>
            <canvas
                ref={canvasRef}
                width={GAME_WIDTH}
                height={GAME_HEIGHT}
                className="rounded cursor-pointer border border-gray-300"
            />
            {!gameStarted && (
                <div className="absolute flex items-center justify-center bg-black/10" style={{ width: GAME_WIDTH, height: GAME_HEIGHT }}>
                    <div className="text-center text-gray-700">
                        <p className="font-semibold text-lg">Click or Press Space to Start</p>
                    </div>
                </div>
            )}
            {gameOver && (
                <div className="absolute flex items-center justify-center bg-black/50" style={{ width: GAME_WIDTH, height: GAME_HEIGHT }}>
                    <div className="text-center text-white p-4 rounded">
                        <p className="font-bold text-xl">Game Over!</p>
                        <p>Your Score: {score}</p>
                        <button onClick={resetGame} className="mt-2 text-sm font-semibold p-2 bg-white text-black rounded hover:bg-gray-200">
                            Restart
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default HorseRunnerGame;