import React from 'react';
import {
    MousePointer2,
    Pencil,
    Square,
    Circle,
    Triangle,
    Minus,
    Type,
    Eraser,
    Trash2,
    Undo2,
    Redo2,
    Download
} from 'lucide-react';

const Toolbar = ({ activeTool, setActiveTool, color, setColor, startClear, deleteSelected, undo, redo, lineWidth, setLineWidth, download }) => {

    const tools = [
        { id: 'select', icon: <MousePointer2 size={20} />, label: 'Select' },
        { id: 'pencil', icon: <Pencil size={20} />, label: 'Draw' },
        { id: 'eraser', icon: <Eraser size={20} />, label: 'Eraser' }, // Logic: Select to erase or white brush?
        { id: 'rect', icon: <Square size={20} />, label: 'Rectangle' },
        { id: 'circle', icon: <Circle size={20} />, label: 'Circle' },
        { id: 'triangle', icon: <Triangle size={20} />, label: 'Triangle' },
        { id: 'line', icon: <Minus size={20} />, label: 'Line' },
        { id: 'text', icon: <Type size={20} />, label: 'Text' },
    ];

    const colors = [
        '#000000', '#FF3B30', '#4CD964', '#007AFF', '#5856D6', '#FF9500'
    ];

    return (
        <div className="fixed left-6 top-1/2 -translate-y-1/2 flex flex-col gap-4 z-50">
            {/* Main Tools */}
            <div className="glass p-3 rounded-2xl flex flex-col gap-2 shadow-2xl backdrop-blur-xl bg-slate-900/80 border-slate-700/50">
                {tools.map((tool) => (
                    <button
                        key={tool.id}
                        onClick={() => setActiveTool(tool.id)}
                        className={`p-3 rounded-xl transition-all duration-200 group relative ${activeTool === tool.id
                                ? 'bg-primary text-white shadow-lg shadow-primary/30 scale-105'
                                : 'text-gray-400 hover:text-white hover:bg-white/10'
                            }`}
                    >
                        {tool.icon}
                        <span className="absolute left-full ml-4 px-2 py-1 bg-black/80 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                            {tool.label}
                        </span>
                    </button>
                ))}
            </div>

            {/* Properties Panel (conditional) */}
            <div className="glass p-3 rounded-2xl flex flex-col gap-4 items-center shadow-2xl backdrop-blur-xl bg-slate-900/80 border-slate-700/50">
                {/* Colors */}
                <div className="flex flex-col gap-2">
                    {colors.map(c => (
                        <button
                            key={c}
                            onClick={() => setColor(c)}
                            className={`w-6 h-6 rounded-full border-2 transition-transform ${color === c ? 'border-white scale-110' : 'border-transparent hover:scale-105'}`}
                            style={{ backgroundColor: c }}
                        />
                    ))}
                    <input
                        type="color"
                        value={color}
                        onChange={e => setColor(e.target.value)}
                        className="w-6 h-6 p-0 border-0 rounded-full overflow-hidden cursor-pointer opacity-50 hover:opacity-100 transition-opacity"
                    />
                </div>

                {/* Stroke Width */}
                {(activeTool === 'pencil' || activeTool === 'line' || activeTool === 'rect' || activeTool === 'circle') && (
                    <div className="flex flex-col items-center gap-1 w-full pt-2 border-t border-white/10">
                        <span className="text-[10px] text-gray-500 font-medium">SIZE</span>
                        <input
                            type="range"
                            min="1"
                            max="20"
                            value={lineWidth}
                            onChange={(e) => setLineWidth(parseInt(e.target.value))}
                            className="w-20 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-primary"
                        />
                    </div>
                )}
            </div>

            {/* Actions */}
            <div className="glass p-3 rounded-2xl flex flex-col gap-2 shadow-2xl backdrop-blur-xl bg-slate-900/80 border-slate-700/50">
                <button onClick={deleteSelected} className="p-3 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl transition-colors" title="Delete Selected">
                    <Trash2 size={20} />
                </button>
                <div className="h-px w-full bg-white/10" />
                <button onClick={startClear} className="p-3 text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors" title="Clear All">
                    <span className="text-xs font-bold">CLR</span>
                </button>
            </div>
        </div>
    );
};

export default Toolbar;
