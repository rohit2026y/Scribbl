
import React, { useEffect, useRef, useState } from 'react';
import { fabric } from 'fabric';
import Toolbar from './Toolbar';
import api from '../utils/api';

const Canvas = ({ socket, roomId }) => {
    const canvasRef = useRef(null);
    const [fabricCanvas, setFabricCanvas] = useState(null);
    const [activeTool, setActiveTool] = useState('pencil');
    const [color, setColor] = useState('#000000');
    const [lineWidth, setLineWidth] = useState(3);
    const processing = useRef(false);

    // Helper to save state
    const saveAndEmit = () => {
        if (!fabricCanvas || !socket || processing.current) return;
        const json = fabricCanvas.toJSON();
        console.log("[Frontend] Emitting canvas-change", json);
        socket.emit('canvas-change', { roomId, canvasState: json });
    };

    // Sync Brush properties
    useEffect(() => {
        if (!fabricCanvas) return;
        fabricCanvas.freeDrawingBrush.color = color;
        fabricCanvas.freeDrawingBrush.width = lineWidth;

        const activeObject = fabricCanvas.getActiveObject();
        if (activeObject) {
            activeObject.set({
                fill: activeTool !== 'pencil' && activeTool !== 'line' ? color : activeObject.fill,
                stroke: color,
                strokeWidth: lineWidth
            });
            fabricCanvas.requestRenderAll();
        }
    }, [color, lineWidth, fabricCanvas, activeTool]);

    // Initialize Fabric Canvas
    useEffect(() => {
        const canvas = new fabric.Canvas(canvasRef.current, {
            width: window.innerWidth,
            height: window.innerHeight,
            isDrawingMode: true,
            backgroundColor: 'white'
        });

        canvas.renderAll();
        setFabricCanvas(canvas);

        const handleResize = () => {
            canvas.setWidth(window.innerWidth);
            canvas.setHeight(window.innerHeight);
            canvas.renderAll();
        };

        window.addEventListener('resize', handleResize);

        // Fetch initial data
        if (roomId) {
            console.log("[Frontend] Fetching room data for:", roomId);
            api.get(`/rooms/${roomId}`).then(res => {
                const elements = res.data.elements || [];
                if (elements) {
                    try {
                        console.log("[Frontend] Loading JSON into Fabric:", elements);
                        processing.current = true;
                        canvas.loadFromJSON(elements, () => {
                            canvas.renderAll();
                            processing.current = false;
                        });
                    } catch (e) {
                        console.error("[Frontend] Error loading canvas", e);
                        processing.current = false;
                    }
                }
            }).catch(err => {
                console.error(err);
                processing.current = false;
            });
        }

        return () => {
            canvas.dispose();
            window.removeEventListener('resize', handleResize);
        }
    }, [roomId]);

    // Socket & Event Listeners
    useEffect(() => {
        if (!fabricCanvas || !socket) return;

        const handlePathCreated = () => { saveAndEmit(); };
        const handleObjectModified = () => { saveAndEmit(); };
        const handleObjectAdded = (e) => {
            if (!e.target.fromSocket && !processing.current) {
                console.log("Object added");
                saveAndEmit();
            }
        };

        fabricCanvas.on('path:created', handlePathCreated);
        fabricCanvas.on('object:modified', handleObjectModified);
        fabricCanvas.on('object:added', handleObjectAdded);

        socket.on('canvas-change', (remoteState) => {
            processing.current = true;
            fabricCanvas.loadFromJSON(remoteState, () => {
                fabricCanvas.renderAll();
                processing.current = false;
            });
        });

        return () => {
            fabricCanvas.off('path:created', handlePathCreated);
            fabricCanvas.off('object:modified', handleObjectModified);
            fabricCanvas.off('object:added', handleObjectAdded);
            socket.off('canvas-change');
        }
    }, [fabricCanvas, socket, roomId]);

    // Handle Tool Changes
    useEffect(() => {
        if (!fabricCanvas) return;

        fabricCanvas.isDrawingMode = (activeTool === 'pencil'); // Only pencil is free drawing

        if (activeTool === 'pencil') {
            fabricCanvas.freeDrawingBrush = new fabric.PencilBrush(fabricCanvas);
            fabricCanvas.freeDrawingBrush.width = lineWidth;
            fabricCanvas.freeDrawingBrush.color = color;
        } else {
            fabricCanvas.isDrawingMode = false;
        }
    }, [activeTool, color, lineWidth, fabricCanvas]);

    // Shape Adding Helper
    const addShape = (shapeType) => {
        if (!fabricCanvas) return;
        let shape;
        const center = fabricCanvas.getCenter();
        const commonProps = {
            left: center.left,
            top: center.top,
            fill: color,
            stroke: color,
            strokeWidth: lineWidth, // Use current default
            originX: 'center',
            originY: 'center'
        };

        if (shapeType === 'rect') {
            shape = new fabric.Rect({ ...commonProps, width: 100, height: 100 });
        } else if (shapeType === 'circle') {
            shape = new fabric.Circle({ ...commonProps, radius: 50 });
        } else if (shapeType === 'triangle') {
            shape = new fabric.Triangle({ ...commonProps, width: 100, height: 100 });
        } else if (shapeType === 'line') {
            shape = new fabric.Line([50, 50, 200, 50], { ...commonProps, strokeWidth: lineWidth || 5 });
        } else if (shapeType === 'text') {
            shape = new fabric.IText('Type here', { ...commonProps, fontSize: 20, fontFamily: 'Arial' });
        }

        if (shape) {
            fabricCanvas.add(shape);
            fabricCanvas.setActiveObject(shape);
            fabricCanvas.renderAll();
            // Explicitly save after adding shape
            saveAndEmit();
        }
    };

    // Tool click handler wrapper
    const handleToolSelect = (toolId) => {
        setActiveTool(toolId);
        if (['rect', 'circle', 'triangle', 'line', 'text'].includes(toolId)) {
            addShape(toolId);
            setActiveTool('select');
        }
    };

    // Clear
    const clearCanvas = () => {
        if (fabricCanvas) {
            fabricCanvas.clear();
            fabricCanvas.setBackgroundColor('white', fabricCanvas.renderAll.bind(fabricCanvas));
            saveAndEmit();
        }
    };

    const deleteSelected = () => {
        if (fabricCanvas) {
            const activeObjects = fabricCanvas.getActiveObjects();
            if (activeObjects.length) {
                fabricCanvas.discardActiveObject();
                activeObjects.forEach((obj) => {
                    fabricCanvas.remove(obj);
                });
                saveAndEmit(); // Now this works because saveAndEmit is in scope
            }
        }
    }

    return (
        <div className="relative w-full h-full bg-slate-100 overflow-hidden">
            <Toolbar
                activeTool={activeTool}
                setActiveTool={handleToolSelect}
                color={color}
                setColor={setColor}
                lineWidth={lineWidth}
                setLineWidth={setLineWidth}
                startClear={clearCanvas}
                deleteSelected={deleteSelected}
            />
            <canvas ref={canvasRef} />
        </div>
    );
};

export default Canvas;
