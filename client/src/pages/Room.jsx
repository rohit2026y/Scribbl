import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import io from 'socket.io-client';
import Canvas from '../components/Canvas';
import Chat from '../components/Chat';

const Room = () => {
    const { roomId } = useParams();
    const { user } = useContext(AuthContext);
    const [socket, setSocket] = useState(null);

    useEffect(() => {
        const s = io(import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000');
        setSocket(s);

        s.emit('join-room', roomId);

        return () => {
            s.disconnect();
        };
    }, [roomId]);

    return (
        <div className="h-screen w-full bg-slate-900 flex flex-col overflow-hidden">
            {/* Header */}
            <header className="h-14 glass flex items-center px-6 justify-between z-10 shrink-0">
                <div className="font-bold text-lg text-white">Scribbl / <span className="text-primary font-normal">{roomId}</span></div>
                <div className="flex items-center gap-4">
                    <span className="text-gray-400 text-sm">User: {user?.name}</span>
                    <button className="bg-primary px-4 py-1 rounded-md text-sm text-white shadow-lg shadow-primary/30">Share</button>
                </div>
            </header>

            <div className="flex-1 relative flex">
                {/* Canvas */}
                <div className="flex-1 relative bg-white">
                    <Canvas socket={socket} roomId={roomId} />
                </div>

                {/* Chat Sidebar (Hover or togglable? Let's make it fixed width for now) */}
                <div className="w-80 h-full absolute right-0 top-0 pointer-events-none p-4 pb-20 pt-16">
                    <div className="pointer-events-auto h-full">
                        <Chat socket={socket} roomId={roomId} user={user} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Room;
