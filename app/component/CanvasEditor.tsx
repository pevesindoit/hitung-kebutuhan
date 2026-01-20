'use client';
import React from 'react';
import { Stage, Layer, Line, Circle, Text } from 'react-konva';
import { usePlafonStore } from '@/app/function/usePlafonStore';

const CanvasEditor = () => {
    const { points, isClosed, addPoint, updatePoint, getOffsetPoints, ceilingType, edgeOffset, secondEdgeOffset } = usePlafonStore();
    const SCALE = 50; // 50 pixels = 1 meter
    const SNAP_THRESHOLD = 20; // Pixels to snap

    // Flatten points for Konva Line [x1, y1, x2, y2...]
    const flattenedPoints = points.flatMap(p => [p.x, p.y]);

    // Inner points calculation
    let innerPoints1: any[] = [];
    let innerPoints2: any[] = [];

    if (isClosed) {
        if (ceilingType === 'drop1' || ceilingType === 'drop2') {
            innerPoints1 = getOffsetPoints(edgeOffset);
        }
        if (ceilingType === 'drop2') {
            innerPoints2 = getOffsetPoints(edgeOffset + secondEdgeOffset);
        }
    }

    const flattenedInnerPoints1 = innerPoints1.flatMap(p => [p.x, p.y]);
    const flattenedInnerPoints2 = innerPoints2.flatMap(p => [p.x, p.y]);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const handleStageClick = (e: any) => {
        // Only add points if clicking on empty space and shape not closed
        const stage = e.target.getStage();
        const pos = stage.getPointerPosition();
        if (pos && !isClosed) {
            addPoint(pos.x, pos.y);
        }
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const handleDragMove = (e: any, index: number) => {
        let newX = e.target.x();
        let newY = e.target.y();

        // Snapping Logic
        const neighbors = [];
        // Previous point
        if (index > 0) neighbors.push(points[index - 1]);
        else if (isClosed) neighbors.push(points[points.length - 1]);

        // Next point
        if (index < points.length - 1) neighbors.push(points[index + 1]);
        else if (isClosed) neighbors.push(points[0]);

        neighbors.forEach(neighbor => {
            if (Math.abs(newX - neighbor.x) < SNAP_THRESHOLD) newX = neighbor.x;
            if (Math.abs(newY - neighbor.y) < SNAP_THRESHOLD) newY = neighbor.y;
        });

        // Update position immediately for smooth feedback
        e.target.x(newX);
        e.target.y(newY);

        updatePoint(index, newX, newY);
    };

    return (
        <div className="border-2 border-slate-200 rounded-lg overflow-hidden bg-white shadow-inner">
            <Stage
                width={800}
                height={600}
                onMouseDown={handleStageClick}
                className="cursor-crosshair bg-grid-pattern" // Custom class for grid bg
            >
                <Layer>
                    {/* Helper Text */}
                    {!isClosed && (
                        <Text text="Click to place corners. Click start point to close." x={20} y={20} fill="gray" />
                    )}

                    {/* The Shape Line */}
                    <Line
                        points={flattenedPoints}
                        stroke="#0ea5e9" // Sky blue
                        strokeWidth={4}
                        closed={isClosed}
                        fill={isClosed ? "rgba(14, 165, 233, 0.1)" : undefined}
                    />

                    {/* Drop 1 Line (Amber) */}
                    {isClosed && flattenedInnerPoints1.length > 0 && (
                        <Line
                            points={flattenedInnerPoints1}
                            stroke="#f59e0b" // Amber
                            strokeWidth={2}
                            dash={[10, 5]}
                            closed={true}
                            fill={ceilingType === 'drop2' ? "rgba(245, 158, 11, 0.05)" : "rgba(245, 158, 11, 0.1)"}
                        />
                    )}

                    {/* Drop 2 Line (Red/Orange) */}
                    {isClosed && flattenedInnerPoints2.length > 0 && (
                        <Line
                            points={flattenedInnerPoints2}
                            stroke="#ea580c" // Orange 600
                            strokeWidth={2}
                            dash={[5, 5]}
                            closed={true}
                            fill="rgba(234, 88, 12, 0.1)"
                        />
                    )}

                    {/* Length Labels */}
                    {points.map((point, i) => {
                        if (i === points.length - 1 && !isClosed) return null;

                        const nextPoint = points[(i + 1) % points.length];
                        const midX = (point.x + nextPoint.x) / 2;
                        const midY = (point.y + nextPoint.y) / 2;
                        const lengthPx = Math.hypot(nextPoint.x - point.x, nextPoint.y - point.y);
                        const lengthM = (lengthPx / SCALE).toFixed(2);

                        return (
                            <React.Fragment key={`label-${i}`}>
                                <Text
                                    x={midX}
                                    y={midY}
                                    text={`${lengthM}m`}
                                    fontSize={12}
                                    fill="#475569"
                                    align="center"
                                    verticalAlign="middle"
                                    offsetX={20} // Simple centering offset
                                    offsetY={10}
                                    fontStyle="bold"
                                />
                            </React.Fragment>
                        );
                    })}

                    {/* Drag Handles (Corners) */}
                    {points.map((point, i) => (
                        <Circle
                            key={i}
                            x={point.x}
                            y={point.y}
                            radius={6}
                            fill="white"
                            stroke="#0284c7"
                            strokeWidth={2}
                            draggable
                            onDragMove={(e) => handleDragMove(e, i)}
                            onMouseEnter={e => {
                                const container = e.target.getStage()?.container();
                                if (container) container.style.cursor = "move";
                            }}
                            onMouseLeave={e => {
                                const container = e.target.getStage()?.container();
                                if (container) container.style.cursor = "default";
                            }}
                        />
                    ))}
                </Layer>
            </Stage>
        </div>
    );
};

export default CanvasEditor;