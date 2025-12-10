import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';

const Home = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [roomId, setRoomId] = useState('');
    const [myRooms, setMyRooms] = useState([]);

    React.useEffect(() => {
        if (user?.id) {
            api.get(`/rooms/user/${user.id}`).then(res => {
                setMyRooms(res.data);
            }).catch(console.error);
        }
    }, [user]);

    const createRoom = async () => {
        try {
            const res = await api.post('/rooms/create', { userId: user.id });
            navigate(`/room/${res.data.roomId}`);
        } catch (err) {
            console.error(err);
            alert('Failed to create room');
        }
    };

    const joinRoom = (e) => {
        e.preventDefault();
        if (roomId.trim()) {
            navigate(`/room/${roomId}`);
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 p-8">
            <nav className="flex justify-between items-center mb-12">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Scribbl</h1>
                <div className="flex items-center gap-4">
                    <span className="text-gray-300">Hello, {user?.name}</span>
                    <button onClick={logout} className="text-gray-400 hover:text-white transition-colors">
                        Logout
                    </button>
                </div>
            </nav>

            <div className="max-w-4xl mx-auto space-y-12">
                <div className="grid md:grid-cols-2 gap-8">
                    {/* Create Room Card */}
                    <div className="glass p-8 rounded-2xl flex flex-col items-center justify-center text-center space-y-6 hover:scale-105 transition-transform duration-300">
                        <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center">
                            <span className="text-4xl">✨</span>
                        </div>
                        <h2 className="text-2xl font-bold text-white">Create New Board</h2>
                        <p className="text-gray-400">Start a fresh whiteboard and invite others to collaborate.</p>
                        <button onClick={createRoom} className="btn-primary w-full">
                            Create Room
                        </button>
                    </div>

                    {/* Join Room Card */}
                    <div className="glass p-8 rounded-2xl flex flex-col items-center justify-center text-center space-y-6 hover:scale-105 transition-transform duration-300">
                        <div className="w-20 h-20 bg-secondary/20 rounded-full flex items-center justify-center">
                            <span className="text-4xl">🚀</span>
                        </div>
                        <h2 className="text-2xl font-bold text-white">Join Existing Room</h2>
                        <p className="text-gray-400">Enter a Room ID to jump into a collaboration session.</p>
                        <form onSubmit={joinRoom} className="w-full space-y-3">
                            <input
                                type="text"
                                placeholder="Enter Room ID"
                                className="input-field text-center"
                                value={roomId}
                                onChange={(e) => setRoomId(e.target.value)}
                            />
                            <button type="submit" className="w-full px-6 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg font-semibold transition-all">
                                Join Room
                            </button>
                        </form>
                    </div>
                </div>

                {/* Your Boards Section */}
                {myRooms.length > 0 && (
                    <div className="space-y-6">
                        <h2 className="text-2xl font-bold text-white">Your Boards</h2>
                        <div className="grid md:grid-cols-3 gap-6">
                            {myRooms.map(room => (
                                <div key={room._id} className="glass p-6 rounded-xl hover:bg-white/5 transition-colors cursor-pointer" onClick={() => navigate(`/room/${room.roomId}`)}>
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center text-xl">
                                            📝
                                        </div>
                                        <span className="text-xs text-gray-500 bg-slate-900 px-2 py-1 rounded">
                                            {new Date(room.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <h3 className="text-lg font-semibold text-white mb-1 truncate">
                                        Room: {room.roomId.slice(0, 8)}...
                                    </h3>
                                    <p className="text-sm text-gray-400">
                                        {room.elements?.length || 0} strokes
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Home;
